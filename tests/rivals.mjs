// Ejecutar con node tests/rivals.mjs desde el repositorio, sin dependencias.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const code=readFileSync(new URL('../rivals.js',import.meta.url),'utf8')
const {rivals,attackPlan,missChance,defenseResult,threatened,hasShield,hasAxe}=runInNewContext(
 code+'\n;({rivals,attackPlan,missChance,defenseResult,threatened,hasShield,hasAxe})')
for(const [id,def] of Object.entries(rivals)){
 for(let mask=0;mask<16;mask++){
  const hp=def.life.map((v,i)=>i>=2&&mask&(1<<(i-2))?0:v)
  const right=!!hp[2],left=!!hp[3],legs=Number(!hp[4])+Number(!hp[5])
  const fall=i=>missChance(id,hp,def.odds,i)
  assert.equal(fall(0),def.odds[0]-22*legs)
  assert.equal(fall(1),def.odds[1]-(right?0:16)-(left?0:id==='centinela'?40:16))
  for(let i=2;i<6;i++)assert.equal(fall(i),def.odds[i])
  assert.equal(hasShield(id,hp),id==='centinela'&&left)
  assert.equal(hasAxe(id,hp),id==='verdugo'&&left&&right)
  for(let turn=1;turn<=6;turn++)for(const roll of [0,.35,.65,.99]){
   const seq=attackPlan(id,hp,turn,roll)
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
