import http from 'node:http';
import WebSocket from 'ws';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { MAX_BODY, MAX_PENDING, Body, cleanHeaders, frames } from './shared.mjs';

const args = process.argv.slice(2);
const option = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const relayUrl = option('--url', process.env.TUNNEL_URL);
const port = Number(option('--port', process.env.PORT || 4321));
const timeout = Number(option('--timeout', 25000));
const idle = Number(option('--idle', 600000));
const token = process.env.TUNNEL_AGENT_TOKEN;
if (!relayUrl || !token || !Number.isInteger(port) || port < 1 || port > 65535 || !(timeout > 0) || !(idle > 0)) {
  console.error('Usage: TUNNEL_AGENT_TOKEN=… node agent.mjs --url https://relay.example --port 4321');
  process.exit(1);
}
const url = new URL(relayUrl);
if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('The relay URL must use HTTPS');
url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
url.pathname = '/__tunnel/connect';
url.search = '';
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
let delay = 1000;
let active = 0;
let lastRequest = Date.now();
let closing = false;

function respond(socket, id, status, headers = [], body = new Uint8Array()) {
  send(socket, JSON.stringify({ type: 'res', id, status, headers }));
  for (const frame of frames(id, body)) send(socket, frame);
}

function forward(head, body, socket) {
  if (active >= MAX_PENDING) return respond(socket, head.id, 503);
  let headers;
  try {
    if (typeof head.path !== 'string' || !head.path.startsWith('/') || head.path.startsWith('//')) throw new Error();
    headers = Object.fromEntries(cleanHeaders(new Headers(head.headers)));
    delete headers['content-length'];
  } catch {
    return respond(socket, head.id, 400);
  }
  active++;
  lastRequest = Date.now();
  let finished = false;
  const finish = (status, outputHeaders, data) => {
    if (finished) return;
    finished = true;
    active--;
    clearTimeout(timer);
    respond(socket, head.id, status, outputHeaders, data);
  };
  const request = http.request({ hostname: '127.0.0.1', port, path: head.path, method: head.method, headers }, response => {
    const output = new Body();
    response.on('data', chunk => {
      output.size += chunk.length;
      if (output.size > MAX_BODY) {
        response.destroy();
        finish(502);
      } else output.chunks.push(chunk);
    });
    response.on('end', () => {
      const filtered = cleanHeaders(new Headers(response.headers)).filter(([name]) => name !== 'set-cookie' && name !== 'content-length');
      for (const cookie of response.headers['set-cookie'] || []) filtered.push(['set-cookie', cookie]);
      finish(response.statusCode, filtered, output.bytes());
    });
    response.on('error', () => finish(502));
    response.on('close', () => finish(502));
  });
  const timer = setTimeout(() => {
    request.destroy();
    finish(504);
  }, timeout);
  request.on('error', () => finish(502));
  request.end(body);
}

function send(socket, data) {
  if (socket.readyState === WebSocket.OPEN) socket.send(data);
}

function connect() {
  if (closing) return;
  const options = { headers: { Authorization: `Bearer ${token}` }, handshakeTimeout: 15000, maxPayload: 1024 * 1024 };
  if (proxy && url.protocol === 'wss:') options.agent = new HttpsProxyAgent(proxy);
  const socket = new WebSocket(url, options);
  const incoming = new Map();
  let heartbeat;
  let alive = true;
  socket.on('open', () => {
    delay = 1000;
    console.log('Tunnel connected to ' + relayUrl);
    heartbeat = setInterval(() => {
      if (Date.now() - lastRequest >= idle) {
        console.log('Tunnel closed after inactivity.');
        closing = true;
        socket.close();
      } else if (!alive) {
        console.error('No answer from the relay; reconnecting.');
        socket.terminate();
      } else {
        alive = false;
        socket.ping();
      }
    }, Math.min(20000, idle));
  });
  socket.on('pong', () => { alive = true; });
  socket.on('message', message => {
    alive = true;
    let frame;
    try { frame = JSON.parse(message.toString()); } catch { return console.error('Invalid message'); }
    if (frame.type === 'req' && typeof frame.id === 'string' && !incoming.has(frame.id)) {
      if (incoming.size >= MAX_PENDING) return respond(socket, frame.id, 503);
      incoming.set(frame.id, { head: frame, body: new Body() });
    } else if (frame.type === 'data' && incoming.has(frame.id)) {
      const entry = incoming.get(frame.id);
      try {
        if (!entry.body.push(frame)) return;
        incoming.delete(frame.id);
        forward(entry.head, entry.body.bytes(), socket);
      } catch {
        incoming.delete(frame.id);
        respond(socket, frame.id, 413);
      }
    }
  });
  socket.on('error', error => console.error('Connection error:', error.code || error.message));
  socket.on('close', code => {
    clearInterval(heartbeat);
    if (code === 4001) console.log('Tunnel replaced by another agent.');
    if (closing || code === 4001) process.exit(0);
    const wait = delay * (0.8 + Math.random() * 0.4);
    delay = Math.min(delay * 2, 30000);
    console.log(`Tunnel disconnected; retrying in ${Math.round(wait / 1000)} s.`);
    setTimeout(connect, wait);
  });
}

process.on('SIGTERM', () => process.exit(0));
connect();
