const router = require('express').Router();
const { auth } = require('../middleware/auth');

module.exports = (db) => {
  // GET /api/biologist/queue
  router.get('/queue', auth(['biologist', 'admin']), (req, res) => {
    const items = db.prepare(`
      SELECT bq.*, s.image_path, s.lat, s.lng, s.created_at as scan_time,
             u.name as scout_name, z.name as zone_name
      FROM biologist_queue bq
      JOIN scans s ON bq.scan_id = s.id
      LEFT JOIN users u ON s.scout_id = u.id
      LEFT JOIN zones z ON s.zone_id = z.id
      WHERE bq.status != 'labeled'
      ORDER BY bq.created_at ASC
    `).all();
    res.json({ items });
  });

  // PATCH /api/biologist/queue/:id — label an item
  router.patch('/queue/:id', auth(['biologist', 'admin']), (req, res) => {
    const { label, notes } = req.body;
    if (!label) return res.status(400).json({ error: 'label required' });

    db.prepare(`
      UPDATE biologist_queue
      SET label = ?, notes = ?, status = 'labeled', assigned_to = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(label, notes || null, req.user.id, req.params.id);

    // Update the original scan's risk_level with the verified label
    const item = db.prepare('SELECT scan_id FROM biologist_queue WHERE id = ?').get(req.params.id);
    if (item) {
      db.prepare('UPDATE scans SET risk_level = ? WHERE id = ?').run(label, item.scan_id);
    }

    res.json({ success: true });
  });

  // GET /api/ipm/:riskLevel — IPM protocol for a risk level
  router.get('/ipm/:riskLevel', auth(), (req, res) => {
    const actions = db.prepare('SELECT * FROM ipm_actions WHERE risk_level = ?').all(req.params.riskLevel);
    res.json({ actions });
  });

  return router;
};
