const test=require('node:test'),assert=require('node:assert/strict');
const {derive,crypt,combine}=require('./cloud.js');
const server=require('./server.cjs');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
test('family vault, persistence, separation, revision checks and parent deletion',async t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'crew-')),file=path.join(tmp,'test.sqlite');
 let app,url;
 async function start(){app=server(file,__dirname);await new Promise(r=>app.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+app.address().port+'/api/family'}
 const stop=()=>new Promise(r=>app.close(r));
 await start();t.after(async()=>{await stop();fs.rmSync(tmp,{force:true,recursive:true})});
 const a=await derive('ab'.repeat(16)),b=await derive('cd'.repeat(16));
 const call=(s,msg)=>fetch(url,{method:'POST',headers:{Authorization:'Bearer '+s.token,'Content-Type':'application/json'},body:JSON.stringify(msg)});
 const team={group:'משפחה',players:[{name:'נסיון',id:'1',log:[],points:0}]};
 const box=await crypt(a,team,1);assert(!box.includes('נסיון'));
 await assert.rejects(crypt(b,box,1,true));await assert.rejects(crypt(a,box,2,true));
 assert.equal((await call(a,{op:'put',rev:0,box})).status,200);
 await stop();await start();
 assert.equal((await call(b,{op:'get'})).status,404);
 const saved=await (await call(a,{op:'get'})).json();
 assert.deepEqual(await crypt(a,saved.box,1,true),team);
 assert.equal((await call(a,{op:'put',rev:0,box})).status,409);
 assert.equal((await call(a,{op:'delete',rev:1,proof:b.proof})).status,403);
 assert.equal((await call(a,{op:'delete',rev:1,proof:a.proof})).status,200);
 assert.equal((await call(a,{op:'get'})).status,404)
});
test('two devices merge once, conflicts never overwrite',()=>{
 const make=(n=0)=>({group:'g',players:[{id:'p',name:'a',points:n,records:{k:n},log:n?[{at:n,score:n}]:[]}]});
 const base=make(),a=make(5),b=make(6),m=combine(base,a,b);
 assert.equal(m.players[0].points,11);assert.equal(m.players[0].log.length,2);
 assert.equal(combine(base,a,m).players[0].points,11);
 a.group='a';b.group='b';assert.throws(()=>combine(base,a,b))
});
test('parent UI links a second browser and restores local data on disconnect',async t=>{
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'crew-')),app=server(path.join(tmp,'test.sqlite'),__dirname);
 await new Promise(r=>app.listen(0,'127.0.0.1',r));
 t.after(async()=>{await new Promise(r=>app.close(r));fs.rmSync(tmp,{force:true,recursive:true})});
 const make=id=>{
  const data={players:[{id,name:id,points:0}],currentId:id},cache=new Map([['p',JSON.stringify(data)]]),fields={};
  const localStorage={getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)};
  const ctx={data,localStorage,profileKey:'p',window:{},canSave:true,active:false,location:{reload(){}},
   readProfiles:()=>JSON.parse(cache.get('p')),render(){},home(){},confirm:()=>true,btn:()=>'',navBack:()=>'',groupName:()=>'',esc:s=>s,
   document:{getElementById:k=>fields[k]||(fields[k]={})},TextEncoder,TextDecoder,crypto,btoa,atob,AbortSignal,
   fetch:(_,opts)=>fetch('http://127.0.0.1:'+app.address().port+'/api/family',opts)};
  const ui=require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'cloud.js'),'utf8')+'\nfamilyCloud',ctx);
  return {ui,fields,data,cache}
 };
 const a=make('A'),b=make('B');
 await a.ui.action('prepare');const key=a.fields.connectArea.innerHTML.match(/value="([^"]+)"/)[1];
 await a.ui.action('createCloud');assert(a.ui.connected());
 b.fields.parentKey={value:key};await b.ui.action('connect');assert.equal(b.data.currentId,'A');
 a.data.players[0].points=10;a.cache.set('p',JSON.stringify(a.data));
 await a.ui.action('syncNow');await b.ui.action('syncNow');assert.equal(b.data.players[0].points,10);
 await b.ui.action('unlink');assert.equal(b.data.currentId,'B');assert(!b.ui.connected())
});
