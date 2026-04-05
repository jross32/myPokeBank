# myPokeBank — Dev Reference

## Stack
React18(Vite)+TailwindCSS+ReactRouter | Express+Prisma+PostgreSQL | JWT auth | Cloudinary images | Pokemon TCG API + Ollama(llava:7b)

## Dirs
```
client/src/
  api/           axios wrappers: auth.js cards.js collection.js listings.js inventory.js sets.js scan.js
  pages/         Dashboard Sets SetDetail Collection AddToCollection Marketplace CreateListing
                 Inventory AddInventory ScanCards CardDetail Profile Login Register
  components/
    ui/          Button Card Badge Modal Spinner PriceTag
    cards/       CardGrid CardTile CollectionBadge
    sets/        SetCard SetProgress
    listings/    ListingCard ListingForm
    layout/      Navbar PageWrapper
  context/       AuthContext.jsx  → user, login(token,user), logout()
  hooks/         useAuth.js

server/src/
  routes/        auth sets cards collection listings inventory prices scan
  middleware/    auth.js(verifyJWT→req.user) upload.js(multer+cloudinary)
  services/      tcgApi.js  priceSync.js  cardScanner.js
  prisma/        schema.prisma
```

## Models (quick ref)
```
User            id email username passwordHash createdAt
PokemonSet      id name series printedTotal total releaseDate symbolUrl logoUrl lastSyncedAt
PokemonCard     id setId name number rarity types[] imageUrlSmall imageUrlLarge marketPrice* lastPriceUpdate
Collection      id userId cardId quantity condition purchasePrice notes acquiredAt  @@unique[userId,cardId]
Listing         id userId cardId? inventoryId? title askingPrice condition status(ACTIVE/SOLD/DRAFT) images[] soldAt soldPrice
Inventory       id userId type(BOX/TIN/PACK/BUNDLE/OTHER) name setId? quantity purchasePrice askingPrice status(IN_STOCK/LISTED/SOLD) images[]
PriceHistory    id cardId date priceLow priceMid priceHigh priceMarket
```

## API Routes
```
POST   /api/auth/register|login   GET /api/auth/me [auth]
GET    /api/sets                  GET /api/sets/:id           POST /api/sets/sync [auth]
GET    /api/cards/search?q=       GET /api/cards/:id          POST /api/cards/:id/refresh-price [auth]
GET    /api/collection [auth]     POST /api/collection [auth] PUT/DELETE /api/collection/:id [auth]
GET    /api/listings              GET /api/listings/my [auth] GET /api/listings/:id
POST   /api/listings [auth]       PUT/DELETE /api/listings/:id [auth]  POST /api/listings/:id/sold [auth]
GET    /api/inventory [auth]      POST /api/inventory [auth]  PUT/DELETE /api/inventory/:id [auth]
GET    /api/prices/:cardId/history
POST   /api/scan [auth]           (multer field: "cards", max 10 images)
```

## Auth
JWT in localStorage. client/src/api/axios.js sets `Authorization: Bearer <token>` via interceptor.
verifyJWT middleware → req.user = {id, email, username}

## TCG API (server/src/services/tcgApi.js)
Base: https://api.pokemontcg.io/v2/ | Header: X-Api-Key (optional)
syncSets() → upsert PokemonSet | syncCardsForSet(setId) → skips if lastSyncedAt < 24h
Prices: card.tcgplayer.prices.normal|holofoil → {low,mid,high,market}
refreshCardPrices(cardIds[]) → updates PokemonCard + creates PriceHistory rows

## Card Scanner (server/src/services/cardScanner.js)
POST to Ollama /api/generate | model: llava:7b | images: [base64]
AMD RX580: HSA_OVERRIDE_GFX_VERSION=10.3.0 ollama serve
Returns: [{filename, detected:{name,setName,collectorNumber,condition}, match:{TCGCard}, status}]

## Images (server/src/middleware/upload.js)
multer memoryStorage → uploadFilesToCloudinary(files, folder) → secure_url[]
Listings folder: mypokebank/listings | Inventory: mypokebank/inventory | Scan: memory only

## Env
server: DATABASE_URL JWT_SECRET PORT CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET TCG_API_KEY OLLAMA_URL OLLAMA_MODEL
client: VITE_API_URL

## Commands
```bash
# server
npm run dev           # nodemon src/index.js
npm run db:migrate    # prisma migrate dev
npm run db:push       # prisma db push (no migration file)
npm run db:studio     # prisma studio GUI

# client
npm run dev           # vite dev server :5173
npm run build         # production build
```

## Patterns
- New route: add file in routes/ → import+use in src/index.js
- All protected routes: use verifyJWT middleware
- Prisma client: const { PrismaClient } = require('@prisma/client'); const prisma = new PrismaClient();
- Frontend API call: import api from '../api/axios'; → api.get/post/put/delete
- Condition values: NM LP MP HP DMG
- Inventory types: BOX TIN PACK BUNDLE OTHER
- Listing status: ACTIVE SOLD DRAFT
- Inventory status: IN_STOCK LISTED SOLD
