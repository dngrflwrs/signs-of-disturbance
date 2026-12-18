// Estado de las heridas, las acciones y el registro. Cada intercambio termina
// después de la última defensa, incluso cuando hay dos cortes.
const partsHero=['cabeza','torso','brazo derecho','brazo izquierdo','pierna derecha','pierna izquierda']
const supplies={bandage:'Vendas',antidote:'Antídoto',tonic:'Tónico'}
function logLine(msg,ongoing=false){
 const el=document.createElement('li')
 el.textContent='T'+match.turn+' · '+msg
 $('history').prepend(el)
 $('history').scrollTop=0
 const line=$('line')
 if(ongoing&&line.textContent&&line.getAnimations().some(a=>a.playState==='running'))return
 line.textContent=msg
 line.getAnimations().forEach(a=>a.cancel())
 line.animate([{opacity:1},{opacity:1,offset:.72},{opacity:0}],{duration:3100})
}
function isSpider(){return enemy==='arana'}
function victory(m){return !m.hp[1]||(!isSpider()&&!m.hp[0])||helpless(enemy,m.hp)}
function foeLoss(m,i){
 delete m.wounds[i]
 const who=rivals[enemy].name
 if(helpless(enemy,m.hp))return (isSpider()?'La ':'El ')+who+' ya no puede atacar. El duelo termina.'
 if(isSpider()){
  if(i===0)return 'Cae el apéndice. El abdomen queda expuesto. Aún puede golpear.'
  if(i===1)return 'El abdomen cede.'
  if(!m.hp[0])return 'Pierde otra pata. Aún puede golpear.'
  if(Math.random()<stumbleChance(m.hp)){
   m.openUntil=m.turn+1
   return legCount(m.hp)?'La Hiladora pierde el equilibrio. Su apéndice queda expuesto.':'Ya no tiene patas. El apéndice queda expuesto y aún escupe.'
  }
  return 'La Hiladora pierde una pata y recupera el equilibrio.'
 }
 if(i<2)return 'El '+who+' cae.'
 if(i>=4)return 'El '+who+' pierde una pierna. Su cabeza queda más expuesta.'
 if(!m.hp[2]&&!m.hp[3])return 'Sin brazos, el '+who+' intenta derribarte con placajes.'
 if(enemy==='verdugo')return 'El Verdugo no puede sostener su hacha. Ataca con el puño libre.'
 if(enemy==='duelista')return 'El Duelista pierde una daga. Ya no puede encadenar cortes.'
 return i===3?'El Centinela pierde el escudo. Su torso queda descubierto.':'El Centinela suelta la espada. Golpea con el escudo.'
}
function harmEnemy(m,i,damage){
 if(!m.hp[i])return
 m.hp[i]=Math.max(0,m.hp[i]-damage)
 if(!m.hp[i])logLine(foeLoss(m,i))
}
function hurtPlayer(m,strike){
 const effect=injury(strike.weapon)
 if(effect==='poison'){
  m.poison={from:m.poison?.from??m.turn,remaining:3}
  logLine('El veneno te alcanza. Puedes usar el antídoto.');return
 }
 if(effect==='none')return
 const candidates=[2,3,4,5].filter(i=>m.body[i])
 if(!candidates.length||Math.random()<.25&&effect==='bleed')candidates.splice(0,candidates.length,1)
 const part=candidates[Math.floor(Math.random()*candidates.length)]
 if(effect==='sever'&&part!==1){
  m.body[part]=0;delete m.myWounds[part]
  if(part===2)m.power=0
  const cost=part===2?'Solo puedes golpear sin arma.':part===3?'Pierdes el escudo.':canWalk(m)?'Te desplazas más lento.':'Ya no puedes esquivar.'
  logLine('Pierdes '+(part>=4?'la ':'el ')+partsHero[part]+'. '+cost)
 }else{
  bleedAt(m.myWounds,part,m.turn)
  logLine('🩸 Sangras por '+(part>=4?'la ':'el ')+partsHero[part]+'.')
 }
}
function finishWounds(m){
 tickWounds(m.wounds,m.turn,(i,n)=>{
  logLine('🩸 '+targets[i]+' del rival · '+(m.wounds[i]?'sigue sangrando.':'deja de sangrar.'),true)
  harmEnemy(m,i,n)
 })
 tickWounds(m.myWounds,m.turn,(i,n)=>{
  m.life=Math.max(0,m.life-n);logLine('🩸 Tu '+partsHero[i]+(m.myWounds[i]?' sigue sangrando.':' deja de sangrar.'),true)
 })
 if(m.poison&&m.poison.from<m.turn){
  m.life=Math.max(0,m.life-6)
  if(!--m.poison.remaining)m.poison=null
  logLine(m.poison?'El veneno sigue haciendo efecto.':'El efecto del veneno termina.',true)
 }
}
function canWalk(m){return !!(m.body[4]||m.body[5])}
function stepTime(m){return m.body[4]&&m.body[5]?160:300}
function canParry(m){return !!m.body[2]&&m.sequence?.[m.index]?.weapon!=='veneno'}
function heroStatus(m){
 const wounds=Object.keys(m.myWounds).map(i=>'🩸 '+partsHero[i])
 for(let i=2;i<6;i++)if(!m.body[i])wounds.push('Sin '+partsHero[i])
 if(m.poison)wounds.push('☠ Veneno')
 return wounds
}
function statsPanel(m){
 const weapon=$('weapon').selectedIndex
 $('stats').innerHTML='<table><tr><th>Zona</th><th>Vida inicial</th><th>Daño</th></tr>'+
 targets.map((name,i)=>'<tr><td>'+name+'</td><td>'+hp0[i]+'</td><td>'+playerDamage(enemy,m,i,weapon,false)+'</td></tr>').join('')+
 '</table><p>Tu vida inicial es 100. Sangrado −4 y veneno −6 por turno durante tres turnos. El daño indicado excluye la carga.</p>'+
  '<table><tr><th>Impacto rival</th><th>Sangrado</th><th>Amputación</th></tr>'+
  Object.entries(risks).filter(([k])=>!['veneno','golpe'].includes(k)).map(([k,[blood,cut]])=>
   '<tr><td>'+k+'</td><td>'+Math.round(100*blood)+' %</td><td>'+Math.round(100*cut)+' %</td></tr>').join('')+
  '</table><p>Solo hay riesgo de lesión nueva al recibir un golpe sin defensa. Un escupitajo directo siempre envenena.</p>'
}
function showPage(id){
 if(match.phase!==choose&&match.phase!==over)return
 match.page=id
 drawMenu(match)
}
function drawMenu(m){
 const free=m.phase===choose&&!m.paused
 for(const b of $('actions').children){
  b.setAttribute('aria-pressed',String(b.dataset.act===m.page))
  b.disabled=!free&&!(m.phase===over&&['attack','bag','look'].includes(b.dataset.act))
 }
 $('attackPage').hidden=m.page!=='attack'
 const p=$('actionPage')
 p.replaceChildren()
 statsPanel(m)
 if(m.page==='attack')return
 const text=(s,tag='p')=>{const el=document.createElement(tag);el.textContent=s;p.append(el)}
 function option(label,run,disabled=false){
  const b=button(p,label,run);b.disabled=disabled||!free
 }
 const who=rivals[enemy].name
 if(m.page==='bag'){
  text('Inventario','h3')
  text(m.body[2]?$('weapon').selectedOptions[0].textContent:'Sin arma')
  text(m.body[3]?'Escudo equipado':'Sin escudo')
  for(const key of Object.keys(supplies))text(supplies[key]+' × '+m.items[key])
  text(heroStatus(m).join(' · ')||'Sin efectos activos')
  option('Usar un objeto',()=>showPage('use'))
 }
 if(m.page==='use'){
  text('Objeto','h3')
  text('Usar un objeto consume tu turno. El rival responderá.')
  for(const [k,hint,allowed] of [['bandage','Detener sangrados',Object.keys(m.myWounds).length],['antidote','Curar veneno',m.poison],['tonic','Recuperar salud',m.life<100]]){
   option(supplies[k]+' × '+m.items[k]+' · '+hint,()=>useItem(k),!allowed||!m.items[k])
  }
 }
 if(m.page==='look'){
  text('Examinar','h3')
  text(who+' · '+equipmentLabel(enemy,m.hp))
  text(rivals[enemy].hint)
  if(isSpider())text(!m.hp[0]?'El abdomen queda expuesto.':exposed(m)?'El apéndice está expuesto.':'Al perder la siguiente pata, la probabilidad de caer será de '+Math.round((9-legCount(m.hp))*12.5)+' %.')
  else text('Las piernas exponen la cabeza y los brazos exponen el torso.')
  for(const i of Object.keys(m.wounds))text('🩸 '+targets[i]+' · '+m.wounds[i].remaining+' turnos')
  if(free)text('Si conserva su equipo, prepara '+m.plan.map(a=>a.name.toLowerCase()).join(' y ')+'.')
  text('Examinar e inventario no consumen turno.')
 }
 if(m.page==='talk'){
  text('Hablar','h3')
  text(isSpider()?'La Hiladora se orienta hacia el sonido de tu voz.':({centinela:'«No puedes cruzar. Son órdenes.»',verdugo:'«Tengo un encargo que cumplir.»',duelista:'«Me basta con que reconozcas la derrota.»'})[enemy])
  text(isSpider()?'Tras cortar dos patas, puedes gritar para que exponga el apéndice durante el siguiente turno. Ella atacará primero.':'Intentarlo consume tu turno. Si el rival acepta, ambos sobreviven.')
  if(!isSpider())text(({centinela:'Cederá si pierde el escudo y recibe una herida en el torso.',verdugo:'Solo negocia desarmado y con el torso a mitad de resistencia o menos.',duelista:'Una sola daga perdida podría convencerlo.'})[enemy])
  option(m.spoken?'Ya lo intentaste':isSpider()?'Distraer con un grito':'Proponer una tregua',talk,m.spoken||(isSpider()&&(!m.hp[0]||legCount(m.hp)>6)))
 }
}
function passTurn(msg){
 const m=match
 sounds.unlock();m.page='attack';m.target=-1;m.miss=false;m.impact=null;m.playerImpact=null;m.until=0
 logLine(msg);report('')
 if(window.innerWidth<=850)stage.scrollIntoView({block:'start'})
 startReply(m,performance.now())
}
function useItem(key){
 const m=match
 if(m.phase!==choose||!m.items[key])return
 if(key==='bandage')m.myWounds={}
 if(key==='antidote')m.poison=null
 if(key==='tonic')m.life=Math.min(100,m.life+28)
 m.items[key]--;passTurn({bandage:'Te vendas y detienes el sangrado.',antidote:'El antídoto neutraliza el veneno.',tonic:'El tónico te devuelve parte de la fuerza.'}[key])
}
function talk(){
 const m=match
 if(m.spoken||m.phase!==choose||isSpider()&&(!m.hp[0]||legCount(m.hp)>6))return
 m.spoken=true
 if(isSpider()){
  m.openUntil=m.turn+1;passTurn('La Hiladora alza el apéndice al oírte. Queda expuesto.');return
 }
 const agree=enemy==='centinela'?!m.hp[3]&&m.hp[1]<hp0[1]:enemy==='verdugo'?!hasAxe(enemy,m.hp)&&m.hp[1]<=hp0[1]/2:!m.hp[2]||!m.hp[3]
 if(!agree){passTurn('El '+rivals[enemy].name+' rechaza la tregua.');return}
 m.phase=over;m.truce=true;m.page='attack';m.until=0;m.finish=performance.now()
 logLine('El '+rivals[enemy].name+' acepta retirarse.');report('');hud('Tregua · R para repetir')
}
for(const b of document.getElementById('actions').children)b.onclick=()=>showPage(b.dataset.act)
