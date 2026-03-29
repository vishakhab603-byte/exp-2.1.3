const mongoose = require('mongoose');

// ── Sub-schemas ───────────────────────────────────────────────────────────────

const variantSchema = new mongoose.Schema({
  sku:   { type: String, required: true },
  color: { type: String, default: 'default' },
  size:  { type: String, default: 'one-size' },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
});

const reviewSchema = new mongoose.Schema(
  {
    user:    { type: String, required: true },
    rating:  { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
  },
  { timestamps: true }
);

// ── Main schema ───────────────────────────────────────────────────────────────

const productSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true, index: true },
    category: {
      type: String,
      required: true,
      enum: ['Electronics', 'Clothing', 'Appliances', 'Books', 'Other'],
      index: true,
    },
    basePrice: { type: Number, required: true, min: 0 },
    variants:  [variantSchema],
    reviews:   [reviewSchema],
    tags:      [String],
  },
  { timestamps: true }
);

// ── Indexes ───────────────────────────────────────────────────────────────────
productSchema.index({ name: 'text', tags: 'text' });   // full-text search

// ── Virtuals ──────────────────────────────────────────────────────────────────
productSchema.virtual('averageRating').get(function () {
  if (!this.reviews.length) return null;
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  return +(sum / this.reviews.length).toFixed(2);
});

productSchema.virtual('totalStock').get(function () {
  return this.variants.reduce((acc, v) => acc + v.stock, 0);
});

// ── Instance methods ──────────────────────────────────────────────────────────

// Decrease stock for a given variant SKU
productSchema.methods.decreaseStock = async function (sku, qty = 1) {
  const variant = this.variants.find((v) => v.sku === sku);
  if (!variant) throw new Error(`Variant SKU ${sku} not found`);
  if (variant.stock < qty) throw new Error(`Insufficient stock for SKU ${sku}`);
  variant.stock -= qty;
  return this.save();
};

// Increase stock for a given variant SKU
productSchema.methods.increaseStock = async function (sku, qty = 1) {
  const variant = this.variants.find((v) => v.sku === sku);
  if (!variant) throw new Error(`Variant SKU ${sku} not found`);
  variant.stock += qty;
  return this.save();
};

// ── Static aggregations ───────────────────────────────────────────────────────

// Find products with any variant stock <= threshold
productSchema.statics.findLowStock = function (threshold = 5) {
  return this.aggregate([
    { $unwind: '$variants' },
    { $match: { 'variants.stock': { $lte: threshold } } },
    {
      $group: {
        _id: '$_id',
        name: { $first: '$name' },
        lowVariants: { $push: '$variants' },
      },
    },
  ]);
};

// Average rating per category
productSchema.statics.categoryRatings = function () {
  return this.aggregate([
    { $unwind: { path: '$reviews', preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: '$category',
        avgCategoryRating: { $avg: '$reviews.rating' },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

module.exports = mongoose.model('CatalogProduct', productSchema);
