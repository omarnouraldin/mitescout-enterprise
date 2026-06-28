const router = require('express').Router();
const { auth } = require('../middleware/auth');

module.exports = (db) => {
  // GET /api/fleet — all scouts + their last scan
  router.get('/', auth(['manager', 'admin']), (req, res) => {
    const scouts = db.prepare(`
      SELECT u.id, u.name, u.email,
             s.id as last_scan_id, s.risk_level as last_risk, s.created_at as last_scan_time,
             z.name as last_zone
      FROM users u
      LEFT JOIN scans s ON s.id = (
        SELECT id FROM scans WHERE scout_id = u.id ORDER BY created_at DESC LIMIT 1
      )
      LEFT JOIN zones z ON s.zone_id = z.id
      WHERE u.role = 'scout' AND u.farm_id = ?
      ORDER BY s.created_at DESC
    `).all(req.user.farm_id);
    res.json({ scouts });
  });

  // GET /api/fleet/stats — summary stats for the dashboard
  router.get('/stats', auth(['manager', 'admin']), (req, res) => {
    const today = new Date().toISOString().slice(0, 10);
    const stats = db.prepare(`
      SELECT
        COUNT(*) as total_scans,
        SUM(CASE WHEN risk_level = 'high' THEN 1 ELSE 0 END) as high_risk,
        SUM(CASE WHEN risk_level = 'low' THEN 1 ELSE 0 END) as low_risk,
        SUM(CASE WHEN risk_level = 'none' THEN 1 ELSE 0 END) as no_risk,
        SUM(CASE WHEN risk_level = 'unclear' THEN 1 ELSE 0 END) as unclear,
        SUM(CASE WHEN DATE(created_at) = ? THEN 1 ELSE 0 END) as scans_today
      FROM scans WHERE farm_id = ?
    `).get(today, req.user.farm_id);

    const activeZones = db.prepare(`
      SELECT COUNT(DISTINCT zone_id) as count FROM scans
      WHERE farm_id = ? AND created_at >= datetime('now', '-24 hours')
    `).get(req.user.farm_id);

    res.json({ ...stats, active_zones_24h: activeZones.count });
  });

  return router;
};
