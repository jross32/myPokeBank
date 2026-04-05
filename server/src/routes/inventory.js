const router = require('express').Router();
const { PrismaClient } = require('@prisma/client');
const { verifyJWT } = require('../middleware/auth');
const { upload, uploadFilesToCloudinary } = require('../middleware/upload');

const prisma = new PrismaClient();

// GET /api/inventory
router.get('/', verifyJWT, async (req, res) => {
  try {
    const { type, status } = req.query;
    const where = { userId: req.user.id };
    if (type) where.type = type;
    if (status) where.status = status;

    const items = await prisma.inventory.findMany({
      where,
      include: { set: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/inventory
router.post('/', verifyJWT, upload.array('images', 6), async (req, res) => {
  try {
    const { type, name, setId, quantity = 1, purchasePrice, askingPrice, notes } = req.body;
    if (!type || !name) return res.status(400).json({ error: 'type and name are required' });

    let images = [];
    if (req.files?.length) {
      images = await uploadFilesToCloudinary(req.files, 'mypokebank/inventory');
    }

    const item = await prisma.inventory.create({
      data: {
        userId: req.user.id,
        type,
        name,
        setId: setId || null,
        quantity: parseInt(quantity),
        purchasePrice: purchasePrice ? parseFloat(purchasePrice) : null,
        askingPrice: askingPrice ? parseFloat(askingPrice) : null,
        images,
        notes,
      },
      include: { set: true },
    });
    res.status(201).json({ item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/inventory/:id
router.put('/:id', verifyJWT, upload.array('images', 6), async (req, res) => {
  try {
    const existing = await prisma.inventory.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });

    const { type, name, setId, quantity, purchasePrice, askingPrice, status, notes } = req.body;
    let images = existing.images;
    if (req.files?.length) {
      const newUrls = await uploadFilesToCloudinary(req.files, 'mypokebank/inventory');
      images = [...images, ...newUrls];
    }

    const item = await prisma.inventory.update({
      where: { id: req.params.id },
      data: {
        type,
        name,
        setId: setId || null,
        quantity: quantity ? parseInt(quantity) : undefined,
        purchasePrice: purchasePrice ? parseFloat(purchasePrice) : undefined,
        askingPrice: askingPrice ? parseFloat(askingPrice) : undefined,
        status,
        images,
        notes,
      },
      include: { set: true },
    });
    res.json({ item });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/inventory/:id
router.delete('/:id', verifyJWT, async (req, res) => {
  try {
    const existing = await prisma.inventory.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) return res.status(404).json({ error: 'Not found' });
    await prisma.inventory.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
