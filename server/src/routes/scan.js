const router = require('express').Router();
const { verifyJWT } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { scanCards } = require('../services/cardScanner');

// POST /api/scan - upload 1-10 card images, returns identification results
router.post('/', verifyJWT, upload.array('cards', 10), async (req, res) => {
  if (!req.files?.length) {
    return res.status(400).json({ error: 'No images uploaded' });
  }
  try {
    const results = await scanCards(req.files);
    res.json({ results });
  } catch (err) {
    if (err.message.includes('Ollama')) {
      return res.status(503).json({ error: err.message, code: 'OLLAMA_UNAVAILABLE' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
