// Family keys contain 128 random bits. Only the derived access token travels with requests.
const familyCloud=(()=>{
 const slot='crew.family.sync.1',encoder=new TextEncoder();
 const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('');
 const hash=async s=>hex(await crypto.subtle.digest('SHA-256',encoder.encode(s)));
 const parse=s=>JSON.parse(s||'null');
 const read=()=>parse(localStorage.getItem(slot));
 const store=s=>localStorage.setItem(slot,JSON.stringify(s));
 const snapshot=d=>({players:d.players,group:d.group||''});
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const fresh=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
 async function derive(code){
  code=code.replace(/[\s-]/g,'').toLowerCase();
  if(!/^[a-f0-9]{32}$/.test(code))throw Error('מפתח משפחתי צריך להכיל 32 תווים.');
  const proof=await hash('delete:'+code);
  return {proof,token:await hash(proof),key:await hash('encryption:'+code)}
 }
 async function crypt({key},value,rev,open=false){
  const raw=Uint8Array.from(key.match(/../g),s=>parseInt(s,16));
  const k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
  const pack=open?Uint8Array.from(atob(value),s=>s.charCodeAt(0)):null;
  const iv=open?pack.slice(0,12):crypto.getRandomValues(new Uint8Array(12));
  const params={name:'AES-GCM',iv,additionalData:encoder.encode('crew-v1:'+rev)};
  if(open)return parse(new TextDecoder().decode(await crypto.subtle.decrypt(params,k,pack.slice(12))));
  const cipher=new Uint8Array(await crypto.subtle.encrypt(params,k,encoder.encode(JSON.stringify(value))));
  let binary=String.fromCharCode(...iv);
  for(let i=0;i<cipher.length;i+=8192)binary+=String.fromCharCode(...cipher.slice(i,i+8192));
  return btoa(binary)
 }
 async function api(s,msg){
  const r=await fetch('/api/family',{method:'POST',cache:'no-store',credentials:'omit',headers:{'Content-Type':'application/json',Authorization:'Bearer '+s.token},body:JSON.stringify(msg),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error(({403:'המפתח אינו מתאים',404:'החשבון לא נמצא. בדקו את המפתח.',409:'המכשיר השני שמר שינוי. נסו לסנכרן שוב.',413:'היומן גדול מדי לסנכרון.',429:'נסו שוב כעבור דקה.',503:'האחסון בשרת טרם חובר.'})[r.status]||'אין חיבור לשרת');
  return r.json()
 }
 function combine(base,mine,theirs){
  function choice(b,m,t){
   if(same(b,m))return t;
   if(same(b,t)||same(m,t))return m;
   throw Error('בוצעו עריכות שונות לאותו פרופיל. השינויים נשמרו בנפרד. התאימו את הכינויים והרמות בשני המכשירים ונסו שוב.')
  }
  const find=(s,id)=>s.players.find(p=>p.id===id);
  const ids=new Set([...mine.players,...theirs.players].map(p=>p.id));
  const players=[];
  for(const id of ids){
   const b=find(base,id),m=find(mine,id),t=find(theirs,id);
   if(!b||!m||!t||same(m,b)||same(t,b)){
    const v=choice(b,m,t);if(v)players.push(v);continue
   }
   const p={...t};
   for(const k of ['name','emoji','level'])p[k]=choice(b[k],m[k],t[k]);
   const records={...t.records};
   for(const [key,value] of Object.entries(m.records||{}))records[key]=Math.max(records[key]||0,value);
   const key=e=>e.uid||JSON.stringify(e);
   const seen=new Set([...(b.log||[]),...(t.log||[])].map(key));
   const added=(m.log||[]).filter(e=>!seen.has(key(e)));
   p.log=[...(t.log||[]),...added].sort((a,b)=>a.at-b.at).slice(-300);
   p.points=(t.points||0)+added.reduce((a,e)=>a+e.score,0);
   p.records=records;players.push(p)
  }
  if(!players.length)throw Error('יש להשאיר לפחות שחקן אחד במשפחה.');
  return {players,group:choice(base.group,mine.group,theirs.group)}
 }
 if(typeof window==='undefined')return {combine,derive,crypt,api};
 let busy=false,timer,notice='',shown=false;
 function connected(){try{return !!read()}catch{return false}}
 function status(msg){
  notice=msg;
  for(const id of ['syncMsg','syncBadge']){const el=document.getElementById?.(id);if(el)el.textContent=msg}
 }
 function swap(family){
  const d=readProfiles();
  d.players=family.players;d.group=family.group;
  if(!d.players.some(p=>p.id===d.currentId))d.currentId=d.players[0].id;
  localStorage.setItem(profileKey,JSON.stringify(d));
  Object.assign(data,d)
 }
 async function sync(){
  if(!connected()||busy||active)return;
  if(document.getElementById('memberForm')||document.getElementById('groupForm')){
   if(document.activeElement?.closest?.('form')){schedule();return}
  }
  busy=true;
  try{
   const s=read(),mine=snapshot(readProfiles());
   const remote=await api(s,{op:'get'});
   const other=remote.rev===s.rev?s.base:await crypt(s,remote.box,remote.rev,true);
   const merged=combine(s.base,mine,other);
   let rev=remote.rev;
   if(!same(merged,other)){
    const box=await crypt(s,merged,rev+1);
    rev=(await api(s,{op:'put',rev,box})).rev
   }
   if(read()?.token!==s.token)return;
   if(!same(mine,snapshot(readProfiles()))||active||document.activeElement?.closest?.('form')){schedule();return}
   if(rev!==s.rev)store({...s,rev,base:merged});
   if(!same(merged,mine)){
    swap(merged);
    if(shown)panel();else home()
   }
   status('סונכרן בשעה '+new Date().toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'}))
  }catch(err){status('טרם סונכרן · '+err.message)}finally{busy=false}
 }
 function schedule(){
  if(!connected())return;
  clearTimeout(timer);status('ממתין לסנכרון');timer=setTimeout(sync,500)
 }
 function panel(){
  shown=true;
  const on=connected();
  render('<div class="row"><h2>☁ חשבון משפחתי</h2>'+navBack()+'</div>'+
  '<p>להורים · כינויים, דמויות, רמות, נקודות ויומן תוצאות מוצפנים בדפדפן ומסתנכרנים בין המכשירים. שלבים פנימיים בקורסים נשארים במכשיר.</p>'+
  (on?'<h3>'+groupName()+'</h3><div class="row">'+btn('סנכרון עכשיו','syncNow')+btn('ניהול שחקנים','profiles','soft')+'</div><p>לחיבור מכשיר נוסף בחרו בו ״חיבור למשפחה״ והזינו את המפתח ששמרתם. כל מי שמחזיק במפתח יכול לקרוא ולשנות את נתוני המשפחה.</p>'+
  '<details><summary>ניתוק או מחיקת חשבון</summary><p>ניתוק מחזיר את הפרופילים המקומיים שהיו לפני החיבור. שינויים שטרם סונכרנו לא יישמרו בחשבון.</p>'+btn('ניתוק המכשיר','unlink','soft')+
  '<p>מחיקה מהשרת משאירה עותק מקומי במכשירים שחוברו.</p>'+keyField()+btn('מחיקת החשבון מהשרת','eraseCloud','quiet')+'</details>':
  '<p>השתמשו בכינויים בלבד. כל מי שמשתמש במכשיר מחובר יכול לצפות בתוצאות ולערוך פרופילים. שמרו את המפתח אצל ההורה. אין שחזור במייל.</p>'+
  '<div id="connectArea">'+btn('יצירת חשבון עם הצוות הנוכחי','prepare')+'<hr><h3>חיבור למשפחה קיימת</h3><p>הצוות המקומי יישמר בנפרד עד הניתוק.</p>'+keyField()+btn('חיבור למשפחה','connect','soft')+'</div>')+
  '<p role="status" id="syncMsg">'+esc(notice)+'</p>');
 }
 function keyField(){return '<label>מפתח משפחתי<input id="parentKey" type="password" autocomplete="off" spellcheck="false" dir="ltr" maxlength="48"></label>'}
 let pending='';
 async function action(act){
  if(busy){status('סנכרון מתבצע. נסו שוב בעוד רגע.');return}
  if(act==='cloud'){panel();return}
  if(act==='syncNow'){await sync();return}
  busy=true;
  try{
   if(act==='prepare'){
    pending=fresh();
    document.getElementById('connectArea').innerHTML='<h3>שמרו את המפתח במנהל סיסמאות</h3><input dir="ltr" readonly aria-label="מפתח פרטי" style="width:100%;font:16px monospace" value="'+pending.match(/.{4}/g).join('-')+'"><p>אין לשלוח אותו בצ׳אט. המפתח לא יוצג שוב. ביצירת החשבון אתם מאשרים שמירת נתונים מוצפנים בשרת.</p>'+btn('שמרתי את המפתח · יצירת חשבון','createCloud');return
   }
   const s=read();
   if(act==='unlink'||act==='eraseCloud'){
    if(!s||!confirm(act==='unlink'?'לנתק את המכשיר ולחזור לצוות המקומי הקודם?':'למחוק לצמיתות את חשבון המשפחה מהשרת?'))return;
    if(act==='eraseCloud'){
     const {proof,token}=await derive(document.getElementById('parentKey').value);
     if(token!==s.token)throw Error('מפתח שגוי');
     await api(s,{op:'delete',proof,rev:s.rev})
    }else swap(s.before);
    localStorage.removeItem(slot);location.reload();return
   }
   if(s)return;
   const create=act==='createCloud',before=snapshot(readProfiles());
   const {token,key}=await derive(create?pending:document.getElementById('parentKey').value);
   const account={token,key,before};
   if(!canSave)throw Error('נדרשת שמירה מקומית');
   status('מתחברים…');
   if(create){
    const result=await api(account,{op:'put',rev:0,box:await crypt(account,before,1)});
    store({...account,base:before,rev:result.rev})
   }else{
    const result=await api(account,{op:'get'});
    const base=await crypt(account,result.box,result.rev,true);
    store({...account,base,rev:result.rev});swap(base)
   }
   pending='';status('המשפחה מחוברת');panel()
  }catch(e){status(e.message)}finally{busy=false}
 }
 if(window.addEventListener){
  window.addEventListener('online',schedule);
  window.addEventListener('focus',schedule);
  window.addEventListener('storage',e=>{if(e.key===slot||e.key===profileKey){if(!e.newValue||!e.oldValue||!active&&e.key===profileKey)location.reload()}});
  setInterval(()=>{if(!document.hidden&&connected()&&!active)sync()},60000);
  schedule()
 }
 return {connected,schedule,action,badge:()=>esc(notice||'חשבון משפחתי'),leave:()=>{shown=false;pending=''}}
})();
if(typeof module!=='undefined')module.exports=familyCloud;
