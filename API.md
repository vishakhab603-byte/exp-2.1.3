# Experiment 2.1.3 — API Reference
Base URL: http://localhost:3003

## Create a product
POST /api/products
Content-Type: application/json

{
  "name": "T-Shirt",
  "category": "Clothing",
  "basePrice": 19.99,
  "tags": ["casual", "cotton"],
  "variants": [
    { "sku": "12345-S", "color": "red", "size": "S", "price": 19.99, "stock": 10 }
  ]
}

## Get all products
GET /api/products

## Get by category
GET /api/products?category=Clothing

## Get one product  (includes averageRating + totalStock virtuals)
GET /api/products/:id

## Update a product
PUT /api/products/:id

## Delete a product
DELETE /api/products/:id

---

## Add a review
POST /api/products/:id/reviews
Content-Type: application/json

{
  "user": "alice",
  "rating": 5,
  "comment": "Great quality!"
}

---

## Update stock
PATCH /api/products/:id/stock
Content-Type: application/json

{
  "sku": "12345-S",
  "qty": 3,
  "action": "decrease"   // or "increase"
}

---

## Aggregations

### Low-stock products (default threshold = 5)
GET /api/products/agg/low-stock
GET /api/products/agg/low-stock?threshold=3

### Average rating per category
GET /api/products/agg/category-ratings

---
Valid categories: Electronics | Clothing | Appliances | Books | Other
