const { WebSocketServer } = require('ws');
const jwt = require('jsonwebtoken');

let wss;
const clients = new Set();

const setupWebSocket = (server) => {
  wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    // Authenticate via query param token
    const url = new URL(req.url, 'http://localhost');
    const token = url.searchParams.get('token');
    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      ws.user = user;
      clients.add(ws);
      ws.send(JSON.stringify({ type: 'CONNECTED', user: { name: user.name, role: user.role } }));
    } catch {
      ws.close(4001, 'Unauthorized');
      return;
    }

    ws.on('close', () => clients.delete(ws));
    ws.on('error', () => clients.delete(ws));
  });
};

const broadcast = (data) => {
  const msg = JSON.stringify(data);
  for (const client of clients) {
    if (client.readyState === 1) client.send(msg);
  }
};

module.exports = { setupWebSocket, broadcast };
