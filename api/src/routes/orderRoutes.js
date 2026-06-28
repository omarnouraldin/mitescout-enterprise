const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

// Mock product catalog
const CATALOG = [
  { id: 'p1', name: 'Phytoseiulus persimilis (live)', unit: 'sachets', min_qty: 100, price_per_unit: 2.50, risk_level: 'low' },
  { id: 'p2', name: 'Amblyseius californicus (live)', unit: 'sachets', min_qty: 100, price_per_unit: 2.80, risk_level: 'high' },
  { id: 'p3', name: 'Spinosad SC (OMRI-listed)', unit: 'liters', min_qty: 5, price_per_unit: 45.00, risk_level: 'high' },
  { id: 'p4', name: 'Neem Oil Concentrate', unit: 'liters', min_qty: 5, price_per_unit: 18.00, risk_level: 'low' },
  { id: 'p5', name: 'Predator Mite Blend (mixed)', unit: 'sachets', min_qty: 50, price_per_unit: 3.20, risk_level: 'high' },
];

module.exports = (db) => {
  // GET /api/orders/catalog
  router.get('/catalog', auth(['manager', 'admin']), (req, res) => {
    res.json({ products: CATALOG });
  });

  // GET /api/orders
  router.get('/', auth(['manager', 'admin']), (req, res) => {
    const orders = db.prepare(`
      SELECT o.*, u.name as manager_name FROM orders o
      JOIN users u ON o.manager_id = u.id
      WHERE o.farm_id = ? ORDER BY o.created_at DESC
    `).all(req.user.farm_id);
    res.json({ orders });
  });

  // POST /api/orders
  router.post('/', auth(['manager', 'admin']), (req, res) => {
    const { product, quantity, unit } = req.body;
    if (!product || !quantity || !unit) return res.status(400).json({ error: 'product, quantity, unit required' });

    const id = uuidv4();
    db.prepare('INSERT INTO orders (id,farm_id,manager_id,product,quantity,unit) VALUES (?,?,?,?,?,?)')
      .run(id, req.user.farm_id, req.user.id, product, parseInt(quantity), unit);

    res.status(201).json({ order: db.prepare('SELECT * FROM orders WHERE id = ?').get(id) });
  });

  return router;
};
