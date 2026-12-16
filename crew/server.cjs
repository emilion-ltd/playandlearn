// One replica, a dedicated persistent /data volume, HTTPS at Coolify.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite');
const digest=s=>createHash('sha256').update(s).digest('hex');
function createServer(file,web){
 const db=file?new DatabaseSync(file):null;
 db?.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS families(id TEXT PRIMARY KEY, rev INTEGER NOT NULL, box TEXT NOT NULL)');
 const limits=new Map();
 const timer=setInterval(()=>limits.clear(),60000);timer.unref();
 const server=http.createServer(async(req,res)=>{
  const respond=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))};
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Frame-Options','SAMEORIGIN');
  try{
   const route=req.url.split('?')[0];
   if(route==='/api/family'){
    if(!db)return respond(503,{});
    if(req.method!=='POST'||req.headers['content-type']!=='application/json'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return respond(403,{});
    const token=req.headers.authorization?.match(/^Bearer ([0-9a-f]{64})$/)?.[1];
    if(!token)return respond(401,{});
    const id=digest(token),ip=req.socket.remoteAddress;
    const count=k=>{const n=(limits.get(k)||0)+1;limits.set(k,n);return n};
    if(count(ip)>1500||count(id)>90)return respond(429,{});
    let body='',size=0;
    for await(const chunk of req){size+=chunk.length;if(size>2000000)return respond(413,{});body+=chunk.toString('latin1')}
    let msg;try{msg=JSON.parse(body)}catch{return respond(400,{})}
    const {op,rev,box,proof}=msg||{};
    const row=db.prepare('SELECT rev,box FROM families WHERE id=?').get(id);
    if(op==='get')return row?respond(200,row):respond(404,{});
    if(!Number.isSafeInteger(rev)||rev<0)return respond(400,{});
    if((row?.rev||0)!==rev)return respond(409,{});
    if(op==='delete'&&row){
     if(!/^[a-f0-9]{64}$/.test(proof)||digest(proof)!==token)return respond(403,{});
     db.prepare('DELETE FROM families WHERE id=?').run(id);return respond(200,{deleted:true})
    }
    if(op!=='put'||typeof box!=='string'||!/^[A-Za-z0-9+/]{40,}={0,2}$/.test(box))return respond(400,{});
    if(!row){
     if(count('new:'+ip)>30||box.length>500000||fs.statSync(file,{throwIfNoEntry:false})?.size>512*1024*1024)return respond(429,{});
     db.prepare('INSERT INTO families VALUES (?,1,?)').run(id,box)
    }else db.prepare('UPDATE families SET rev=?,box=? WHERE id=?').run(rev+1,box,id);
    return respond(200,{rev:rev+1})
   }
   if(!['GET','HEAD'].includes(req.method))return respond(405,{});
   const target=route.endsWith('/')?route+'index.html':route;
   if(!/^\/[a-zA-Z0-9_./@+-]+$/.test(target)||target.includes('..'))return respond(404,{});
   const name=path.join(web,target),stat=fs.statSync(name,{throwIfNoEntry:false});
   if(!stat?.isFile())return respond(404,{});
   const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.webp':'image/webp','.woff2':'font/woff2','.mp3':'audio/mpeg','.wav':'audio/wav','.webmanifest':'application/manifest+json','.gif':'image/gif'};
   res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache'});
   if(req.method==='HEAD')return res.end();
   fs.createReadStream(name).on('error',()=>res.destroy()).pipe(res)
  }catch{if(!res.headersSent)respond(500,{});else res.destroy()}
 });
 server.requestTimeout=15000;
 server.on('close',()=>{clearInterval(timer);db?.close()});
 return server
}
module.exports=createServer;
if(require.main===module){
 const mounted=fs.readFileSync('/proc/self/mountinfo','utf8').includes(' /data ');
 if(process.getuid()===0){
  if(mounted)fs.chownSync('/data',1000,1000);
  process.setgroups([]);process.setgid(1000);process.setuid(1000)
 }
 process.umask(0o077);
 if(!mounted)console.warn('Family sync disabled: missing /data volume');
 createServer(mounted?'/data/crew.sqlite':null,'/srv/web').listen(80,'0.0.0.0')
}
