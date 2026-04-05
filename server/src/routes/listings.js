const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { verifyJWT } = require('../middleware/auth');
const { upload, uploadFilesToCloudinary } = require('../middleware/upload');

const prisma = new PrismaClient();

// GET /api/listings - public marketplace
router.get('/', async (req, res) => {
  try {
    const { search, minPrice, maxPrice, condition, page = 1 } = req.query;
    const take = 24;
    const skip = (parseInt(page) - 1) * take;

    const where = { status: 'ACTIVE' };
    if (condition) where.condition = condition;
    if (minPrice || maxPrice) {
      where.askingPrice = {};
      if (minPrice) where.askingPrice.gte = parseFloat(minPrice);
      if (maxPrice) where.askingPrice.lte = parseFloat(maxPrice);
    }
    if (search) where.title = { contains: search, mode: 'insensitive' };

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: { card: { include: { set: true } }, user: { select: { username: true } } },
        orderBy: { createdAt: 'desc' },
        take,
        skip,
      }),
      prisma.listing.count({ where }),
    ]);

    res.json({ listings, total, pages: Math.ceil(total / take) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/listings/my
router.get('/my', verifyJWT, async (req, res) => {
  try {
    const listings = await prisma.listing.findMany({
      where: { userId: req.user.id },
      include: { card: { include: { set: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ listings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/listings/:id
router.get('/:id', async (req, res) => {
  try {
    const listing = await prisma.listing.findUnique({
      where: { id: req.params.id },
      include: { card: { include: { set: true } }, user: { select: { username: true } } },
    });
    if (!listing) return res.status(404).json({ error: 'Not found' });
    // Increment views
    await prisma.listing.update({ where: { id: req.params.id }, data: { views: { increment: 1 } } });
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/listings
router.post('/', verifyJWT, upload.array('images', 8), async (req, res) => {
  try {
    const { cardId, inventoryId, title, description, askingPrice, condition } = req.body;
    if (!title || !askingPrice || !condition) {
      return res.status(400).json({ error: 'title, askingPrice, and condition are required' });
    }

    let images = [];
    if (req.files?.length) {
      images = await uploadFilesToCloudinary(req.files, 'mypokebank/listings');
    }

    const listing = await prisma.listing.create({
      data: {
        userId: req.user.id,
        cardId: cardId || null,
        inventoryId: inventoryId || null,
        title,
        description,
        askingPrice: parseFloat(askingPrice),
        condition,
        images,
      },
      include: { card: true },
    });
    res.status(201).json({ listing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/listings/:id
router.put('/:id', verifyJWT, upload.array('images', 8), async (req, res) => {
  try {
    const existing = await prisma.listing.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const { title, description, askingPrice, condition, status } = req.body;
    let images = existing.images;
    if (req.files?.length) {
      const newUrls = await uploadFilesToCloudinary(req.files, 'mypokebank/listings');
      images = [...images, ...newUrls];
    }

    const listing = await prisma.listing.update({
      where: { id: req.params.id },
      data: { title, description, askingPrice: askingPrice ? parseFloat(askingPrice) : undefined, condition, status, images },
    });
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/listings/:id
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const existing = await prisma.listing.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    await prisma.listing.delete({ where: { id: req.params.id } });
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/listings/:id/sold
router.post('/:id/sold', verifyJWT, async (req, res) => {
  try {
    const existing = await prisma.listing.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    const { soldPrice } = req.body;
    const listing = await prisma.listing.update({
      where: { id: req.params.id },
      data: { status: 'SOLD', soldAt: new Date(), soldPrice: soldPrice ? parseFloat(soldPrice) : existing.askingPrice },
    });
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
