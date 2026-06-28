require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const { initSchema } = require('./db/schema');
const { setupWebSocket, broadcast } = require('./ws/broadcast');

const app = express();
const server = http.createServer(app);

// DB
const db = new Database(process.env.DB_PATH || './mitescout.db');
db.pragma('journal_mode = WAL');
initSchema(db);

// Uploads dir
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.resolve(uploadDir)));

// Routes
app.use('/api/auth', require('./routes/authRoutes')(db));
app.use('/api/scans', require('./routes/scanRoutes')(db, broadcast));
app.use('/api/fleet', require('./routes/fleetRoutes')(db));
app.use('/api/biologist', require('./routes/biologistRoutes')(db));
app.use('/api/ipm', require('./routes/biologistRoutes')(db));
app.use('/api/orders', require('./routes/orderRoutes')(db));

app.get('/api/zones', (req, res) => {
  // Quick zones endpoint (no auth required for QR scanner)
  const { farm_id } = req.query;
  const zones = farm_id
    ? db.prepare('SELECT * FROM zones WHERE farm_id = ?').all(farm_id)
    : db.prepare('SELECT * FROM zones').all();
  res.json({ zones });
});

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// WebSocket
setupWebSocket(server);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`🌿 MiteScout API running on http://localhost:${PORT}`));
