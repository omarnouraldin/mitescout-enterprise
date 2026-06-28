require('dotenv').config();
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { initSchema } = require('./schema');

const db = new Database(process.env.DB_PATH || './mitescout.db');
initSchema(db);

// Clear for fresh seed
db.exec(`
  DELETE FROM orders; DELETE FROM biologist_queue; DELETE FROM scans;
  DELETE FROM zones; DELETE FROM users; DELETE FROM farms; DELETE FROM ipm_actions;
`);

const farmId = uuidv4();
const farm2Id = uuidv4();

// Farms
db.prepare(`INSERT INTO farms (id, name, location) VALUES (?, ?, ?)`).run(farmId, 'GreenLeaf Greenhouse #1', 'San Diego, CA');
db.prepare(`INSERT INTO farms (id, name, location) VALUES (?, ?, ?)`).run(farm2Id, 'Valley Tomato Farm', 'Fresno, CA');

// Zones
const zones = [
  { id: uuidv4(), farm_id: farmId, name: 'Row A — Tomatoes', qr: 'QR-A1', lat: 32.7157, lng: -117.1611 },
  { id: uuidv4(), farm_id: farmId, name: 'Row B — Peppers',  qr: 'QR-B1', lat: 32.7160, lng: -117.1615 },
  { id: uuidv4(), farm_id: farmId, name: 'Row C — Cucumbers',qr: 'QR-C1', lat: 32.7163, lng: -117.1620 },
  { id: uuidv4(), farm_id: farmId, name: 'Row D — Strawberries', qr: 'QR-D1', lat: 32.7155, lng: -117.1608 },
];
zones.forEach(z => db.prepare(`INSERT INTO zones (id,farm_id,name,qr_code,lat,lng) VALUES (?,?,?,?,?,?)`).run(z.id,z.farm_id,z.name,z.qr,z.lat,z.lng));

// Users
const passwordHash = bcrypt.hashSync('demo1234', 10);
const managerId = uuidv4();
const scoutId1 = uuidv4();
const scoutId2 = uuidv4();
const biologistId = uuidv4();

db.prepare(`INSERT INTO users (id,name,email,password_hash,role,farm_id) VALUES (?,?,?,?,?,?)`)
  .run(managerId, 'Alex Manager', 'manager@demo.com', passwordHash, 'manager', farmId);
db.prepare(`INSERT INTO users (id,name,email,password_hash,role,farm_id) VALUES (?,?,?,?,?,?)`)
  .run(scoutId1, 'Maria Scout', 'scout@demo.com', passwordHash, 'scout', farmId);
db.prepare(`INSERT INTO users (id,name,email,password_hash,role,farm_id) VALUES (?,?,?,?,?,?)`)
  .run(scoutId2, 'James Scout', 'scout2@demo.com', passwordHash, 'scout', farmId);
db.prepare(`INSERT INTO users (id,name,email,password_hash,role,farm_id) VALUES (?,?,?,?,?,?)`)
  .run(biologistId, 'Dr. Chen', 'bio@demo.com', passwordHash, 'biologist', null);

// Scans (demo data for heatmap)
const riskLevels = ['none','low','high','high','low','unclear','none','high'];
const now = Date.now();
zones.forEach((z, zi) => {
  for (let i = 0; i < 5; i++) {
    const scanId = uuidv4();
    const risk = riskLevels[(zi * 2 + i) % riskLevels.length];
    const ts = new Date(now - (i * 3600000 * 2)).toISOString();
    db.prepare(`INSERT INTO scans (id,scout_id,zone_id,farm_id,risk_level,confidence,lat,lng,created_at)
                VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(scanId, i % 2 === 0 ? scoutId1 : scoutId2, z.id, farmId, risk,
           risk === 'unclear' ? null : Math.random() * 0.3 + 0.7,
           z.lat + (Math.random() - 0.5) * 0.0005,
           z.lng + (Math.random() - 0.5) * 0.0005, ts);

    if (risk === 'unclear') {
      db.prepare(`INSERT INTO biologist_queue (id,scan_id,status) VALUES (?,?,?)`)
        .run(uuidv4(), scanId, 'pending');
    }
  }
});

// IPM Actions
const ipmData = [
  { id: uuidv4(), risk_level: 'low', action_type: 'biological', title: 'Release Phytoseiulus persimilis', description: 'Apply 50 predatory mites per m². Monitor for 5 days.', rei_hours: 0, product: 'Phytoseiulus persimilis (live)' },
  { id: uuidv4(), risk_level: 'low', action_type: 'cultural', title: 'Increase Humidity', description: 'Raise relative humidity to 70–80%. Spider mites thrive in dry conditions.', rei_hours: 0, product: null },
  { id: uuidv4(), risk_level: 'high', action_type: 'biological', title: 'High-Density Predator Release', description: 'Apply 100 predatory mites per m² plus Amblyseius californicus as a backup.', rei_hours: 0, product: 'Amblyseius californicus (live)' },
  { id: uuidv4(), risk_level: 'high', action_type: 'chemical', title: 'Organic Acaricide Application', description: 'Apply Spinosad or Neem oil. Ensure full leaf coverage including undersides.', rei_hours: 4, product: 'Spinosad SC (OMRI-listed)' },
  { id: uuidv4(), risk_level: 'high', action_type: 'quarantine', title: 'Zone Quarantine Protocol', description: 'Restrict worker movement in affected zone. Remove heavily infested plants.', rei_hours: 0, product: null },
];
ipmData.forEach(a => db.prepare(`INSERT INTO ipm_actions (id,risk_level,action_type,title,description,rei_hours,product) VALUES (?,?,?,?,?,?,?)`).run(a.id,a.risk_level,a.action_type,a.title,a.description,a.rei_hours,a.product));

console.log('✅ Seed complete');
console.log('   manager@demo.com / demo1234  (Manager)');
console.log('   scout@demo.com   / demo1234  (Scout)');
console.log('   bio@demo.com     / demo1234  (Biologist)');
