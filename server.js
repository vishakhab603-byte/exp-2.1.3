require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const path     = require('path');

const productRoutes = require('./routes/productRoutes');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── DB Connection ─────────────────────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅  MongoDB connected'))
  .catch((err) => { console.error('❌  MongoDB error:', err.message); process.exit(1); });

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/products', productRoutes);

// Health check
app.get('/', (req, res) =>
  res.json({ message: 'Experiment 2.1.3 — E-commerce Catalog API', status: 'ok' })
);

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3003;
app.listen(PORT, () =>
  console.log(`🚀  Experiment 2.1.3 running on http://localhost:${PORT}`)
);
