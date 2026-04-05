const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// GET /api/prices/:cardId/history
router.get('/:cardId/history', async (req, res) => {
  try {
    const history = await prisma.priceHistory.findMany({
      where: { cardId: req.params.cardId },
      orderBy: { date: 'asc' },
      take: 90,
    });
    res.json({ history });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
