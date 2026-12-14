const fs=require('node:fs');
const assert=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]||'crew/index.html','utf8').split('<script>')[1].split('</script>')[0];
const mocks=`
const mainNode={innerHTML:'',focus(){}},events={},localStorage={getItem(){return null},setItem(k,v){JSON.parse(v)}};
const document={querySelector:s=>s==='#snake'?mainNode.innerHTML.includes('id="snake"'):mainNode,addEventListener:(k,f)=>events[k]=f};
const window={scrollTo(){}},location={protocol:'https:'},confirm=()=>true;
function click(act){assert(mainNode.innerHTML.includes('data-act="'+act+'"'),act);events.click({target:{closest:()=>({dataset:{act}})}})}
`;
const tests=`
assert.equal(words.length,56);
assert(mainNode.innerHTML.includes('href="./learn/"'));
for(let d=1;d<=365;d++)for(let r=0;r<3;r++)for(let l=0;l<3;l++)for(let i=0;i<6;i++){
 const q=question(r,l,d,i);
 assert.equal(new Set(q.choices).size,4);
 assert(q.choices.includes(q.answer));
 assert.deepEqual(q,question(r,l,d,i));
}
for(const m of moves)assert(solvedNow(turn(turn(solved,m),CubeCore.inverse(m))));
for(let n=1;n<=5;n++){
 cube(n);
 for(const m of path.slice().reverse())click('move:'+moves.indexOf(CubeCore.inverse(m)));
 assert(solvedNow(state));
}
assert.equal(saved.cubes,5);
home();click('family');for(let i=0;i<4;i++)click('add');
click('start');
for(let i=0;i<18;i++){
 const q=bank[i];assert.equal(q.i,i%6);
 if(i===1)click('hint');
 click('pick:'+q.choices.findIndex(a=>i===0?a!==q.answer:a===q.answer));click('next')
}
assert.equal(points[0],20);assert.equal(points[1],25);assert.equal(saved.runs,1);
click('retry');click('again:'+review[0].choices.indexOf(review[0].answer));assert(!active);
for(let j=0;j<2;j++){home();click('daily');click('start');for(const q of bank){click('pick:'+q.choices.indexOf(q.answer));click('next')}}
assert.equal(saved.days.length,1);
home();click('race');click('start');
for(let i=0;i<6;i++){
 click('gallop:'+raceQ.choices.indexOf(raceQ.answer));click('raceNext')
}
assert.deepEqual(racePoints,[3,3]);assert.equal(saved.races,1);
home();click('memory');
for(let j=0;j<6;j++)cards.forEach((c,i)=>{if(c.id===j)click('flip:'+i)});
assert.equal(saved.matches,1);
home();click('snake');click('walk:1');assert.equal(snake[0],40);
for(let i=0;i<5;i++){food=[{pos:snake[0]+(i===4?9:1),v:target.sum}];click('walk:'+(i===4?3:2))}
assert.equal(saved.snakes,1);
console.log('PASS: 19710 generated questions, family, retry, daily, cube, race, memory, snake');
`;
new Function('assert',mocks+source+tests)(assert);
