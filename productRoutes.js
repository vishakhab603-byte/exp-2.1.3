const express = require('express');
const router  = express.Router();
const Product = require('../models/Product');

// ── CRUD ──────────────────────────────────────────────────────────────────────

// CREATE
router.post('/', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// READ ALL  (optional ?category=)
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    const products = await Product.find(filter).sort({ createdAt: -1 });
    // Attach virtuals manually (virtuals aren't serialized by default)
    const result = products.map((p) => ({
      ...p.toObject({ virtuals: true }),
    }));
    res.json(result);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// READ ONE
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product.toObject({ virtuals: true }));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted', id: req.params.id });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Reviews ───────────────────────────────────────────────────────────────────

// POST /api/products/:id/reviews
router.post('/:id/reviews', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    product.reviews.push(req.body);
    await product.save();
    res.status(201).json(product.toObject({ virtuals: true }));
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// ── Stock management ──────────────────────────────────────────────────────────

// PATCH /api/products/:id/stock  body: { sku, qty, action: "increase"|"decrease" }
router.patch('/:id/stock', async (req, res) => {
  try {
    const { sku, qty = 1, action = 'decrease' } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });

    if (action === 'decrease') {
      await product.decreaseStock(sku, qty);
    } else {
      await product.increaseStock(sku, qty);
    }
    res.json(product.toObject({ virtuals: true }));
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// ── Aggregation ───────────────────────────────────────────────────────────────

// GET /api/products/agg/low-stock?threshold=5
router.get('/agg/low-stock', async (req, res) => {
  try {
    const threshold = parseInt(req.query.threshold) || 5;
    const result = await Product.findLowStock(threshold);
    res.json({ lowStockProducts: result });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/products/agg/category-ratings
router.get('/agg/category-ratings', async (req, res) => {
  try {
    const result = await Product.categoryRatings();
    res.json({ categoryRatings: result });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
