const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { searchCards, refreshCardPrices } = require('../services/tcgApi');
const { verifyJWT } = require('../middleware/auth');

const prisma = new PrismaClient();

// GET /api/cards/search?q=pikachu&setId=base1
router.get('/search', async (req, res) => {
  const { q, setId } = req.query;
  if (!q) return res.status(400).json({ error: 'q is required' });
  try {
    const results = await searchCards(q, setId);
    res.json({ cards: results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/cards/:id
router.get('/:id', async (req, res) => {
  try {
    const card = await prisma.pokemonCard.findUnique({
      where: { id: req.params.id },
      include: {
        set: true,
        priceHistory: {
          orderBy: { date: 'desc' },
          take: 30,
        },
      },
    });
    if (!card) return res.status(404).json({ error: 'Card not found' });
    res.json({ card });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/cards/:id/refresh-price
router.post('/:id/refresh-price', verifyJWT, async (req, res) => {
  try {
    await refreshCardPrices([req.params.id]);
    const card = await prisma.pokemonCard.findUnique({ where: { id: req.params.id } });
    res.json({ card });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
