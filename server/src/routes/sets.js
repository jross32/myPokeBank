const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { syncSets, syncCardsForSet } = require('../services/tcgApi');
const { verifyJWT } = require('../middleware/auth');

const prisma = new PrismaClient();

// GET /api/sets - all sets with optional user completion %
router.get('/', async (req, res) => {
  try {
    const userId = req.headers.authorization ? (() => {
      const jwt = require('jsonwebtoken');
      try {
        const token = req.headers.authorization.split(' ')[1];
        return jwt.verify(token, process.env.JWT_SECRET).id;
      } catch { return null; }
    })() : null;

    const sets = await prisma.pokemonSet.findMany({
      orderBy: { releaseDate: 'desc' },
      include: { _count: { select: { cards: true } } },
    });

    if (!userId) return res.json({ sets });

    // Add completion % per set
    const userCardCounts = await prisma.collection.groupBy({
      by: ['cardId'],
      where: { userId },
    });

    const userCardIds = new Set(userCardCounts.map((c) => c.cardId));
    const cardSetMap = await prisma.pokemonCard.findMany({
      where: { cardId: { in: [...userCardIds] } },
      select: { id: true, setId: true },
    }).catch(() => []);

    // Build setId -> owned count
    const ownedPerSet = {};
    for (const c of cardSetMap) {
      ownedPerSet[c.setId] = (ownedPerSet[c.setId] || 0) + 1;
    }

    const setsWithCompletion = sets.map((s) => ({
      ...s,
      ownedCount: ownedPerSet[s.id] || 0,
      completion: s.printedTotal > 0
        ? Math.round(((ownedPerSet[s.id] || 0) / s.printedTotal) * 100)
        : 0,
    }));

    res.json({ sets: setsWithCompletion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sets/:id - set detail + cards with user ownership
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Sync cards if needed
    await syncCardsForSet(id).catch(() => {});

    const set = await prisma.pokemonSet.findUnique({
      where: { id },
      include: {
        cards: { orderBy: [{ number: 'asc' }] },
      },
    });
    if (!set) return res.status(404).json({ error: 'Set not found' });

    // Attach user ownership
    let ownedCardIds = new Set();
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const jwt = require('jsonwebtoken');
      try {
        const { id: userId } = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
        const owned = await prisma.collection.findMany({
          where: { userId, cardId: { in: set.cards.map((c) => c.id) } },
          select: { cardId: true, quantity: true, condition: true },
        });
        owned.forEach((o) => ownedCardIds.set ? ownedCardIds.add(o.cardId) : (ownedCardIds = new Set([...ownedCardIds, o.cardId])));
      } catch {}
    }

    const cards = set.cards.map((c) => ({ ...c, owned: ownedCardIds.has(c.id) }));
    res.json({ set: { ...set, cards } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sets/sync - trigger full set sync
router.post('/sync', verifyJWT, async (req, res) => {
  try {
    const count = await syncSets();
    res.json({ message: `Synced ${count} sets` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
