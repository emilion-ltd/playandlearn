// Shared with the React lessons. Only local nicknames ever appear on screen.
const profileKey='learn-he-players-v2';
const icons=['🦊','🐼','🐸','🐯','🐳','🦉','🦁','🦄','🐙','🐲','🐶','🐝','🐰','🐨','🦋','🐱'];
const titles={letters:'זיהוי אותיות',spell:'איות',story:'הבנת הנקרא',keys:'הקלדה קצרה',band:'אולפן הצלילים',family:'משימה משפחתית',race:'מרוץ חידות',daily:'אתגר יומי',memory:'זיכרון',snake:'נחש המספרים',cube:'קובייה',math:'חשבון',science:'מדע',english:'אנגלית',typing:'הקלדה עיוורת','typing-mobile':'הקלדה בנייד',reading:'קריאה',music:'פסנתר'};
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}
function readProfiles(){
 try{const d=JSON.parse(localStorage.getItem(profileKey));if(Array.isArray(d?.players))return d}catch{}
 return {players:[],currentId:null};
}
const data=readProfiles();
function newMember(name,emoji,level){return {id:'p_'+Date.now()+'_'+Math.random().toString(36).slice(2),name,emoji,level,points:0,records:{},log:[]}}
if(!data.players.length)data.players.push(newMember('כוכב ראשון',icons[0],0));
function me(){return data.players.find(p=>p.id===data.currentId)||data.players[0]}
data.currentId=me().id;
function saveProfiles(initial=false){try{localStorage.setItem(profileKey,JSON.stringify(data));if(!initial)familyCloud.schedule()}catch{canSave=false}}
saveProfiles(true);
const levelOf=p=>[0,1,2].includes(p.level)?p.level:0;
const historyOf=p=>Array.isArray(p.log)?p.log:[];
const xp=p=>Number(p.points)||0;
function award(p,game,score,detail='',level=levelOf(p)){
 if(!p)return;
 const n=Math.max(0,Math.round(score));
 p.points=xp(p)+n;p.records={...p.records,[game]:Math.max(p.records?.[game]||0,n)};
 p.log=[...historyOf(p),{uid:globalThis.crypto?.randomUUID?.(),game,score:n,at:Date.now(),detail,level}].slice(-300);saveProfiles()
}
const navBack=()=>btn('חזרה לבית','home','quiet');
const showName=p=>esc(p.emoji)+' '+esc(p.name);
let groupName=()=>esc(data.group||'המשפחה שלי');
let selectedTab='all', roster=[], incoming=null,shareText='',shareLink='';
let teamTitle=i=>roster[i]?showName(roster[i]):faces[i]+' אורח '+(i+1);
const allLogs=()=>data.players.flatMap(p=>historyOf(p).map(e=>({...e,who:p}))).sort((a,b)=>b.at-a.at);
const todayLog=p=>historyOf(p).filter(e=>dateSeed(new Date(e.at))===dateSeed());
const sumPoints=()=>data.players.reduce((s,p)=>s+xp(p),0);
function shareBox(text,url=location.origin+'/'){
 shareText=text;shareLink=url;
 return '<div class="sharing"><strong>'+esc(text)+'</strong><small>השיתוף כולל תוצאה וקישור בלבד, ללא שמות.</small><div class="row">'+btn('שיתוף ↗','send','primary')+btn('העתקת קישור ותוצאה','copy','soft')+'</div><div role="status" id="notice"></div></div>'
}
async function sendScore(copy){
 const notice=document.querySelector('#notice'),msg=shareText+' '+shareLink;
 try{
 if(!copy&&navigator.share){await navigator.share({text:shareText,url:shareLink});return}
 await navigator.clipboard.writeText(msg);notice.textContent='התוצאה והקישור הועתקו. אפשר להדביק בוואטסאפ.'
 }catch(err){if(err.name!=='AbortError')notice.innerHTML='<textarea readonly aria-label="הודעה להעתקה">'+esc(msg)+'</textarea>'}
}
function profiles(){
 render('<div class="row"><h2>הצוות שלנו</h2>'+navBack()+'</div><p>בוחרים מי משחק עכשיו. אפשר לחבר את המשפחה לענן. השתמשו בכינויים.</p>'+
 btn(familyCloud.connected()?'☁ ניהול הסנכרון':'☁ חשבון הורה וסנכרון','cloud','soft')+
 '<form id="groupForm" class="row"><input name="group" aria-label="שם המשפחה או הקבוצה" maxlength="24" required value="'+groupName()+'"><button class="soft">שמירת שם הצוות</button></form>'+
 data.players.map((p,i)=>'<div class="member '+(p===me()?'current':'')+'">'+btn(showName(p)+'<small>'+levels[levelOf(p)]+' · '+xp(p)+' נק׳'+(p===me()?' · משחק עכשיו':'')+'</small>','choose:'+i,'memberName')+btn('עריכה','edit:'+i,'quiet')+'</div>').join('')+
 '<div class="row">'+btn('＋ הוספת שחקן','newPlayer')+btn('להתקדמות','stats','soft')+'</div><p id="formNote" role="status"></p>')
}
function editPlayer(i){
 const p=data.players[i];
 render('<h2>'+(p?'עריכת שחקן':'שחקן חדש')+'</h2><form id="memberForm" data-index="'+i+'"><label>כינוי<input name="nick" maxlength="18" autocomplete="off" required value="'+esc(p?.name||'')+'" placeholder="בלי שם מלא"></label><p>בחרו דמות</p><div class="avatars">'+[...new Set([...icons,...(p?[p.emoji]:[])])].map(ic=>'<label><input type="radio" name="icon" value="'+esc(ic)+'" '+(ic===(p?.emoji||icons[data.players.length%icons.length])?'checked':'')+'><span>'+esc(ic)+'</span></label>').join('')+'</div><label>רמת משחק <select name="level">'+levelOptions(levelOf(p||{}))+'</select></label><p id="formNote" role="status"></p><div class="row"><button class="primary">שמירה ובחירה</button><button type="button" class="quiet" data-act="profiles">ביטול</button></div></form>'+
 (p&&data.players.length>1?btn('מחיקת שחקן מהצוות','delete:'+i,'quiet'):''))
}
function levelOptions(l){return levels.map((v,k)=>'<option value="'+k+'" '+(l===k?'selected':'')+'>'+v+'</option>').join('')}
document.addEventListener('submit',e=>{
 const f=e.target;
 if(!['groupForm','memberForm'].includes(f.id))return;
 e.preventDefault();const v=new FormData(f),note=document.querySelector('#formNote');
 if(f.id==='groupForm'){data.group=v.get('group').trim().slice(0,24)||'המשפחה שלי';saveProfiles();profiles();document.querySelector('#formNote').textContent='שם הצוות נשמר';return}
 const i=+f.dataset.index,name=v.get('nick').trim(),emoji=v.get('icon'),level=+v.get('level');
 if(!name||data.players.some((p,k)=>i!==k&&p.name===name)){note.textContent='בחרו כינוי פנוי';return}
 let p=data.players[i];if(p)Object.assign(p,{name,emoji,level});else{p=newMember(name,emoji,level);data.players.push(p)}
 data.currentId=p.id;saveProfiles();home()
});
function removeMember(i){
 const p=data.players[i];if(!p||data.players.length<2||!confirm('למחוק את '+p.name+' ואת התוצאות האישיות מהצוות ומכל המכשירים המסונכרנים? אין אפשרות לשחזר.'))return;
 data.players.splice(i,1);data.currentId=me().id;
 try{for(const base of ['learn-he-progress-v1','learn-he-mobile-best','reading-playerName','reading-character','reading-totalStars','reading-completedQuestions','reading-bestTime'])localStorage.removeItem(base+':'+p.id)}catch{}
 saveProfiles();profiles()
}
function stats(idx=-1){
 const p=data.players[idx],list=allLogs().filter(e=>!p||e.who===p);
 const day=dateSeed(),week=Array.from({length:7},(_,i)=>list.filter(e=>dateSeed(new Date(e.at))===day-6+i).length);
 const days=['א','ב','ג','ד','ה','ו','ש'],labels=Object.keys(titles).filter(k=>list.some(e=>e.game===k));
 const score=p?xp(p):sumPoints(),sessions=week.reduce((a,b)=>a+b,0);
 render('<div class="row"><h2>יומן ההתקדמות</h2>'+navBack()+'</div><div class="tabs">'+btn(groupName(),'stats',p?'soft':'primary')+data.players.map((v,i)=>btn(showName(v),'person:'+i,p===v?'primary':'soft')).join('')+'</div>'+
 '<div class="row"><h3>'+score+' נקודות</h3><span>'+sessions+' סבבים ב־7 ימים</span></div><div class="bars">'+week.map((v,i)=>'<div>'+v+'<i style="height:'+(4+66*v/Math.max(1,...week))+'px"></i>'+days[(new Date().getDay()+i+1)%7]+'׳</div>').join('')+'</div>'+
 (!p?data.players.map((x,i)=>btn(showName(x)+' · '+xp(x)+' נק׳ ←','person:'+i,'scoreRow')).join(''):'')+
 (labels.length?'<h3>התקדמות לפי תחום</h3><small>השוואה בין שתי התוצאות האחרונות באותה רמה. סוגי משחקים שונים מעניקים ניקוד שונה.</small>'+labels.map(k=>{
 const items=list.filter(x=>x.game===k),last=items[0],prev=items.slice(1).find(x=>x.level===last.level&&x.who===last.who);
 return '<div class="row line"><strong>'+titles[k]+'</strong><span>'+items.length+' סבבים · '+(prev?'<bdi dir="ltr">'+prev.score+' → '+last.score+'</bdi>':last.score)+' נק׳</span></div>'}).join('')+
 '<h3>פעילות אחרונה</h3>'+list.slice(0,6).map(x=>'<div class="line">'+showName(x.who)+' · '+esc(titles[x.game]||x.game)+' · '+x.score+' נק׳<small>'+new Date(x.at).toLocaleDateString('he-IL')+' '+esc(x.detail)+'</small></div>').join(''):'<p>כאן יופיעו תוצאות אחרי הסבב הראשון.</p>')+
 (!p?'<small>סיכום המכשיר כולל משחקים קודמים ואורחים · '+saved.runs+' משימות · '+saved.matches+' משחקי זיכרון · '+saved.cubes+' קוביות</small>':'')+
 shareBox('LumoCrew · '+(p?'צברתי ':'צברנו ')+score+' נקודות והשלמנו '+sessions+' סבבים בשבוע האחרון.')+btn('ניהול שחקנים','profiles','soft'))
}
function parseInvite(hash){
 const m=/^#duel=(\d{1,8})-([012]{2,6})-(\d{1,3})$/.exec(hash);
 return m&&+m[3]<=100?{seed:+m[1],levels:Array.from(m[2],Number),score:+m[3]}:null
}
function joinGame(action,invite=null){
 mode=action;incoming=invite;
 const members=[me(),...data.players.filter(p=>p!==me())];
 team=invite?invite.levels.slice():action==='daily'?[levelOf(me())]:[levelOf(me()),members[1]?levelOf(members[1]):2];
 roster=team.map((_,i)=>members[i]||null);setup()
}
function resultShare(energy,max){
 const pct=Math.round(100*energy/max);
 if(mode==='daily')return shareBox('האתגר היומי של LumoCrew · השגתי '+pct+'% אנרגיה!',location.origin+'/#daily');
 const url=location.origin+'/#duel='+seed+'-'+team.join('')+'-'+pct;
 return (incoming?'<h3>'+ (pct===incoming.score?'תיקו!':pct>incoming.score?'עקפתם את הצוות המזמין!':'הצוות המזמין מוביל')+' · '+pct+'% מול '+incoming.score+'%</h3>':'')+
 shareBox('אתגר משפחות ב־LumoCrew · השגנו '+pct+'% אנרגיה. נסו את אותן חידות בהרכב של '+team.length+' שחקנים!',url)
}
const library=[
 ['א','אותיות וצלילים','מזהים את האות הפותחת','letters','#ffe0d5','שפה'],
 ['אב','איות והרכבת מילים','מסדרים אותיות לפי רמז','spell','#e3dcff','שפה'],
 ['📖','קוראים ומבינים','סיפורים קצרים עם שאלות','story','#d2f4ee','שפה'],
 ['⌨','מרוץ הקלדה','עברית ואנגלית בקצב שלכם','keys','#d8e6ff','שפה'],
 ['♫','אולפן הצלילים','מנגנים וזוכרים מנגינה','band','#ffdfed','מוזיקה ויצירה'],
 ['×','חשבון וחשיבה','ארבע פעולות בשלוש רמות','./learn/?game=math','#d1f2dd','חשיבה'],
 ['Aa','אנגלית','מילים לפי נושאים','./learn/?game=english','#c9edff','שפה'],
 ['⚗','מדע וטבע','מהגוף שלנו ועד החלל','./learn/?game=science','#e6e0ff','חשיבה'],
 ['🎹','פסנתר ושירים','תווים, שירים ונגינה חופשית','./learn/?game=music-home','#ffdfeb','מוזיקה ויצירה'],
 ['🎨','סטודיו לציור','צבעים, מדבקות ויצירה','./learn/?game=art','#ffe8c9','מוזיקה ויצירה'],
 ['⌨','הקלדה עיוורת','שיעורים ומדידת מהירות','./learn/?game=typing-home','#d8e6ff','שפה'],
 ['🌱','מסע הקריאה','בוחרים דמות ועוברים שלבים','./learn/?game=reading-home','#cff1db','שפה'],
 ['א׳','ספר האותיות','מדפדפים בתמונות ומילים','./learn/?game=letters','#fff0ca','שפה'],
 ['◈','מעבדת הקובייה','חמישה שלבים של סיבובים','cube','#cdf5e9','חשיבה'],
 ['🧠','זיכרון דו־לשוני','זוגות בעברית ובאנגלית','memory','#ffdfe8','חשיבה'],
 ['🐍','נחש המספרים','אחד פותר והשני מנווט','snake','#dbf7c2','ביחד'],
 ['🐎','מרוץ החידות','מתחרים בשלושה סבבים','race','#e5e6ff','ביחד'],
 ['🚀','אתגר משפחות','פותרים ומזמינים צוות מתחרה','family','#ffebbb','ביחד'],
 ['☀','אתגר יומי','שלוש חידות חדשות בכל יום','daily','#fff1bd','חשיבה'],
 ['🎓','לפי כיתה','מסלולים לכיתות א׳–ו׳','./learn/','#e2e8ff','שפה']
];
const filters=['הכול','שפה','חשיבה','מוזיקה ויצירה','ביחד'];
function catalog(){
 return '<div class="tabs">'+filters.map((s,i)=>btn(s,'filter:'+i,selectedTab===s?'primary':'soft')).join('')+'</div><div class="grid">'+library.filter(v=>selectedTab===filters[0]||v[5]===selectedTab).map(v=>card(...v)).join('')+'</div>'
}
function home(){
 active=false;incoming=null;selectedTab=filters[0];
 const p=me(),tod=todayLog(p),dailyDone=tod.some(e=>e.game==='daily');
 const route=['letters','spell','story','keys','band'];
 const a=(dateSeed()+levelOf(p))%route.length;
 const plan=[route[a],route[(a+2)%5],'daily'];
 const finished=plan.filter(g=>tod.some(e=>e.game===g)).length;
 const next=plan.find(g=>!tod.some(e=>e.game===g));
 const touched=new Set(allLogs().filter(x=>dateSeed()-dateSeed(new Date(x.at))<7).map(x=>x.game)).size;
 render('<section class="hero">'+document.querySelector('#art').innerHTML+
 '<div class="tag">✦ &nbsp; המסלול היומי שלי &nbsp; · &nbsp; '+finished+' מתוך 3</div><h1>'+(next?'מה נגלה היום?':'המסלול הושלם!')+'</h1><p>'+(next?'מתחילים ב'+titles[next]+' וממשיכים בקצב שלכם.':'מחר יחכה כאן מסלול חדש. אפשר לשחק יחד כבר עכשיו.')+'</p>'+
 btn(next?'קדימה ל'+titles[next]+' &nbsp; ←':'למשימה משפחתית ←',next||'family')+'</section>'+
 '<div style="text-align:center;margin:10px"><button class="quiet" data-act="cloud" style="font-size:15px">☁ <span id="syncBadge">'+(familyCloud.connected()?familyCloud.badge():'חשבון הורה · חיבור מכשיר נוסף')+'</span></button></div><div class="steps">'+plan.map((g,i)=>btn('<i>'+(tod.some(e=>e.game===g)?'✓':i+1)+'</i>'+titles[g],g,tod.some(e=>e.game===g)?'reached':'')).join('')+'</div>'+
 '<div class="top"><h2>מה לומדים ומשחקים?</h2>'+btn('כל התוצאות ←','stats','quiet')+'</div><div id="catalog">'+catalog()+'</div>'+
 '<div class="crewStrip"><div><h2>'+groupName()+' · '+sumPoints()+' נק׳</h2><p>המשימה השבועית שלנו היא לחקור חמישה תחומים. הגענו ל־'+Math.min(5,touched)+' מתוך 5 בשבעת הימים האחרונים.</p></div>'+btn('מתחרים במשפחה אחרת ←','family')+'</div>'+
 '<details><summary>כלים ומשחקים נוספים ↗</summary><div class="grid">'+card('▦','CubeSolve','מצלמה או הזנה ידנית. שכבה ראשונה בחינם, המשך בתשלום','https://qubik.preview.clientscenter.co.il/')+card('✧','המשחקים הוותיקים','הקטלוג של משפחת האפרתי','https://emilion.co.il/_games/')+'</div></details>',false)
}
function setup(){
 const daily=mode==='daily';
 render('<h2>'+(incoming?'משפחה אחרת הזמינה אתכם!':daily?'אתגר היום':mode==='race'?'מרוץ החידות':'משימה משפחתית')+'</h2><p>'+(incoming?'היעד הוא לעבור '+incoming.score+'% באותן שאלות ורמות. התוצאה בקישור מבוססת על אמון.':daily?'בחרו רמה. בכל יום מחכה סבב חדש.':mode==='race'?'כל תשובה נכונה מקדמת את הסוס. כל שחקן משחק שלוש פעמים.':'מוסרים את המכשיר אחרי כל שאלה. בסוף תוכלו להזמין משפחה אחרת לנסות את אותן חידות.')+'</p>'+
 team.map((l,i)=>'<div class="player"><select aria-label="שחקן '+(i+1)+'" data-member="'+i+'">'+
 '<option value="-1">'+faces[i]+' אורח '+(i+1)+'</option>'+data.players.map((p,k)=>'<option value="'+k+'" '+(p===roster[i]?'selected':roster.includes(p)?'disabled':'')+'>'+showName(p)+'</option>').join('')+'</select><select aria-label="רמה לשחקן '+(i+1)+'" data-slot="'+i+'" '+(incoming?'disabled':'')+'>'+levelOptions(l)+'</select></div>').join('')+
 (daily||incoming?'':'<div class="row">'+(team.length<6?btn('＋ הוספת שחקן','add','soft'):'')+(team.length>2?btn('הסרת האחרון','remove','quiet'):'')+'</div>')+
 '<small>לאורחים אין יומן אישי. להוספת כינויים בחרו בניהול שחקנים.</small><div class="row">'+btn('מתחילים במשימה ←','start')+btn('ניהול שחקנים','profiles','quiet')+navBack()+'</div>')
}
