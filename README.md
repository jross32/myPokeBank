# myPokeBank

A Pokemon card collection tracker and marketplace app. Track your collection set-by-set (Pokedex style), list cards for sale, manage boxes/tins/packs, and scan physical cards using local AI.

## Features

- **Collection Tracker** — Browse every TCG set. See which cards you have/need with visual completion grids
- **Price Tracking** — Market prices from Pokemon TCG API (TCGPlayer data), updated nightly
- **Marketplace** — List your cards and sealed product for sale with photos
- **Inventory** — Track boxes, tins, booster packs, and bundles
- **Card Scanner** — Point your camera at a card (or upload photos of multiple cards) and auto-identify them using local AI (Ollama + LLaVA)
- **Multi-user** — Accounts for everyone; each user has their own collection and listings

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, Recharts |
| Backend | Node.js, Express, Prisma ORM |
| Database | PostgreSQL |
| Auth | JWT (7-day tokens) |
| Images | Cloudinary |
| Card Data | Pokemon TCG API (pokemontcg.io) |
| Card AI Scan | Ollama + LLaVA 7B (local, no API cost) |

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Cloudinary account (free tier works)
- [Ollama](https://ollama.ai) (optional — only needed for card scanning)

### 1. Clone & Install

```bash
git clone <repo>
cd myPokeBank

# Install server deps
cd server && npm install

# Install client deps
cd ../client && npm install
```

### 2. Configure Environment

```bash
# server/.env
cp server/.env.example server/.env
# Fill in: DATABASE_URL, JWT_SECRET, CLOUDINARY_*, TCG_API_KEY (optional)

# client/.env
cp client/.env.example client/.env
# Set VITE_API_URL=http://localhost:5000
```

### 3. Set Up Database

```bash
cd server
npm run db:migrate   # runs Prisma migrations
```

### 4. Sync Pokemon Sets

After starting the server, trigger an initial sync:

```bash
curl -X POST http://localhost:5000/api/sets/sync \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

Or use the app's Settings page once logged in.

### 5. Run

```bash
# Terminal 1 — server (port 5000)
cd server && npm run dev

# Terminal 2 — client (port 5173)
cd client && npm run dev
```

Visit `http://localhost:5173`

## Card Scanner Setup (Optional)

The scanner uses Ollama locally — no API costs, fully private.

### Install Ollama

```bash
# Linux
curl -fsSL https://ollama.ai/install.sh | sh

# Pull the vision model (~4.7GB)
ollama pull llava:7b
```

### AMD GPU (RX 580 / RX 5xx series)

```bash
# ROCm GFX version fix for RX 580
HSA_OVERRIDE_GFX_VERSION=10.3.0 ollama serve
```

### Usage

Go to **Scan Cards** in the app. Use your camera or upload photos of 1–10 cards. The AI identifies each card and matches it to the TCG database. Review the matches and add them to your collection in bulk.

## API Overview

See `CLAUDE.md` for the full route reference.

```
POST /api/auth/register  POST /api/auth/login  GET /api/auth/me
GET  /api/sets           GET  /api/sets/:id    POST /api/sets/sync
GET  /api/cards/search   GET  /api/cards/:id
GET  /api/collection     POST /api/collection  PUT/DELETE /api/collection/:id
GET  /api/listings       POST /api/listings    GET /api/listings/my
GET  /api/inventory      POST /api/inventory
POST /api/scan
```

## Project Structure

```
myPokeBank/
├── client/          React frontend
├── server/          Express API
│   ├── prisma/      Database schema
│   └── src/
│       ├── routes/
│       ├── services/  tcgApi, priceSync, cardScanner
│       └── middleware/
├── CLAUDE.md        Developer reference
└── README.md
```

## Price Data

Prices come from the [Pokemon TCG API](https://pokemontcg.io), which aggregates TCGPlayer market data. Prices for cards in your collection are refreshed nightly at 3 AM via a background cron job. You can also force-refresh individual card prices from the card detail page.

## License

MIT
