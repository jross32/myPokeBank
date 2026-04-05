const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { verifyJWT } = require('../middleware/auth');

const prisma = new PrismaClient();

// GET /api/collection
router.get('/', verifyJWT, async (req, res) => {
  try {
    const { setId, condition, search } = req.query;
    const where = { userId: req.user.id };

    if (condition) where.condition = condition;
    if (setId || search) {
      where.card = {};
      if (setId) where.card.setId = setId;
      if (search) where.card.name = { contains: search, mode: 'insensitive' };
    }

    const items = await prisma.collection.findMany({
      where,
      include: { card: { include: { set: true } } },
      orderBy: { acquiredAt: 'desc' },
    });

    const total = items.reduce((sum, i) => sum + i.quantity, 0);
    const value = items.reduce((sum, i) => sum + (i.card.marketPrice || 0) * i.quantity, 0);

    res.json({ items, total, estimatedValue: parseFloat(value.toFixed(2)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/collection
router.post('/', verifyJWT, async (req, res) => {
  const { cardId, quantity = 1, condition = 'NM', purchasePrice, notes } = req.body;
  if (!cardId) return res.status(400).json({ error: 'cardId is required' });

  try {
    const card = await prisma.pokemonCard.findUnique({ where: { id: cardId } });
    if (!card) return res.status(404).json({ error: 'Card not found in database' });

    const item = await prisma.collection.upsert({
      where: { userId_cardId: { userId: req.user.id, cardId } },
      update: { quantity: { increment: quantity }, condition, purchasePrice, notes },
      create: { userId: req.user.id, cardId, quantity, condition, purchasePrice, notes },
      include: { card: { include: { set: true } } },
    });
    res.status(201).json({ item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/collection/:id
router.put('/:id', verifyJWT, async (req, res) => {
  const { quantity, condition, purchasePrice, notes } = req.body;
  try {
    const existing = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const item = await prisma.collection.update({
      where: { id: req.params.id },
      data: { quantity, condition, purchasePrice, notes },
      include: { card: { include: { set: true } } },
    });
    res.json({ item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/collection/:id
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const existing = await prisma.collection.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    await prisma.collection.delete({ where: { id: req.params.id } });
    res.json({ message: 'Removed from collection' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
