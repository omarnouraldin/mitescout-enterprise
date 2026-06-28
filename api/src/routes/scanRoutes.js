const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { auth } = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, process.env.UPLOAD_DIR || './uploads'),
  filename: (req, file, cb) => cb(null, `${uuidv4()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

module.exports = (db, broadcast) => {
  // POST /api/scans — submit a scan (with optional image)
  router.post('/', auth(['scout', 'manager']), upload.single('image'), (req, res) => {
    const { zone_id, risk_level, confidence, notes, lat, lng, offline_id } = req.body;
    if (!risk_level) return res.status(400).json({ error: 'risk_level required' });

    const id = uuidv4();
    const image_path = req.file ? req.file.filename : null;

    db.prepare(`
      INSERT INTO scans (id,scout_id,zone_id,farm_id,risk_level,confidence,image_path,notes,lat,lng)
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `).run(id, req.user.id, zone_id || null, req.user.farm_id, risk_level,
           confidence ? parseFloat(confidence) : null, image_path, notes || null,
           lat ? parseFloat(lat) : null, lng ? parseFloat(lng) : null);

    // Queue unclear scans for biologist review
    if (risk_level === 'unclear' && image_path) {
      db.prepare('INSERT INTO biologist_queue (id,scan_id,status) VALUES (?,?,?)').run(uuidv4(), id, 'pending');
    }

    const scan = db.prepare('SELECT * FROM scans WHERE id = ?').get(id);

    // Broadcast to connected dashboards
    broadcast({ type: 'NEW_SCAN', scan });

    res.status(201).json({ scan, offline_id });
  });

  // POST /api/scans/batch — offline sync (array of scans)
  router.post('/batch', auth(['scout']), (req, res) => {
    const { scans } = req.body;
    if (!Array.isArray(scans)) return res.status(400).json({ error: 'scans array required' });

    const results = [];
    const insert = db.prepare(`
      INSERT INTO scans (id,scout_id,zone_id,farm_id,risk_level,confidence,notes,lat,lng,created_at)
      VALUES (?,?,?,?,?,?,?,?,?,?)
    `);

    const insertMany = db.transaction((items) => {
      for (const s of items) {
        const id = uuidv4();
        insert.run(id, req.user.id, s.zone_id || null, req.user.farm_id, s.risk_level,
                   s.confidence || null, s.notes || null, s.lat || null, s.lng || null,
                   s.created_at || new Date().toISOString());
        results.push({ offline_id: s.offline_id, server_id: id });
      }
    });

    insertMany(scans);
    broadcast({ type: 'BATCH_SYNC', count: scans.length, farm_id: req.user.farm_id });
    res.json({ synced: results });
  });

  // GET /api/scans — list scans for the farm
  router.get('/', auth(['scout', 'manager', 'admin']), (req, res) => {
    const { zone_id, risk_level, limit = 100, offset = 0, from } = req.query;
    let sql = `SELECT s.*, u.name as scout_name, z.name as zone_name
               FROM scans s
               LEFT JOIN users u ON s.scout_id = u.id
               LEFT JOIN zones z ON s.zone_id = z.id
               WHERE s.farm_id = ?`;
    const params = [req.user.farm_id];
    if (zone_id) { sql += ' AND s.zone_id = ?'; params.push(zone_id); }
    if (risk_level) { sql += ' AND s.risk_level = ?'; params.push(risk_level); }
    if (from) { sql += ' AND s.created_at >= ?'; params.push(from); }
    sql += ' ORDER BY s.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const scans = db.prepare(sql).all(...params);
    res.json({ scans });
  });

  // GET /api/scans/heatmap — data for the heatmap
  router.get('/heatmap', auth(['manager', 'admin']), (req, res) => {
    const points = db.prepare(`
      SELECT s.lat, s.lng, s.risk_level, s.created_at, z.name as zone_name
      FROM scans s
      LEFT JOIN zones z ON s.zone_id = z.id
      WHERE s.farm_id = ? AND s.lat IS NOT NULL AND s.lng IS NOT NULL
      ORDER BY s.created_at DESC
    `).all(req.user.farm_id);
    res.json({ points });
  });

  return router;
};
