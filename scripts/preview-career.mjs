import {createServer} from 'node:http';
import {mkdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {handleCareerApi} from '../worker/careerApi.mjs';

const DIST_DIR = path.resolve('dist');
const SCHEMA_PATH = path.resolve('drizzle/0001_career_saves.sql');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
};

function readArg(flag, fallback) {
  const index = process.argv.indexOf(flag);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const port = Number(readArg('--port', process.env.PORT || '4173'));
const host = readArg('--host', process.env.HOST || '127.0.0.1');
const useMemory = process.argv.includes('--memory');
const dbPath = useMemory ? ':memory:' : path.resolve(readArg('--db', '.local/career.sqlite'));

if (!useMemory) {
  await mkdir(path.dirname(dbPath), {recursive: true});
}

const sql = new DatabaseSync(dbPath);
sql.exec(await readFile(SCHEMA_PATH, 'utf8'));

const DB = {
  prepare(query) {
    return {
      bind(...args) {
        return {
          async first() {
            return sql.prepare(query).get(...args) ?? null;
          },
          async run() {
            return {meta: sql.prepare(query).run(...args)};
          },
        };
      },
    };
  },
};

function parseCookies(header) {
  const out = new Map();
  if (!header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    out.set(k, v);
  }
  return out;
}

function resolveDistFile(pathname) {
  const mapped = pathname === '/' ? '/index.html' : pathname === '/city' ? '/city.html' : pathname;
  let decoded;
  try {
    decoded = decodeURIComponent(mapped);
  } catch {
    return null;
  }
  const normalized = path.posix.normalize(decoded);
  if (!normalized.startsWith('/') || normalized.includes('\0')) return null;
  const candidate = path.resolve(DIST_DIR, '.' + normalized);
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + path.sep)) return null;
  const rel = path.relative(DIST_DIR, candidate).split(path.sep);
  if (rel.some(seg => seg.startsWith('.') || seg === 'server' || seg === 'drizzle')) return null;
  return candidate;
}

async function sendWebResponse(res, response) {
  const headers = Object.fromEntries(response.headers.entries());
  res.writeHead(response.status, headers);
  if (response.body) {
    res.end(Buffer.from(await response.arrayBuffer()));
  } else {
    res.end();
  }
}

const server = createServer(async (req, res) => {
  try {
    const hostHeader = req.headers.host || `${host}:${port}`;
    const url = new URL(req.url || '/', 'http://' + hostHeader);
    const pathname = url.pathname;
    const cookies = parseCookies(req.headers.cookie);

    if (pathname === '/health') {
      res.writeHead(200, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'});
      res.end(JSON.stringify({ok: true, host, port, persistence: useMemory ? 'memory' : 'sqlite'}));
      return;
    }

    if (['/signin-with-chatgpt', '/signout-with-chatgpt', '/auth/signin', '/auth/signout'].includes(pathname)) {
      const dest = url.searchParams.get('return_to') ?? '/';
      const target = dest.startsWith('/') && !dest.startsWith('//') ? dest : '/';
      const signingIn = pathname.endsWith('/signin') || pathname.startsWith('/signin');
      res.writeHead(302, {
        Location: target,
        'Set-Cookie': `local-player=${signingIn ? 'local-player' : ''}; Path=/; HttpOnly; SameSite=Lax`,
      });
      res.end();
      return;
    }

    if (pathname === '/api/career') {
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      }
      headers.delete('oai-authenticated-user-id');
      if (cookies.get('local-player') === 'local-player') {
        headers.set('oai-authenticated-user-id', 'local-pc-player');
      }
      const chunks = [];
      if (!['GET', 'HEAD'].includes(req.method || 'GET')) {
        for await (const c of req) chunks.push(c);
      }
      const origin =
        req.headers['x-forwarded-proto'] && req.headers['x-forwarded-host']
          ? `${req.headers['x-forwarded-proto']}://${req.headers['x-forwarded-host']}`
          : url.origin;
      const webReq = new Request(new URL(pathname + url.search, origin), {
        method: req.method,
        headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      });
      const response = await handleCareerApi(webReq, {DB}, new URL(webReq.url));
      const headersOut = new Headers(response.headers);
      headersOut.set('X-Auth-Mode', 'local');
      headersOut.set('X-Auth-Signin', '/auth/signin');
      headersOut.set('X-Auth-Signout', '/auth/signout');
      await sendWebResponse(res, new Response(response.body, {status: response.status, headers: headersOut}));
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Method not allowed');
      return;
    }

    if (pathname === '/city/') {
      res.writeHead(308, {Location: '/city' + url.search});
      res.end();
      return;
    }

    const filePath = resolveDistFile(pathname);
    if (!filePath) {
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Not found');
      return;
    }

    const info = await stat(filePath).catch(() => null);
    if (!info || !info.isFile()) {
      res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'});
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    if (req.method === 'HEAD') {
      res.end();
      return;
    }
    res.end(await readFile(filePath));
  } catch (err) {
    console.error('Local server error:', err);
    if (!res.headersSent) res.writeHead(500, {'Content-Type': 'text/plain; charset=utf-8'});
    res.end('Local server request failed');
  }
});

server.on('error', err => {
  if (err?.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use. Try: npm run dev -- --port ${port + 1}`);
    process.exit(1);
  }
  console.error('Failed to start local server:', err);
  process.exit(1);
});

server.listen(port, host, () => {
  const displayHost = host === '0.0.0.0' ? 'localhost' : host;
  console.log(`After Hours: Abuja running at http://${displayHost}:${port}/`);
  console.log(`  Static files: ${DIST_DIR} (live reload on refresh, no rebuild needed)`);
  console.log(`  Career saves: ${useMemory ? 'in-memory SQLite' : dbPath}`);
});
