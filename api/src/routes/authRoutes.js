const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

module.exports = (db) => {
  // POST /api/auth/login
  router.post('/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role, farm_id: user.farm_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, farm_id: user.farm_id } });
  });

  // POST /api/auth/register (admin only in production)
  router.post('/register', (req, res) => {
    const { name, email, password, role, farm_id } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ error: 'Missing fields' });

    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const id = uuidv4();
    const password_hash = bcrypt.hashSync(password, 10);
    db.prepare('INSERT INTO users (id,name,email,password_hash,role,farm_id) VALUES (?,?,?,?,?,?)').run(id, name, email, password_hash, role, farm_id || null);

    const token = jwt.sign({ id, name, email, role, farm_id: farm_id || null }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id, name, email, role, farm_id: farm_id || null } });
  });

  return router;
};
