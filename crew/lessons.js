const vocabulary=[
 ['אריה','🦁','מלך החיות'],['בית','🏠','מקום שגרים בו'],['גזר','🥕','ירק כתום וארוך'],['דג','🐟','שוחה עם סנפירים'],['הר','⛰️','יש לו פסגה'],['ורד','🌹','פרח עם קוצים'],['זברה','🦓','לבנה עם פסים שחורים'],['חתול','🐈','מגרגר ומיילל'],['טלפון','☎️','מכשיר לשיחות'],['ירח','🌙','מקיף את כדור הארץ'],['כדור','⚽','בועטים בו לשער'],['לימון','🍋','פרי צהוב וחמוץ'],['מפתח','🔑','פותח מנעול'],['נר','🕯️','מאיר בעזרת להבה'],['ספר','📚','יש בו עמודים לקריאה'],['עץ','🌳','יש לו גזע וענפים'],['פרפר','🦋','התחיל את חייו כזחל'],['צב','🐢','זוחל עם שריון'],['קשת','🌈','צבעים בשמיים אחרי הגשם'],['רכבת','🚆','נוסעת על פסים'],['שמש','☀️','הכוכב שמאיר לנו ביום'],['תפוח','🍎','פרי עגול שיכול להיות אדום או ירוק'],
 ['אופניים','🚲','מדוושים ורוכבים'],['משקפיים','👓','עוזרים לראות'],['מטרייה','☂️','מגינה מהגשם'],['חללית','🚀','טסה מחוץ לכדור הארץ'],['צפרדע','🐸','קופצת ומקרקרת'],['מחשבון','🧮','מכשיר שעוזר בחשבון'],['גיטרה','🎸','פורטים על המיתרים שלה'],['כוכבים','✨','נקודות אור רחוקות בשמי הלילה'],['אבטיח','🍉','ירוק בחוץ ואדום בפנים'],['אוזניות','🎧','מאפשרות להאזין למוזיקה בשקט']
];
const stories=[
 ['רוֹנִי אָפְתָה עוּגָה. דָּן הֵבִיא תּוּתִים. יַחַד קִשְּׁטוּ אֶת הָעוּגָה.','מִי הֵבִיא תּוּתִים?','דָּן','רוֹנִי','שְׁנֵיהֶם','בַּמִּשְׁפָּט הַשֵּׁנִי כָּתוּב מִי הֵבִיא אֶת הַתּוּתִים.'],
 ['הַכֶּלֶב רָץ אֶל הַיָּם. הוּא נִכְנַס לַמַּיִם וְחָזַר רָטֹב.','לְאָן רָץ הַכֶּלֶב?','לַיָּם','לַגַּן','לַבַּיִת','הַמָּקוֹם מוֹפִיעַ בַּמִּשְׁפָּט הָרִאשׁוֹן.'],
 ['תָּמָר שָׂמָה סֵפֶר בַּתִּיק. אַחַר כָּךְ הִיא לָבְשָׁה מְעִיל.','מָה נִכְנַס לַתִּיק?','סֵפֶר','מְעִיל','כַּדּוּר','תָּמָר לָבְשָׁה אֶת הַמְּעִיל.'],
 ['בַּגַּן פָּרַח וֶרֶד. פַּרְפַּר נָח עַל הַוֶּרֶד וְאָז עָף.','מָה עָשָׂה הַפַּרְפַּר לִפְנֵי שֶׁעָף?','נָח','שָׁתָה','רָץ','הַמִּלָּה ״וְאָז״ מַרְאָה מָה קָרָה בַּסּוֹף.'],
 ['על הספסל נותרו רק כמה טיפות. יעל סגרה את המטרייה והכניסה אותה לתיק.','מה כנראה קרה רגע קודם?','הגשם פסק','התחילה סערה','ירד שלג כבד','סגירת המטרייה והטיפות שנשארו על הספסל הן רמזים.'],
 ['הכיתה תכננה טיול ביום שני. בגלל החום דחו אותו ביומיים. למחרת הטיול יכינו אלבום.','מתי יכינו את האלבום?','ביום חמישי','ביום רביעי','ביום שלישי','יומיים אחרי יום שני מגיע יום רביעי. האלבום יוכן למחרת.'],
 ['אורי ביקש מנועה לשמור על השתיל בזמן שנסע. כשחזר, ראה עלה חדש ומזלף ריק.','מה אפשר להסיק בסבירות גבוהה?','נועה השקתה את השתיל','השתיל לא גדל','אורי לקח את המזלף','העלה החדש והמזלף הריק מחזקים יחד את ההשערה.'],
 ['המעלית נעצרה בקומה השלישית. יואב יצא וירד קומה אחת במדרגות. תמר נשארה במעלית ועלתה קומה.','מי נמצא בקומה גבוהה יותר?','תמר','יואב','שניהם באותה קומה','נקודת המוצא משותפת, אך כיווני התנועה הפוכים.'],
 ['שני עציצים זהים קיבלו כמות מים שווה. רק אחד הונח ליד החלון. אחרי שבוע הוא צמח יותר.','איזו מסקנה זהירה מתאימה?','ייתכן שכמות האור השפיעה','כל הצמחים זקוקים לאותה כמות אור','הוכח שמים אינם נחוצים','התצפית מוגבלת לשני עציצים. כדאי לחזור על הניסוי ולבדוק גם טמפרטורה.'],
 ['המוזיאון מציע כניסה חינם בימי שישי למי שהזמין מקום. דנה הגיעה ביום שישי בלי הזמנה.','מה בטוח לפי הכתוב?','לא מובטחת לדנה כניסה חינם','דנה תיכנס בחינם','המוזיאון סגור','ההטבה מותנית בהזמנה. אין מידע על הכניסה הרגילה.'],
 ['ליאור החזיר את הספר לפני שהספרייה נסגרה. נטע הגיעה אחרי ליאור, אך גם היא הספיקה לשאול ספר.','מה סדר האירועים?','ליאור, נטע, סגירה','נטע, סגירה, ליאור','ליאור, סגירה, נטע','נטע הגיעה אחרי ליאור ועדיין יכלה לשאול ספר.'],
 ['חברי המועדון רשאים להיכנס לבריכה בשעות הבוקר. נועם נכנס לבריכה בבוקר.','האם נועם בהכרח חבר במועדון?','אי אפשר לדעת','כן, בוודאות','בוודאות לא','לא נאמר שרק חברי המועדון רשאים להיכנס.']
];
const keyboards=[
 ['אור','בית','ירח','שלום','דג','ענן','כדור','חלון','רוח','כוכב','עץ','נר'],
 ['אור ירח','סירה בים','בוקר טוב','גשם קל','יום חדש','שמי הלילה','פרח קטן','מפתח זהב'],
 ['המסע מתחיל בצעד אחד.','שבעה כוכבים מאירים בשמיים.','מה מסתתר מאחורי הענן?','הצוות שלנו יוצא לחלל!','לומדים היום משהו חדש.','לאן תמריא החללית שלנו?']
];
let drill,tool=0,audioCtx,playToken=0;
const noteNames=['דו','רה','מי','פה','סול','לה','סי','דו׳'];
const toolsNames=['פסנתר חשמלי','חליל','קסילופון','מיתרים'];
function sound(note){
 try{
 const A=window.AudioContext||window.webkitAudioContext;
 if(!A)return;
 audioCtx??=new A();audioCtx.resume();
 const t=audioCtx.currentTime,f=261.626*2**([0,2,4,5,7,9,11,12][note]/12);
 const [type,attack,length,overtone]=[['triangle',.009,.68,2],['sine',.055,.5,2],['sine',.004,.32,3.98],['sawtooth',.08,.82,1.005]][tool];
 for(const k of [1,overtone]){
 const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
 osc.type=type;osc.frequency.value=f*k;
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime((k===1?.135:.034)*(tool===3?.45:1),t+attack);
 gain.gain.exponentialRampToValueAtTime(.0001,t+length);
 osc.connect(gain).connect(audioCtx.destination);osc.start(t);osc.stop(t+length+.02)
 }
 }catch{}
}
function playTune(){
 const token=++playToken;
 drill.item.forEach((note,i)=>setTimeout(()=>{
 if(token!==playToken||!active)return;
 sound(note);const el=document.querySelector('[data-act="note:'+note+'"]');
 if(el){el.classList.add('glow');setTimeout(()=>el.classList.remove('glow'),330)}
 },i*520))
}
function say(text){
 if(!window.speechSynthesis)return;
 window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='he-IL';u.rate=.78;window.speechSynthesis.speak(u)
}
function lesson(kind,lang='he',repeat=null){
 const level=levelOf(me()),r=random(Math.random()*1e9);
 let pool;
 if(kind==='story')pool=stories.slice(level*4,level*4+4);
 if(kind==='keys')pool=lang==='en'?words.map(p=>p[0]).filter(w=>w.length>=level*2+2):keyboards[level];
 if(kind==='letters')pool=vocabulary.slice(0,22);
 if(kind==='spell')pool=vocabulary.filter(([w])=>level===0?w.length<=4:level===1?w.length>=4:w.length>=5);
 if(kind==='band')pool=Array.from({length:4},(_,i)=>Array.from({length:3+level+i},()=>r(4+2*level)));
 const old=historyOf(me()).filter(e=>e.game===kind&&e.level===level&&e.lang===lang).at(-1);
 let set=mix(pool,r).slice(0,kind==='story'?3:4);
 if(kind!=='band'&&old?.misses?.length){
 const prior=pool.filter(q=>old.misses.includes(JSON.stringify(q)));
 set=[...prior,...mix(pool.filter(q=>!prior.includes(q)),r)].slice(0,set.length)
 }
 drill={kind,level,lang,set:repeat||set,step:0,hits:0,misses:[],r,retry:!!repeat,started:Date.now()};active=true;loadItem()
}
function loadItem(){
 const d=drill,q=d.item=d.set[d.step];
 d.answer=null;d.used=[];d.failed=false;d.tried='';d.tip=false;
 if(d.kind==='letters'){d.answer=q[0][0];d.options=mix([d.answer,...mix(vocabulary.slice(0,22).map(v=>v[0][0]).filter(c=>c!==d.answer),d.r).slice(0,2+d.level)],d.r)}
 if(d.kind==='story'){d.answer=q[2];d.options=mix(q.slice(2,5),d.r)}
 if(d.kind==='spell'){d.answer=q[0];d.options=mix([...q[0]],d.r);if(d.options.join('')===q[0])d.options.push(d.options.shift())}
 if(d.kind==='keys')d.answer=q;
 if(d.kind==='band')d.answer=q.join('');
 drawLesson()
}
function mark(ok,tried=''){
 const d=drill;if(d.done)return;
 d.done=true;d.tried=tried;d.failed=!ok;
 if(ok)d.hits++;else d.misses.push(d.item);
 drawLesson()
}
function drawLesson(){
 const d=drill,q=d.item;
 const {kind,step,set,done}=d;
 let body='',info='';
 if(kind==='story'||kind==='letters'){
 const letter=kind==='letters';
 body=(letter?'<div class="illustration">'+q[1]+'</div><h2>'+(d.level===0?'באיזו אות מתחילה המילה '+q[0]+'?':'מה האות הראשונה בשם שבציור?')+'</h2>':'<div class="passage">'+q[0]+'</div><h2>'+q[1]+'</h2>')+
 (window.speechSynthesis?btn('🔊 הקראה','say','soft'):'')+
 (!done?'<div class="answers">'+d.options.map((v,i)=>btn(v,'option:'+i,letter?'bigLetter':'')).join('')+'</div>':'');
 info=letter?'המילה '+q[0]+' מתחילה באות '+d.answer+'.':q[5]
 }else if(kind==='spell'){
 const built=d.used.map(i=>d.options[i]).join('');
 body='<div class="illustration">'+q[1]+'</div><h3>'+q[2]+'</h3><p>בחרו את האותיות לפי הסדר.</p><h2 class="passage">'+(built||'')+'＿'.repeat(q[0].length-built.length)+'</h2>'+
 (!done?'<div class="tiles">'+d.options.map((c,i)=>'<button class="soft" data-act="letter:'+i+'" '+(d.used.includes(i)?'disabled':'')+'>'+c+'</button>').join('')+'</div><div>'+btn('מחיקת אות','erase','quiet')+(window.speechSynthesis?btn('🔊 שמיעת המילה','say','quiet'):'')+(built.length===q[0].length?btn('בדיקה','wordCheck'):'')+'</div>':'');
 info='סדר האותיות מימין לשמאל · '+q[0].split('').join(' · ')
 }else if(kind==='keys'){
 body=(step===0&&!done?btn(d.lang==='he'?'מעבר לאנגלית':'מעבר לעברית','lang','soft'):'')+'<p>הקלידו בדיוק את מה שמופיע בכרטיס, כולל סימני פיסוק.</p><div class="passage" dir="auto">'+esc(q)+'</div>'+
 (done?'':'<form id="typing" dir="auto"><input aria-label="הקלדה" dir="'+(d.lang==='en'?'ltr':'rtl')+'" name="typed" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="80" required><small id="typedHint"></small><button class="primary">בדיקה ↵</button></form>');
 info='הקלדתם '+esc(d.tried)+'. '+(d.failed?'השוו לתבנית בכרטיס.':'כל התווים במקום.')
 }else{
 body='<div class="tabs">'+toolsNames.map((x,i)=>btn(x,'tool:'+i,i===tool?'primary':'soft')).join('')+'</div><p>האזינו וחזרו על '+q.length+' הצלילים לפי הסדר. אפשר גם להשתמש במקשים 1–8.</p>'+
 btn('▶ השמעת מנגינה','listen','soft')+'<div class="notes" dir="ltr">'+noteNames.map((v,i)=>btn(v,'note:'+i,'tone tone'+i)).join('')+'</div><div dir="ltr">'+(d.used.map(n=>noteNames[n]).join(' • ')||'♪')+'</div>'+(!done?btn('התחלה מחדש','emptyTune','quiet'):'');
 info='המנגינה הנכונה <bdi dir="ltr">'+q.map(n=>noteNames[n]).join(' • ')+'</bdi>'
 }
 render('<div class="row"><strong>'+titles[kind]+' · '+levels[d.level]+'</strong><small>'+(step+1)+' מתוך '+set.length+'</small></div><progress max="'+set.length+'" value="'+(step+Number(!!done))+'"></progress><div class="exercise">'+body+'</div>'+
 (done?'<div role="status" class="feedback"><strong>'+(d.failed?'ננסה שוב בהמשך. התשובה היא '+(kind==='band'?'':esc(d.answer)):'יפה מאוד!')+'</strong><div>'+info+'</div></div>'+btn(step+1===set.length?'סיכום':'ממשיכים ←','advance'):'')+
 '<div>'+btn('יציאה','home','quiet')+'</div>');
 if(kind==='keys'&&!done)document.querySelector('#typing input')?.focus()
}
function advance(){
 const d=drill;if(!d.done)return;
 playToken++;if(++d.step<d.set.length){d.done=false;loadItem();return}
 active=false;const score=Math.round(100*d.hits/d.set.length);
 if(!d.retry){
 award(me(),d.kind,score,d.hits+' מתוך '+d.set.length+' · '+levels[d.level]);
 const event=me().log.at(-1);
 event.lang=d.lang;event.misses=d.kind==='band'?[]:d.misses.map(q=>JSON.stringify(q));saveProfiles()
 }
 render('<h2>'+showName(me())+' · '+titles[d.kind]+'</h2><div class="big">'+d.hits+' מתוך '+d.set.length+' תשובות נכונות</div><p>'+(d.retry?'תרגול חוזר ללא ניקוד נוסף.':'נוספו '+score+' נקודות ליומן האישי ולצוות.')+'</p>'+
 (d.misses.length?btn('חזרה על הטעויות','redo'):'')+'<div class="row">'+btn('עוד סבב','fresh','soft')+navBack()+'</div>'+shareBox('LumoCrew · '+titles[d.kind]+' · '+score+'% הצלחה ברמת '+levels[d.level],location.origin+'/#'+d.kind))
}
document.addEventListener('input',e=>{
 if(e.target.name!=='typed')return;
 const v=e.target.value;document.querySelector('#typedHint').textContent=drill.answer.startsWith(v)?v.length+' / '+drill.answer.length:'נסו לתקן מהתו ה־'+(1+[...v].findIndex((c,i)=>c!==drill.answer[i]))
});
document.addEventListener('submit',e=>{if(e.target.id==='typing'){e.preventDefault();const v=new FormData(e.target).get('typed');mark(v===drill.answer,v)}});
function pressNote(n){
 playToken++;sound(n);if(drill.done)return;
 drill.used.push(n);
 if(drill.used.length===drill.item.length)mark(drill.used.join('')===drill.answer);else drawLesson()
}
document.addEventListener('keydown',e=>{if(active&&drill?.kind==='band'&&document.querySelector('.notes')&&/^[1-8]$/.test(e.key)&&!e.repeat)pressNote(+e.key-1)});
