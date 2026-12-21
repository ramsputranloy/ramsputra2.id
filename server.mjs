import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2':'font/woff2', '.webp':'image/webp', '.png':'image/png', '.jpeg':'image/jpeg', '.mp4':'video/mp4' };
const port = Number(process.env.PORT || 5173);
const server = createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const vendor = ['/vendor/three.module.js','/vendor/three.core.js'].includes(pathname);
    const font = pathname === '/fonts/space-grotesk.woff2';
    const file = pathname.startsWith('/assets/') ? resolve(root,'public','.'+pathname) : font ? resolve(root,'node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2') : vendor ? resolve(root,'node_modules/three/build',pathname.split('/').pop()) : resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) throw new Error('Invalid path');
    const data = await readFile(file);
    const headers={ 'Content-Type': types[extname(file)] || 'application/octet-stream' };
    if(extname(file)==='.mp4') {
      headers['Accept-Ranges']='bytes';
      const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
      if(range) {
        const start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):data.length-1,data.length-1);
        if(start> end || start>=data.length) {res.writeHead(416,{'Content-Range':'bytes */'+data.length});res.end();return;}
        res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${data.length}`,'Content-Length':end-start+1});
        res.end(data.subarray(start,end+1));return;
      }
    }
    res.writeHead(200, headers);
    res.end(data);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});
server.listen(port, '127.0.0.1', () => console.log(`Rama Studio is running at http://127.0.0.1:${server.address().port}`));
