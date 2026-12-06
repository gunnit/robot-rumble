import http from 'node:http';
import { randomInt } from 'node:crypto';
import { WebSocket, WebSocketServer } from 'ws';

// Only two sockets know a room. Rooms and their codes disappear when the host leaves.
const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const port = Number(process.env.PORT || 8124);
const maxFrame = 48 * 1024;
const server = http.createServer((req, res) => {
  const ok = req.url === '/health';
  res.writeHead(ok ? 200 : 404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
  res.end(ok ? 'Robot Rumble rooms ready\n' : 'Not found\n');
});
const wss = new WebSocketServer({ noServer: true, maxPayload: maxFrame, perMessageDeflate: false });
function allowedOrigin(origin) {
  if (origin === 'https://gunnit.github.io') return true;
  if (process.env.NODE_ENV === 'production' || process.env.RENDER) return false;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || '');
}
server.on('upgrade', (req, socket, head) => {
  if (req.url !== '/v1' || !allowedOrigin(req.headers.origin) || wss.clients.size >= 64) {
    socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
    return;
  }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws));
});
function tell(ws, message) {
  if (ws?.readyState === WebSocket.OPEN) ws.send(JSON.stringify(message));
}
function makeCode() {
  let code;
  do { code = Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join(''); }
  while (rooms.has(code));
  return code;
}
wss.on('connection', ws => {
  let room, host = false, windowStart = 0, count = 0;
  let frameStart = 0, frames = 0;
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => ws.terminate());
  const timer = setTimeout(() => { if (!room) ws.close(1008, 'Room required'); }, 12000);
  ws.on('message', (data, binary) => {
    const now = Date.now();
    if (now - windowStart >= 1000) { count = 0; windowStart = now; }
    if (++count > 160) { ws.close(1008, 'Too many messages'); return; }
    const peer = room && (host ? room.guest : room.host);
    if (binary) {
      if (!host || !peer || data.length > maxFrame) return;
      if (now - frameStart >= 1000) { frameStart = now; frames = 0; }
      if (++frames > 24 || peer.readyState !== WebSocket.OPEN || peer.bufferedAmount > 2 * maxFrame) {
        tell(ws, { type: 'ack' });
      } else peer.send(data, { binary: true });
      return;
    }
    let m;
    try { m = JSON.parse(data); } catch { ws.close(1008, 'Invalid message'); return; }
    if (!m || typeof m !== 'object') return;
    if (!room) {
      if (m.type === 'create' && rooms.size < 32) {
        room = { code: makeCode(), host: ws, guest: null };
        rooms.set(room.code, room);
        host = true;
        tell(ws, { type: 'created', code: room.code });
      } else if (m.type === 'join' && typeof m.code === 'string') {
        const found = rooms.get(m.code);
        if (!found || found.guest) {
          tell(ws, { type: 'error', reason: found ? 'full' : 'missing' });
          ws.close();
        } else {
          room = found;
          room.guest = ws;
          tell(ws, { type: 'joined' });
          tell(room.host, { type: 'partner' });
        }
      } else { tell(ws, { type: 'error', reason: 'busy' }); ws.close(); }
      return;
    }
    if (!peer || peer.readyState !== WebSocket.OPEN) return;
    if (!host && m.type === 'input' && Number.isInteger(m.held) && Number.isInteger(m.tap)) {
      tell(peer, { type: 'input', held: m.held & 127, tap: m.tap & 127 });
    } else if (!host && ['ack', 'video-on', 'video-off', 'pause'].includes(m.type)) {
      tell(peer, { type: m.type });
    } else if (m.type === 'signal' && data.length < 16384) {
      tell(peer, { type: 'signal', signal: m.signal });
    } else if (host && m.type === 'audio' && data.length < 512) {
      tell(peer, { type: 'audio', track: m.track, sounds: m.sounds, music: m.music });
    }
  });
  ws.on('close', () => {
    clearTimeout(timer);
    if (!room) return;
    if (host) {
      rooms.delete(room.code);
      if (room.guest) { tell(room.guest, { type: 'ended' }); room.guest.close(); }
    } else if (room.guest === ws) {
      room.guest = null;
      tell(room.host, { type: 'left' });
    }
  });
});
const heartbeat = setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    ws.ping();
  }
}, 20000);
wss.on('close', () => clearInterval(heartbeat));
server.listen(port, '0.0.0.0', () => console.log('Robot Rumble rooms listening on ' + port));
