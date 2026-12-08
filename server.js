// Apex Drop BR — servidor simples, igual ao Universo Chat:
// só serve os arquivos do jogo (pasta dist/) na porta do Render.
// Sem Vite, sem preview, sem bloqueio de host.
// Node puro, sem dependência nenhuma.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);

  if (pathname === '/health') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('ok');
    return;
  }

  // O jogo chama /api/... e /ws, mas esta versão leve não tem
  // backend. Responde 404 limpo em vez de travar — o jogo
  // continua offline, com bots, como já fazia.
  if (pathname.startsWith('/api/')) {
    res.writeHead(404, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'API indisponivel nesta versao leve.' }));
    return;
  }

  if (pathname === '/') pathname = '/index.html';
  let filePath = path.join(DIST, pathname);

  // Não deixa sair da pasta dist/
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA: qualquer rota que não é arquivo volta pro index.html
      if (!pathname.startsWith('/assets/')) {
        fs.readFile(path.join(DIST, 'index.html'), (err2, html) => {
          if (err2) {
            res.writeHead(500);
            res.end('dist/ nao encontrada. Rode npm run build.');
          } else {
            res.writeHead(200, { 'content-type': MIME['.html'] });
            res.end(html);
          }
        });
        return;
      }
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Apex Drop BR rodando na porta ${PORT}`);
});
