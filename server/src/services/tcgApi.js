const axios = require('axios');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const TCG_BASE = 'https://api.pokemontcg.io/v2';

function tcgHeaders() {
  const headers = {};
  if (process.env.TCG_API_KEY) headers['X-Api-Key'] = process.env.TCG_API_KEY;
  return headers;
}

async function syncSets() {
  console.log('Syncing Pokemon sets...');
  const { data } = await axios.get(`${TCG_BASE}/sets`, { headers: tcgHeaders() });
  const sets = data.data;

  for (const s of sets) {
    await prisma.pokemonSet.upsert({
      where: { id: s.id },
      update: {
        name: s.name,
        series: s.series,
        printedTotal: s.printedTotal,
        total: s.total,
        releaseDate: s.releaseDate || '',
        symbolUrl: s.images?.symbol || null,
        logoUrl: s.images?.logo || null,
        lastSyncedAt: new Date(),
      },
      create: {
        id: s.id,
        name: s.name,
        series: s.series,
        printedTotal: s.printedTotal,
        total: s.total,
        releaseDate: s.releaseDate || '',
        symbolUrl: s.images?.symbol || null,
        logoUrl: s.images?.logo || null,
        lastSyncedAt: new Date(),
      },
    });
  }
  console.log(`Synced ${sets.length} sets`);
  return sets.length;
}

function extractPrice(card) {
  const prices = card.tcgplayer?.prices;
  if (!prices) return {};
  const variant = prices.normal || prices.holofoil || prices.reverseHolofoil || Object.values(prices)[0];
  if (!variant) return {};
  return {
    marketPriceLow: variant.low || null,
    marketPriceMid: variant.mid || null,
    marketPriceHigh: variant.high || null,
    marketPrice: variant.market || null,
  };
}

async function syncCardsForSet(setId) {
  // Check freshness
  const set = await prisma.pokemonSet.findUnique({ where: { id: setId } });
  if (!set) throw new Error(`Set ${setId} not found`);

  const ageMs = set.lastSyncedAt ? Date.now() - set.lastSyncedAt.getTime() : Infinity;
  if (ageMs < 24 * 60 * 60 * 1000) {
    const count = await prisma.pokemonCard.count({ where: { setId } });
    if (count > 0) return count; // already fresh
  }

  console.log(`Syncing cards for set ${setId}...`);
  let page = 1;
  let total = 0;

  while (true) {
    const { data } = await axios.get(`${TCG_BASE}/cards`, {
      headers: tcgHeaders(),
      params: { q: `set.id:${setId}`, pageSize: 250, page },
    });

    const cards = data.data;
    if (!cards.length) break;

    for (const c of cards) {
      const priceData = extractPrice(c);
      await prisma.pokemonCard.upsert({
        where: { id: c.id },
        update: {
          name: c.name,
          number: c.number,
          rarity: c.rarity || null,
          types: c.types || [],
          imageUrlSmall: c.images?.small || null,
          imageUrlLarge: c.images?.large || null,
          ...priceData,
          lastPriceUpdate: new Date(),
        },
        create: {
          id: c.id,
          setId: c.set.id,
          name: c.name,
          number: c.number,
          rarity: c.rarity || null,
          types: c.types || [],
          imageUrlSmall: c.images?.small || null,
          imageUrlLarge: c.images?.large || null,
          ...priceData,
          lastPriceUpdate: new Date(),
        },
      });
    }

    total += cards.length;
    if (cards.length < 250) break;
    page++;
  }

  await prisma.pokemonSet.update({
    where: { id: setId },
    data: { lastSyncedAt: new Date() },
  });

  console.log(`Synced ${total} cards for set ${setId}`);
  return total;
}

async function refreshCardPrices(cardIds) {
  if (!cardIds.length) return;
  const idQuery = cardIds.map((id) => `id:${id}`).join(' OR ');
  const { data } = await axios.get(`${TCG_BASE}/cards`, {
    headers: tcgHeaders(),
    params: { q: idQuery, pageSize: 250 },
  });

  for (const c of data.data) {
    const priceData = extractPrice(c);
    if (!priceData.marketPrice && !priceData.marketPriceLow) continue;

    await prisma.pokemonCard.update({
      where: { id: c.id },
      data: { ...priceData, lastPriceUpdate: new Date() },
    });

    // Store price history snapshot
    await prisma.priceHistory.create({
      data: {
        cardId: c.id,
        priceLow: priceData.marketPriceLow,
        priceMid: priceData.marketPriceMid,
        priceHigh: priceData.marketPriceHigh,
        priceMarket: priceData.marketPrice,
      },
    });
  }
}

async function searchCards(query, setId) {
  let q = `name:"*${query}*"`;
  if (setId) q += ` set.id:${setId}`;

  const { data } = await axios.get(`${TCG_BASE}/cards`, {
    headers: tcgHeaders(),
    params: { q, pageSize: 20 },
  });

  return data.data.map((c) => ({
    id: c.id,
    name: c.name,
    number: c.number,
    setId: c.set.id,
    setName: c.set.name,
    rarity: c.rarity,
    imageUrlSmall: c.images?.small,
    ...extractPrice(c),
  }));
}

module.exports = { syncSets, syncCardsForSet, refreshCardPrices, searchCards };
