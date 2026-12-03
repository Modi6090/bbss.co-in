import './build.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve, extname, sep} from 'node:path';

const root = resolve('dist');
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8'};
const port = Number(process.env.PORT ?? 4173);
createServer(async (request,response)=>{
 try {
  const path = decodeURIComponent(new URL(request.url,'http://localhost').pathname);
  const target = resolve(root,'.'+path+(extname(path)?'':(path.endsWith('/')?'':'/')+'index.html'));
  if (!target.startsWith(root+sep)) throw new Error('Invalid path');
  const data = await readFile(target);
  response.writeHead(200,{'Content-Type':types[extname(target)]??'application/octet-stream','X-Content-Type-Options':'nosniff'});
  response.end(data);
 } catch {
  response.writeHead(404,{'Content-Type':types['.html']});
  response.end(await readFile(root+'/404.html'));
 }
}).on('error',error=>{
 console.error(`Preview server could not bind to 127.0.0.1:${port} (${error.code}).`);
 process.exitCode = 1;
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}`));
