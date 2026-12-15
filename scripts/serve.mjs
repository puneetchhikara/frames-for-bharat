import './build-catalog.mjs'
import './package-release.mjs'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
const types={'.html':'text/html; charset=utf-8','.webp':'image/webp','.js':'text/javascript','.json':'application/json','.css':'text/css','.wasm':'application/wasm','.avif':'image/avif','.svg':'image/svg+xml'}
http.createServer((req,res)=>{
 let url=new URL(req.url,'http://localhost').pathname
 if(/^\/local-zip\/[a-z0-9.-]+\.zip$/.test(url)&&fs.existsSync('dist/'+path.basename(url))){
   res.setHeader('Content-Type','application/zip')
   res.setHeader('Content-Disposition','attachment; filename="'+path.basename(url)+'"')
   return fs.createReadStream('dist/'+path.basename(url)).pipe(res)
 }
 if(url.endsWith('/'))url+='index.html'
 const f=path.resolve('_site','.'+url)
 if(!f.startsWith(path.resolve('_site')+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream')
 fs.createReadStream(f).pipe(res)
}).listen(8641,'127.0.0.1',()=>console.log('http://127.0.0.1:8641'))


