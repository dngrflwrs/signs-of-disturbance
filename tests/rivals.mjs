// Ejecutar con node tests/rivals.mjs desde el repositorio, sin dependencias.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const code=readFileSync(new URL('../rivals.js',import.meta.url),'utf8')
const {rivals,attackPlan,missChance,defenseResult,threatened,hasShield,hasAxe,injury,stumbleChance,exposed,playerDamage,bleedAt,tickWounds,tempo}=runInNewContext(
 code+'\n;({rivals,attackPlan,missChance,defenseResult,threatened,hasShield,hasAxe,injury,stumbleChance,exposed,playerDamage,bleedAt,tickWounds,tempo})')
for(const [id,def] of Object.entries(rivals)){
 if(id==="arana")continue
 for(let mask=0;mask<16;mask++){
  const hp=def.life.map((v,i)=>i>=2&&mask&(1<<(i-2))?0:v)
  const right=!!hp[2],left=!!hp[3],legs=Number(!hp[4])+Number(!hp[5])
  const fall=i=>missChance(id,hp,def.odds,i)
  assert.equal(fall(0),def.odds[0]-(id==="duelista"?34:22)*legs)
  assert.equal(fall(1),def.odds[1]-(right?0:16)-(left?0:id==='centinela'?58:16))
  for(let i=2;i<6;i++)assert.equal(fall(i),def.odds[i])
  assert.equal(hasShield(id,hp),id==='centinela'&&left)
  assert.equal(hasAxe(id,hp),id==='verdugo'&&left&&right)
  for(let turn=1;turn<=6;turn++)for(const roll of [0,.35,.65,.99]){
   const seq=attackPlan(id,hp,turn,roll)
   if(mask===15){assert.equal(seq.length,0);continue}
   assert.equal(seq.length,id==='duelista'&&right&&left&&turn%3===0?2:1)
   if(seq.length===2)assert.notEqual(seq[0].zone,seq[1].zone)
   const unarmed=id==='verdugo'?!(right&&left):id==='centinela'?!right:!(right||left)
   for(const strike of seq){
    assert.equal(strike.clip===4,unarmed)
    if(id==='duelista'&&right!==left)assert.equal(strike.clip,right?0:3)
    for(const pos of [0,1,2]){
     const lanes=threatened(strike.zone,pos)
     assert.ok(lanes.length&&lanes.every(n=>n>=0&&n<=2))
     if(strike.zone===0)assert.equal(lanes[0],pos)
    }
    assert.equal(defenseResult(strike,true,'parry').kind,'dodge')
    assert.equal(defenseResult(strike,false,'parry').loss,0)
    assert.equal(defenseResult(strike,false,'early').loss,strike.damage)
    assert.ok(defenseResult(strike,false,'block').loss<strike.damage)
   }
  }
 }
}
console.log('OK · 3 rivales × 16 estados anatómicos × 6 turnos × 4 tiradas')
const spider=rivals.arana
for(let mask=0;mask<512;mask++){
 const hp=spider.life.map((v,i)=>i===1?v:mask&(1<<(i===0?8:i-2))?0:v)
 const legs=hp.slice(2).filter(Boolean).length
 const miss=i=>missChance('arana',hp,spider.odds,i)
 assert.equal(stumbleChance(hp),(8-legs)/8)
 assert.equal(miss(0),legs?99:5)
 assert.equal(miss(1),hp[0]?62:12)
 assert.equal(exposed({hp,openUntil:2,turn:2}),!!hp[0])
 assert.equal(exposed({hp,openUntil:2,turn:3}),!!hp[0]&&!legs)
 for(const t of [1,2])for(const r of [0,.45,.9999]){
  const [a]=attackPlan('arana',hp,t,r)
  if(!hp[0]&&!legs){assert.equal(a,undefined);continue}
  assert.equal(a.weapon,hp[0]&&(!legs||t===1)?'veneno':legs?'garra':'golpe')
  if(a.weapon==='garra')assert.ok(hp[a.leg])
  if(a.weapon==='veneno')assert.equal(defenseResult(a,false,'parry').kind,'hurt')
 }
}
const sword=attackPlan('centinela',rivals.centinela.life,1)[0]
assert.equal(defenseResult(sword,false,'block',15).loss,9)
assert.equal(defenseResult(sword,false,'parry',15).loss,0)
const verdugo=rivals.verdugo
assert.equal(missChance('verdugo',verdugo.life,verdugo.odds,0,true),30)
for(const id of ['centinela','duelista','verdugo']){
 const hp=rivals[id].life.slice()
 hp[3]=hp[2]=0
 const [a]=attackPlan(id,hp,3)
 assert.equal(defenseResult(a,false,'block',14).loss,1)
 assert.equal(a.name,'Placaje')
 assert.equal(a.damage,7)
}
for(const [weapon,sever,bleed] of [['espada',12,60],['hacha',42,20],['daga',4,78],['garra',0,35]]){
 const results=Array.from({length:100},(_,i)=>injury(weapon,(i+.5)/100))
 assert.equal(results.filter(x=>x==='sever').length,sever)
 assert.equal(results.filter(x=>x==='bleed').length,bleed)
}
const m={hp:rivals.centinela.life.slice(),body:[1,1,1,1,1,1]}
assert.equal(playerDamage('centinela',m,1,0,false),10)
m.hp[3]=0
assert.equal(playerDamage('centinela',m,1,0,true),48)
m.body[2]=0
assert.equal(playerDamage('centinela',m,1,0,false),12)
const wounds={},applied=[]
bleedAt(wounds,2,1)
for(let t=1;t<=5;t++)tickWounds(wounds,t,(i,n)=>applied.push([t,i,n]))
assert.deepEqual(applied,[[2,2,4],[3,2,4],[4,2,4]])
assert.equal(Object.keys(wounds).length,0)
assert.deepEqual([1,3,4,7,10,20].map(tempo),[1,1,.9,.8,.7,.7])
console.log('OK · 512 estados de la Hiladora, desarme, daño, efectos, ritmo y aperturas')
const rig=readFileSync(new URL('../rig.js',import.meta.url),'utf8')
const {guardPose,attackMotion}=runInNewContext(rig+'\n;({guardPose,attackMotion})',{T:{}})
for(const id of ['centinela','verdugo','duelista']){
 const start=guardPose(id)
 for(let clip=0;clip<5;clip++){
  const poses=Array.from({length:101},(_,i)=>JSON.stringify(attackMotion(id,start,clip,i/100)))
  assert.equal(new Set(poses).size,2,id+' · '+clip)
  assert.notEqual(poses[52],poses[77])
 }
}
console.log('OK · 15 secuencias de dos poses')
