// Las seis zonas siempre conservan el orden anatómico del maniquí.
// Las probabilidades son de fallo. El séptimo valor solo se usa con escudo.
const rivals={
 centinela:{
  name:'Centinela',gear:'Espada y escudo',time:1500,arms:['Brazo · espada','Brazo · escudo'],
  odds:[95,78,15,35,20,20,38],life:[48,75,36,34,32,32],shape:{},
  hint:'La maza puede quitarle el escudo de un golpe. El torso queda expuesto.'
 },
 verdugo:{
  name:'Verdugo',gear:'Hacha a dos manos',time:1900,arms:['Brazo derecho','Brazo izquierdo'],
  odds:[95,52,18,18,16,16],life:[48,90,40,40,36,36],
  shape:{chest:1.23,arm:1.1,skull:1.04,leg:1.02},
  hint:'Sus golpes atraviesan parte de tu bloqueo. Si pierde un brazo, suelta el hacha.'
 },
 duelista:{
  name:'Duelista',gear:'Dos dagas',time:1000,arms:['Brazo · daga der.','Brazo · daga izq.'],
  odds:[97,70,28,28,30,30],life:[48,64,30,30,24,24],
  shape:{chest:.86,arm:.95,skull:.94,leg:1.06},
  hint:'Alterna las dagas. Cada tercer turno ataca dos veces si conserva ambas.'
 }
}
const rivalIDs=Object.keys(rivals)
function hasShield(id,hp){return id==='centinela'&&hp[3]>0}
function hasAxe(id,hp){return id==='verdugo'&&hp[2]>0&&hp[3]>0}
function equipmentLabel(id,hp){
 const right=hp[2]>0,left=hp[3]>0
 if(right&&left)return rivals[id].gear
 if(id==='centinela')return right?'Solo espada':left?'Solo escudo':'Sin armas'
 if(id==='verdugo')return 'Sin hacha'
 return right?'Daga derecha':left?'Daga izquierda':'Sin dagas'
}
function missChance(id,hp,odds,i){
 if(i===0)return Math.max(0,odds[0]-22*(Number(!hp[4])+Number(!hp[5])))
 if(i!==1)return odds[i]
 const shieldLost=id==='centinela'&&!hp[3]
 const torso=shieldLost?odds[6]:odds[1]
 return Math.max(0,torso-16*Number(!hp[2])-16*Number(!hp[3]&&!shieldLost))
}
function attackPlan(id,hp,turn,roll=Math.random()){
 const push={name:'Empujón',clip:4,zone:0,damage:12,block:3,delay:250}
 if(id==='centinela'){
  if(!hp[2])return [{...push,damage:25,block:5}]
  const clip=turn===1?0:Math.floor(roll*4)
  return [{name:['Estocada','Barrido izquierdo','Barrido derecho','Golpe amplio'][clip],clip,zone:clip,damage:25,block:5}]
 }
 if(id==='verdugo'){
  if(!hasAxe(id,hp))return [push]
  // Alza el hacha sobre el carril del jugador. Cada tercer golpe barre toda la arena.
  const clip=turn%3===0?3:turn%3===1?0:roll<.5?1:2
  return [{name:['Hachazo vertical','Siega izquierda','Siega derecha','Barrido total'][clip],clip,zone:clip,damage:40,block:14}]
 }
 if(!hp[2]&&!hp[3])return [push]
 if(!hp[2]||!hp[3])return [{name:hp[2]?'Punta derecha':'Punta izquierda',clip:hp[2]?0:3,zone:0,damage:14,block:3}]
 const cuts=[{name:'Corte izquierdo',clip:1,zone:1,damage:16,block:3},
             {name:'Corte derecho',clip:2,zone:2,damage:16,block:3}]
 const first=(turn-1)%2
 return turn%3===0?[cuts[first],cuts[1-first]]:[cuts[first]]
}
function threatened(zone,pos){return [[pos],[0,1],[1,2],[0,1,2]][zone]}
function defenseResult(strike,safe,action){
 if(safe)return {kind:'dodge',loss:0}
 if(action==='parry')return {kind:'parry',loss:0}
 if(action==='block')return {kind:'block',loss:strike.block}
 return {kind:'hurt',loss:strike.damage}
}
