import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdirSync, chmodSync, createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { services } from '../src/services.js';
import { adminPage } from './admin.js';

const adminPassword = process.env.BOOKING_ADMIN_PASSWORD;
if (!adminPassword || adminPassword.length < 20) {
  throw new Error('Set BOOKING_ADMIN_PASSWORD to a strong password of at least 20 characters.');
}
if (!process.env.BOOKING_DB_PATH) {
  throw new Error('Set BOOKING_DB_PATH to a SQLite file on a persistent private volume.');
}
const databasePath = resolve(process.env.BOOKING_DB_PATH);
const dist = fileURLToPath(new URL('../dist', import.meta.url));
const publicDirectories = [dist, fileURLToPath(new URL('../public', import.meta.url))];
if (publicDirectories.some(directory => databasePath === directory || databasePath.startsWith(directory + sep))) {
  throw new Error('Store the booking database outside the public directory.');
}
const allowedOrigin = process.env.BOOKING_ORIGIN ? new URL(process.env.BOOKING_ORIGIN).origin : null;
const host = process.env.BOOKING_HOST ?? '127.0.0.1';
const port = Number(process.env.BOOKING_PORT ?? 3000);

process.umask(0o077);
mkdirSync(dirname(databasePath), { recursive: true, mode: 0o700 });
const database = new DatabaseSync(databasePath);
chmodSync(databasePath, 0o600);
database.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 5000;
  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    service TEXT NOT NULL,
    option TEXT NOT NULL,
    doctor TEXT NOT NULL,
    time TEXT NOT NULL
  ) STRICT;
`);
const add = database.prepare('INSERT INTO appointments (name, phone, service, option, doctor, time) VALUES (?, ?, ?, ?, ?, ?)');
const list = database.prepare('SELECT * FROM appointments WHERE id < ? ORDER BY id DESC LIMIT 51');
const passwordHash = createHash('sha256').update(adminPassword).digest();
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'], ['.png', 'image/png'], ['.webp', 'image/webp'], ['.jpg', 'image/jpeg'],
  ['.woff2', 'font/woff2'],
]);

let failedLogins = [];
let lastBookingTimes = [];

function json(response, status, payload) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(payload));
}

function authenticated(request) {
  const match = /^Basic (\S+)$/i.exec(request.headers.authorization ?? '');
  if (!match) return false;
  const credentials = Buffer.from(match[1], 'base64').toString('utf8');
  if (!credentials.startsWith('admin:')) return false;
  const provided = createHash('sha256').update(credentials.slice(6)).digest();
  return timingSafeEqual(passwordHash, provided);
}

function showAdmin(request, response, url) {
  response.setHeader('X-Robots-Tag', 'noindex, nofollow');
  response.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  const now = Date.now();
  failedLogins = failedLogins.filter(time => now - time < 5 * 60_000);
  if (request.headers.authorization && failedLogins.length >= 12) {
    response.writeHead(429, { 'Retry-After': '300' }).end('Попробуйте позже.');
    return;
  }
  if (!authenticated(request)) {
    if (request.headers.authorization) failedLogins.push(now);
    response.writeHead(401, { 'WWW-Authenticate': 'Basic realm="A Plomb appointments", charset="UTF-8"' }).end('Требуется вход.');
    return;
  }
  const cursor = Number(url.searchParams.get('before'));
  const rows = list.all(Number.isSafeInteger(cursor) && cursor > 0 ? cursor : Number.MAX_SAFE_INTEGER);
  response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(adminPage(rows));
}

async function parseBooking(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 4096) return null;
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!data || typeof data !== 'object') return null;
    const { name, phone, service, option = '', doctor = '', time = '' } = data;
    if (![name, phone, service, option, doctor, time].every(value => typeof value === 'string')) return null;
    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const phoneLength = cleanPhone.replace(/\D/g, '').length;
    const catalogItem = services.find(item => item.title === service);
    if (!cleanName || cleanName.length > 100 || cleanPhone.length > 28
      || !/^\+?[\d\s().-]+$/.test(cleanPhone) || phoneLength < 7 || phoneLength > 15
      || !catalogItem || (option && !catalogItem.options?.some(item => item.title === option))
      || doctor.length > 100 || !['', 'Утром', 'Днём', 'Вечером'].includes(time)) return null;
    return [cleanName, cleanPhone, service, option, doctor.trim(), time];
  } catch {
    return null;
  }
}

async function booking(request, response) {
  const origin = request.headers.origin;
  const sameOrigin = origin === `https://${request.headers.host}`
    || (request.headers.host === `127.0.0.1:${port}` && origin === `http://${request.headers.host}`)
    || (request.headers.host === `localhost:${port}` && origin === `http://${request.headers.host}`);
  if (origin && origin !== allowedOrigin && !sameOrigin) {
    json(response, 403, { error: 'origin_not_allowed' });
    return;
  }
  if (origin && origin === allowedOrigin) {
    response.setHeader('Access-Control-Allow-Origin', allowedOrigin);
    response.setHeader('Vary', 'Origin');
  }
  if (request.method === 'OPTIONS') {
    response.writeHead(204, { 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' }).end();
    return;
  }
  if (request.method !== 'POST') {
    json(response, 405, { error: 'method_not_allowed' });
    return;
  }
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    json(response, 415, { error: 'expected_json' });
    return;
  }
  if (Number(request.headers['content-length']) > 4096) {
    json(response, 413, { error: 'body_too_large' });
    return;
  }
  const fields = await parseBooking(request);
  if (!fields) {
    json(response, 400, { error: 'invalid_booking' });
    return;
  }
  const now = Date.now();
  lastBookingTimes = lastBookingTimes.filter(time => now - time < 60_000);
  if (lastBookingTimes.length >= 20) {
    response.setHeader('Retry-After', '60');
    json(response, 429, { error: 'try_again_later' });
    return;
  }
  add.run(...fields);
  lastBookingTimes.push(now);
  json(response, 201, { saved: true });
}

async function serveStatic(request, response, url) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405).end();
    return;
  }
  const pathname = decodeURIComponent(url.pathname);
  const filename = resolve(dist, `.${pathname === '/' ? '/index.html' : pathname}`);
  const contentType = contentTypes.get(extname(filename));
  if (!filename.startsWith(dist + sep) || !contentType || !(await stat(filename).catch(() => null))?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': contentType });
  if (request.method === 'HEAD') response.end();
  else createReadStream(filename).on('error', () => response.destroy()).pipe(response);
}

const server = createServer({ requestTimeout: 15_000 }, async (request, response) => {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('Referrer-Policy', 'no-referrer');
  try {
    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/admin' || url.pathname === '/admin/') {
      response.setHeader('Cache-Control', 'no-store');
      if (request.method === 'GET') showAdmin(request, response, url);
      else response.writeHead(405).end();
    } else if (url.pathname === '/api/appointments') {
      response.setHeader('Cache-Control', 'no-store');
      await booking(request, response);
    } else {
      await serveStatic(request, response, url);
    }
  } catch {
    if (!response.headersSent) json(response, 500, { error: 'internal_error' });
    else response.destroy();
  }
});
server.listen(port, host, () => process.stdout.write(`Booking server listening on ${host}:${port}\n`));
