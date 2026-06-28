// SQLite schema — auto-migrates on startup
const initSchema = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('scout','manager','admin','biologist')),
      farm_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS farms (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      location TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS zones (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL,
      name TEXT NOT NULL,
      qr_code TEXT UNIQUE,
      lat REAL,
      lng REAL,
      FOREIGN KEY (farm_id) REFERENCES farms(id)
    );

    CREATE TABLE IF NOT EXISTS scans (
      id TEXT PRIMARY KEY,
      scout_id TEXT NOT NULL,
      zone_id TEXT,
      farm_id TEXT NOT NULL,
      risk_level TEXT NOT NULL CHECK(risk_level IN ('none','low','high','unclear')),
      confidence REAL,
      image_path TEXT,
      notes TEXT,
      lat REAL,
      lng REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      synced INTEGER DEFAULT 1,
      FOREIGN KEY (scout_id) REFERENCES users(id),
      FOREIGN KEY (zone_id) REFERENCES zones(id)
    );

    CREATE TABLE IF NOT EXISTS biologist_queue (
      id TEXT PRIMARY KEY,
      scan_id TEXT NOT NULL,
      assigned_to TEXT,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','in_review','labeled')),
      label TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      reviewed_at DATETIME,
      FOREIGN KEY (scan_id) REFERENCES scans(id)
    );

    CREATE TABLE IF NOT EXISTS ipm_actions (
      id TEXT PRIMARY KEY,
      risk_level TEXT NOT NULL,
      action_type TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      rei_hours INTEGER,
      product TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      farm_id TEXT NOT NULL,
      manager_id TEXT NOT NULL,
      product TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (farm_id) REFERENCES farms(id)
    );
  `);
};

module.exports = { initSchema };
