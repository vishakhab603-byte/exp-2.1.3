/**
 * Seed script — run once to populate sample data.
 * Usage:  npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Product  = require('./models/Product');

const sampleProducts = [
  {
    name: 'T-Shirt',
    category: 'Clothing',
    basePrice: 19.99,
    tags: ['casual', 'cotton'],
    variants: [
      { sku: '12345-S', color: 'red',  size: 'S', price: 19.99, stock: 0 },
      { sku: '12345-M', color: 'red',  size: 'M', price: 19.99, stock: 10 },
      { sku: '12345-L', color: 'blue', size: 'L', price: 21.99, stock: 3 },
    ],
    reviews: [
      { user: 'alice',   rating: 5, comment: 'Fits perfectly!' },
      { user: 'bob',     rating: 4, comment: 'Good quality.' },
    ],
  },
  {
    name: 'Wireless Mouse',
    category: 'Electronics',
    basePrice: 29.99,
    tags: ['peripherals', 'wireless'],
    variants: [
      { sku: 'WM-BLK', color: 'Black', size: 'one-size', price: 29.99, stock: 20 },
      { sku: 'WM-WHT', color: 'White', size: 'one-size', price: 29.99, stock: 2 },
    ],
    reviews: [
      { user: 'carol', rating: 4, comment: 'Very responsive.' },
      { user: 'dave',  rating: 3, comment: 'Battery life could be better.' },
    ],
  },
  {
    name: 'Outdoor Jacket',
    category: 'Clothing',
    basePrice: 89.99,
    tags: ['outdoor', 'waterproof'],
    variants: [
      { sku: '96765-B', color: 'Black', size: 'M', price: 89.99, stock: 2 },
      { sku: '96765-G', color: 'Green', size: 'L', price: 89.99, stock: 8 },
    ],
    reviews: [
      { user: 'eve', rating: 5, comment: 'Perfect for hiking.' },
    ],
  },
  {
    name: 'Air Conditioner',
    category: 'Appliances',
    basePrice: 499.99,
    tags: ['cooling', 'inverter'],
    variants: [
      { sku: 'AC-1.5T', color: 'White', size: '1.5 Ton', price: 499.99, stock: 4 },
    ],
    reviews: [],   // no reviews yet → avgCategoryRating will be null
  },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected. Seeding…');
  await Product.deleteMany({});
  const inserted = await Product.insertMany(sampleProducts);
  console.log(`✅  Inserted ${inserted.length} products`);
  await mongoose.disconnect();
})();
