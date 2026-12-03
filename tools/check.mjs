import {readFile,readdir,stat} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const dist=resolve(root,'dist');
let pages=0,links=0;
async function walk(folder,generated=false){for(const e of await readdir(folder,{withFileTypes:true})){
  const path=resolve(folder,e.name);if(e.isDirectory()){await walk(path,generated);continue;}
  if(!['.html','.css','.xml','.txt','.json','.js','.mjs','.md','.yml'].includes(extname(path)))continue;
  const text=await readFile(path,'utf8');
  if(/[\u2013\u2014]/u.test(text))throw Error(`Prohibited dash in ${path}`);
  if(extname(path)==='.html'&&generated){
    pages++;
    const ids = new Set([...text.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
    for(const [,raw] of text.matchAll(/\s(?:href|src|action|poster)="([^"]+)"/g)){
      if(/^(?:https?:|mailto:|data:)/.test(raw))continue;
      if(raw.startsWith('#')){
        if(path.startsWith(resolve(dist,'wiki')) && !ids.has(raw.slice(1)))throw Error(`Missing wiki anchor ${raw} in ${path}`);
        continue;
      }
      const target=raw.split(/[?#]/)[0];
      const dest=target.startsWith('/')?resolve(dist,'.'+target):resolve(dirname(path),target);
      await stat(dest);links++;
    }
    if(!text.includes('<h1>')&&!text.includes('<h1 '))throw Error(`Missing h1: ${path}`);
  }
}}
await walk(dist,true);
await walk(resolve(root,'content'));
await walk(resolve(root,'tools'));
await walk(resolve(root,'public'));
console.log(`Checked ${pages} HTML pages, ${links} local references, and final text for prohibited dashes.`);
