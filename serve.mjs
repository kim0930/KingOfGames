import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAccounts } from './src/accounts.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.EMBERHOLD_PORT || 4173);
const accounts = await createAccounts({
  dataDir: resolve(root, process.env.EMBERHOLD_DATA_DIR || '.emberhold'),
  publicOrigin: process.env.EMBERHOLD_ORIGIN,
  port,
});
const types = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
};

async function serveMedia(request, response, file, type) {
  const info = await stat(file);
  if (!info.isFile()) {
    response.writeHead(404).end('Not found');
    return;
  }
  const headers = {
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache',
    'Content-Type': type,
  };
  const range = request.method === 'GET' && /^bytes=(\d*)-(\d*)$/.exec(request.headers.range ?? '');
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), info.size - 1) : info.size - 1;
    if (start >= info.size || end < start) {
      response.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + info.size }).end();
      return;
    }
    response.writeHead(206, {
      ...headers,
      'Content-Length': end - start + 1,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + info.size,
    });
    await pipeline(createReadStream(file, { start, end }), response);
    return;
  }
  response.writeHead(200, { ...headers, 'Content-Length': info.size });
  if (request.method === 'HEAD') response.end();
  else await pipeline(createReadStream(file), response);
}

createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (path === '/api' || path.startsWith('/api/')) {
      await accounts(request, response, path);
      return;
    }
    if (path.split('/').some(segment => segment.startsWith('.'))) {
      response.writeHead(404).end('Not found');
      return;
    }
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path));
    const type = types[extname(file)];
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !type) {
      response.writeHead(404).end('Not found');
      return;
    }
    if (type.startsWith('video/') || type.startsWith('audio/')) {
      await serveMedia(request, response, file, type);
      return;
    }
    const body = await readFile(file);
    response.writeHead(200, {
      'Content-Type': type,
      'Cache-Control': 'no-cache',
    }).end(body);
  } catch (error) {
    if (response.headersSent || response.destroyed) return;
    const status = error instanceof URIError ? 400 : error.code === 'ENOENT' ? 404 : 500;
    response.writeHead(status).end(status === 500 ? 'Server error' : 'Unavailable');
  }
}).listen(port, '127.0.0.1', () => {
  console.log('Emberhold: http://127.0.0.1:' + port);
});
