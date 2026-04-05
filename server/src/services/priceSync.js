const cron = require('node-cron');
const { PrismaClient } = require('@prisma/client');
const { refreshCardPrices } = require('./tcgApi');

const prisma = new PrismaClient();

async function runPriceSync() {
  console.log('[PriceSync] Starting nightly price refresh...');
  try {
    // Get unique card IDs from all collections
    const entries = await prisma.collection.findMany({
      select: { cardId: true },
      distinct: ['cardId'],
    });
    const cardIds = entries.map((e) => e.cardId);
    if (!cardIds.length) {
      console.log('[PriceSync] No cards in any collection, skipping.');
      return;
    }
    // Batch in groups of 50 to avoid query string limits
    const batchSize = 50;
    for (let i = 0; i < cardIds.length; i += batchSize) {
      await refreshCardPrices(cardIds.slice(i, i + batchSize));
    }
    console.log(`[PriceSync] Refreshed prices for ${cardIds.length} cards.`);
  } catch (err) {
    console.error('[PriceSync] Error:', err.message);
  }
}

function startPriceSyncCron() {
  // Run at 3:00 AM every day
  cron.schedule('0 3 * * *', runPriceSync);
  console.log('[PriceSync] Cron scheduled for 3:00 AM daily');
}

module.exports = { startPriceSyncCron, runPriceSync };
