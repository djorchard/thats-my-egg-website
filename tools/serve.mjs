import http from 'node:http';
import {createReadStream} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root = fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp4':'video/mp4','.vtt':'text/vtt; charset=utf-8','.otf':'font/otf','.xml':'application/xml; charset=utf-8','.txt':'text/plain; charset=utf-8'};

function serveVideo(req,res,path,size,headers) {
  headers['Accept-Ranges']='bytes';
  const match=req.method==='GET' && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? '');
  let start=0;
  let end=size-1;
  let status=200;
  if(match && (match[1] || match[2])) {
    start=match[1] ? Number(match[1]) : Math.max(0,size-Number(match[2]));
    if(match[1] && match[2]) end=Math.min(end,Number(match[2]));
    if(start>end) return res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`}).end();
    headers['Content-Range']=`bytes ${start}-${end}/${size}`;
    status=206;
  }
  res.writeHead(status,{...headers,'Content-Length':end-start+1});
  if(req.method==='HEAD' || size===0) return res.end();
  const stream=createReadStream(path,{start,end});
  stream.on('error',()=>res.destroy());
  res.on('close',()=>stream.destroy());
  stream.pipe(res);
}

const server=http.createServer(async(req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return;}
  try{
    let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(path!==resolve(root)&&!path.startsWith(resolve(root)+sep)){res.writeHead(403).end();return;}
    const info=await stat(path);
    if(info.isDirectory())path=resolve(path,'index.html');
    const type=types[extname(path)]||'application/octet-stream';
    const headers={'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
    if(type==='video/mp4') return serveVideo(req,res,path,info.size,headers);
    const content=await readFile(path);
    res.writeHead(200,headers);
    res.end(req.method==='HEAD'?undefined:content);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'}).end('Not found');}
});
server.listen(8898,'127.0.0.1',()=>console.log('Website preview: http://127.0.0.1:8898'));
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close(()=>process.exit(0)));
