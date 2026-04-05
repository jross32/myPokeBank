const axios = require('axios');

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llava:7b';

const SCAN_PROMPT = `You are analyzing a Pokemon trading card image.
Identify the card and return ONLY a JSON object with no other text.
Format: {"name": "card name", "setName": "set name", "collectorNumber": "number", "condition": "NM|LP|MP|HP|DMG"}
If you cannot identify the card, return: {"error": "unable to identify"}`;

async function identifyCard(imageBuffer) {
  const base64 = imageBuffer.toString('base64');

  let response;
  try {
    response = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: OLLAMA_MODEL,
        prompt: SCAN_PROMPT,
        images: [base64],
        stream: false,
        format: 'json',
      },
      { timeout: 60000 }
    );
  } catch (err) {
    if (err.code === 'ECONNREFUSED') {
      throw new Error('Ollama is not running. Start it with: ollama serve');
    }
    throw err;
  }

  const raw = response.data.response;
  let parsed;
  try {
    parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    throw new Error('AI returned invalid JSON: ' + raw);
  }

  if (parsed.error) return { detected: null, raw: parsed };
  return { detected: parsed, raw };
}

async function matchCardToTCG(detected) {
  if (!detected) return null;
  const { searchCards } = require('./tcgApi');

  const name = detected.name;
  if (!name) return null;

  try {
    const results = await searchCards(name);
    if (!results.length) return null;

    // Prefer exact number match
    if (detected.collectorNumber) {
      const exact = results.find(
        (c) => c.number === String(detected.collectorNumber)
      );
      if (exact) return exact;
    }
    return results[0];
  } catch {
    return null;
  }
}

async function scanCards(files) {
  const results = [];

  for (const file of files) {
    try {
      const { detected, raw } = await identifyCard(file.buffer);
      const match = await matchCardToTCG(detected);
      results.push({
        filename: file.originalname,
        detected,
        match,
        status: match ? 'matched' : detected ? 'no_match' : 'unidentified',
      });
    } catch (err) {
      results.push({
        filename: file.originalname,
        error: err.message,
        status: 'error',
      });
    }
  }

  return results;
}

module.exports = { scanCards };
