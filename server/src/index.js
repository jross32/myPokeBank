require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const setsRoutes = require('./routes/sets');
const cardsRoutes = require('./routes/cards');
const collectionRoutes = require('./routes/collection');
const listingsRoutes = require('./routes/listings');
const inventoryRoutes = require('./routes/inventory');
const pricesRoutes = require('./routes/prices');
const scanRoutes = require('./routes/scan');

const { startPriceSyncCron } = require('./services/priceSync');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/sets', setsRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/collection', collectionRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/prices', pricesRoutes);
app.use('/api/scan', scanRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`myPokeBank server running on port ${PORT}`);
  startPriceSyncCron();
});
