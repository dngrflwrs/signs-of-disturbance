// Prueba reproducible de bloqueo continuo. Ver límites y supuestos en README.
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const names='rivals,rivalIDs,missChance,playerDamage,hasShield,ourBleed,bleedAt,stumbleChance,attackPlan,guardCost,tickWounds,legCount'
const code=readFileSync(new URL('../rivals.js',import.meta.url),'utf8')
const {rivals,rivalIDs,missChance,playerDamage,hasShield,ourBleed,bleedAt,stumbleChance,attackPlan,guardCost,tickWounds,legCount}=runInNewContext(code+'\n;({'+names+'})')
console.log('Rival · Ruta · Mediana de turnos necesarios · Supervivencia (%)')
const trials=5000
let seed=98798
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32}
function battle(id,plan){
 const def=rivals[id],hp=[...def.life],m={hp,body:[1,1,1,1,1,1]},wounds={}
 let open=false,life=100
 const hit=(i,d)=>{hp[i]=Math.max(0,hp[i]-d);if(!hp[i])delete wounds[i]}
 for(let t=1;t<=120;t++){
  const [i,w]=plan(hp,open)
  const chance=missChance(id,hp,def.odds,i,open)
  open=false
  if(rand()*100>=chance){
   hit(i,playerDamage(id,m,i,w,false))
   if(hp[i]&&!(i===1&&hasShield(id,hp))&&rand()<ourBleed[w])bleedAt(wounds,i,t)
   if(id==='arana'&&i>=2&&!hp[i]&&hp[0]&&rand()<stumbleChance(hp))open=true
  }
  if((!hp[0]&&id!=='arana')||!hp[1])return [t,life]
  for(const strike of attackPlan(id,hp,t,rand()))life-=guardCost(strike,t)
  tickWounds(wounds,t,hit)
  if((!hp[0]&&id!=='arana')||!hp[1])return [t,life]
 }
 return [121,0]
}
for(const id of rivalIDs){
 const strategies={torso:()=>[1,2],brazos:hp=>hp[3]?[3,id==='centinela'?1:0]:hp[2]?[2,0]:[1,2],piernas:hp=>hp[4]?[4,0]:hp[5]?[5,0]:[0,1]}
 if(id==='centinela')strategies.escudo=hp=>hp[3]?[3,1]:[1,2]
 if(id==='arana'){
  delete strategies.brazos;delete strategies.piernas
  strategies.patas=(hp,open)=>!hp[0]?[1,2]:open||!legCount(hp)?[0,0]:[[2,6,3,7,4,8,5,9].find(i=>hp[i]),0]
 }
 for(const [key,plan] of Object.entries(strategies)){
  const results=Array.from({length:trials},()=>battle(id,plan))
  console.log(id,key,results.map(x=>x[0]).sort((a,b)=>a-b)[trials/2],results.filter(x=>x[1]>0).length*100/trials)
 }
}
