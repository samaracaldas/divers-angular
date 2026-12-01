// Servidor estático mínimo para conferir o build como a Vercel serve: /rota -> rota/index.html e 404.html.
// Uso: npm run serve:static
import { resolve as resolvePath } from 'node:path';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
const root = resolvePath(process.argv[2] ?? 'dist/divers-angular/browser'); const port = Number(process.argv[3] || 4300);
const types = { '.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.woff':'font/woff','.xml':'application/xml','.txt':'text/plain','.ico':'image/x-icon','.png':'image/png','.svg':'image/svg+xml' };
const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };
createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  for (const c of [join(root, path), join(root, path, 'index.html'), join(root, path + '.html')]) {
    if (c.startsWith(root) && await isFile(c)) { res.writeHead(200, { 'content-type': types[extname(c)] || 'application/octet-stream' }); return res.end(await readFile(c)); }
  }
  res.writeHead(404, { 'content-type': types['.html'] });
  res.end(await readFile(join(root, '404.html')).catch(() => 'Não encontrado'));
}).listen(port, () => console.log('serving on ' + port));
