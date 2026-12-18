// Las seis zonas humanas conservan el orden anatómico del maniquí.
// Las probabilidades son de fallo. El séptimo valor solo se usa con escudo.
const rivals={
 centinela:{
  name:'Centinela',gear:'Espada y escudo',time:1500,arms:['Brazo · espada','Brazo · escudo'],
  odds:[95,78,15,35,20,20,20],life:[12,155,36,34,52,52],shape:{},
  hint:'La maza puede quitarle el escudo de un golpe. El torso queda expuesto.'
 },
 verdugo:{
  name:'Verdugo',gear:'Hacha a dos manos',time:1900,arms:['Brazo derecho','Brazo izquierdo'],
  odds:[95,52,18,18,16,16],life:[18,185,40,40,36,36],
  shape:{chest:1.23,arm:1.1,skull:1.04,leg:1.02},
  hint:'Esquiva el hachazo vertical para exponer su cabeza un turno. Si pierde un brazo, suelta el hacha.'
 },
 duelista:{
  name:'Duelista',gear:'Dos dagas',time:1000,arms:['Brazo · daga der.','Brazo · daga izq.'],
  odds:[97,70,28,28,30,30],life:[10,135,30,30,20,20],
  shape:{chest:.86,arm:.95,skull:.94,leg:1.06},
  hint:'Sus piernas son frágiles. Con dos dagas ataca dos veces cada tercer turno.'
 }
}
const humans=Object.keys(rivals)
rivals.arana={
 name:'Hiladora',gear:'Glándula de veneno',time:1250,
 zones:['Apéndice','Abdomen',...Array.from({length:8},(_,i)=>'Pata '+(i<4?'D':'I')+(1+i%4))],
 odds:[99,62,16,19,22,25,16,19,22,25],life:[23,145,...Array(8).fill(18)],
 hint:'Corta patas. Si pierde el equilibrio, apunta al apéndice dorado. Al romperlo expones el abdomen.'
}
const rivalIDs=Object.keys(rivals)
const legCount=hp=>hp.slice(2).filter(Boolean).length
const stumbleChance=hp=>(8-legCount(hp))/8
function exposed(m){return m.hp[0]>0&&(m.openUntil>=m.turn||legCount(m.hp)===0)}

function hasShield(id,hp){return id==='centinela'&&hp[3]>0}
function hasAxe(id,hp){return id==='verdugo'&&hp[2]>0&&hp[3]>0}
function equipmentLabel(id,hp){
 if(helpless(id,hp))return 'Sin capacidad de atacar'
 if(id==='arana')return (hp[0]?'Veneno':'Sin apéndice')+' · '+legCount(hp)+' patas'
 if(!hp[2]&&!hp[3])return 'Sin brazos · Placaje'
 const right=hp[2]>0,left=hp[3]>0
 if(right&&left)return rivals[id].gear
 if(id==='centinela')return right?'Solo espada':left?'Solo escudo':'Sin armas'
 if(id==='verdugo')return 'Sin hacha'
 return right?'Daga derecha':left?'Daga izquierda':'Sin dagas'
}
function missChance(id,hp,odds,i,open=false){
 if(id==='arana'){
  if(i===0&&(open||!legCount(hp)))return Math.min(5,odds[0])
  if(i===1&&!hp[0])return Math.max(0,odds[1]-50)
  return odds[i]
 }
 if(id==='verdugo'&&i===0&&open)return Math.max(0,odds[0]-65-10*Number(!hp[4])-10*Number(!hp[5]))
 if(i===0)return Math.max(0,odds[0]-(id==='duelista'?34:22)*(Number(!hp[4])+Number(!hp[5])))
 if(i!==1)return odds[i]
 const shieldLost=id==='centinela'&&!hp[3]
 const torso=shieldLost?odds[6]:odds[1]
 return Math.max(0,torso-16*Number(!hp[2])-16*Number(!hp[3]&&!shieldLost))
}
function armedPlan(id,hp,turn,roll){
 if(id==='centinela'){
  const clip=turn===1?0:Math.floor(roll*4)
  return [{name:['Estocada','Barrido izquierdo','Barrido derecho','Golpe amplio'][clip],clip,zone:clip,damage:25,block:5}]
 }
 if(id==='verdugo'){
  // Alza el hacha sobre el carril del jugador. Cada tercer golpe barre toda la arena.
  const clip=turn%3===0?3:turn%3===1?0:roll<.5?1:2
  return [{name:['Hachazo vertical','Siega izquierda','Siega derecha','Barrido total'][clip],clip,zone:clip,damage:40,block:14}]
 }
 if(!hp[2]||!hp[3])return [{name:hp[2]?'Punta derecha':'Punta izquierda',clip:hp[2]?0:3,zone:0,damage:14,block:3}]
 const cuts=[{name:'Corte izquierdo',clip:1,zone:1,damage:16,block:3},
             {name:'Corte derecho',clip:2,zone:2,damage:16,block:3}]
 const first=(turn-1)%2
 return turn%3===0?[cuts[first],cuts[1-first]]:[cuts[first]]
}
function threatened(zone,pos){return [[pos],[0,1],[1,2],[0,1,2]][zone]}
function guardCost(strike,turn){
 // El placaje, los puños y el empujón siguen siendo la opción menos peligrosa.
 return strike.block+(strike.weapon==='golpe'?0:Math.min(4,Math.floor((turn-1)/3)))
}
function defenseResult(strike,safe,action,turn=1){
 if(safe)return {kind:'dodge',loss:0}
 if(action==='parry'&&strike.weapon!=='veneno')return {kind:'parry',loss:0}
 if(action==='block')return {kind:'block',loss:guardCost(strike,turn)}
 return {kind:'hurt',loss:strike.damage}
}
// Solo los impactos sin defender aplican una lesión nueva.
const risks={
 espada:[.6,.12],hacha:[.2,.42],daga:[.78,.04],garra:[.35,0],veneno:[0,0],golpe:[0,0]
}
const damageTable=[[13,24,24,10,23,23],[21,18,16,34,18,18],[16,25,18,8,16,16]]
const ourBleed=[.60,.05,.40]
function helpless(id,hp){
 return hp.slice(2).every(v=>!v)&&(id!=='arana'||!hp[0])
}
function attackPlan(id,hp,turn,roll=Math.random()){
 if(helpless(id,hp))return []
 const ram={name:'Placaje',clip:4,zone:0,damage:7,block:1,delay:180,weapon:'golpe'}
 if(id==='arana'){
  const legs=hp.flatMap((v,i)=>i>=2&&v?[i]:[])
  if(hp[0]&&(!legs.length||turn%2))return [{name:'Escupitajo',clip:5,zone:0,damage:11,block:3,weapon:'veneno'}]
  const leg=legs[Math.floor(roll*legs.length)]
  return [{name:'Zarpazo',clip:6,leg,zone:leg<6?1:2,damage:21,block:4,weapon:'garra'}]
 }
 if(!hp[2]&&!hp[3])return [ram]
 if(id==='verdugo'&&!hasAxe(id,hp)||id==='centinela'&&!hp[2]){
  const shield=hasShield(id,hp)
  return [{name:shield?'Golpe de escudo':hp[2]?'Puño derecho':'Puño izquierdo',clip:4,
   zone:shield?2:0,damage:shield?16:12,block:3,weapon:'golpe'}]
 }
 const weapon={centinela:'espada',verdugo:'hacha',duelista:'daga'}[id]
 return armedPlan(id,hp,turn,roll).map(strike=>({...strike,weapon}))
}
function injury(weapon,roll=Math.random()){
 const [blood,loss]=risks[weapon]
 if(weapon==='veneno')return 'poison'
 return roll<loss?'sever':roll<blood+loss?'bleed':'none'
}
function playerDamage(id,m,i,weapon,charged){
 const covered=i===1&&hasShield(id,m.hp)
 const zone=id==='arana'?(i===1?1:i===0?2:4):i===3&&id!=='centinela'?2:i
 const base=m.body[2]?damageTable[weapon][zone]:m.body[3]?12:7
 return Math.floor(base*(charged?2:1)*(covered?.45:1))
}
function bleedAt(wounds,i,turn){
 const prev=wounds[i]
 wounds[i]={from:prev?.from??turn,remaining:3}
}
function tickWounds(wounds,turn,apply){
 for(const [key,w] of Object.entries(wounds)){
  if(w.from>=turn)continue
  if(--w.remaining===0)delete wounds[key]
  apply(+key,4)
 }
}
function tempo(turn){return 1-.10*Math.min(3,Math.floor((turn-1)/3))}
