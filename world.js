// Una partida de exploración. El laboratorio de duelos nunca escribe en ella.
function createWorld(){
 const map=buildTerrain(),view=$('atlas'),ctx=view.getContext('2d'),area=$('terrain')
 const key='sod.expedition.07',weapons=['Espada','Maza','Estoque']
 const caches=[
  {x:723,y:648,items:{bandage:2,tonic:1}},
  {x:328,y:561,weapon:1,items:{tonic:1}},
  {x:711,y:307,items:{bandage:2,antidote:1}},
  {x:1060,y:435,weapon:2,items:{bandage:1}},
  {x:517,y:889,items:{tonic:2}}
 ].map((o,id)=>({...o,id,w:34,h:27}))
 const foes=[
  {x:676,y:255,id:'verdugo'},{x:364,y:392,id:'centinela'},{x:1073,y:548,id:'duelista'}
 ].map(o=>({...o,w:108,h:36}))
 const entries=[...caches,...foes]
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
 const box=o=>[o.x-o.w/2,o.y-o.h/2,o.w,o.h]
 function initial(){
  return {x:656,y:628,angle:-Math.PI/2,life:100,body:[1,1,1,1,1,1],myWounds:{},poison:null,
   items:{bandage:0,antidote:0,tonic:0},weapon:0,weapons:[0],opened:[],done:[],
   log:['Llegaste al Paso de la Sal.']}
 }
 let p=initial(),active=false,encounter=null,lab,saveOK=true,book='',zoom=1,path=[],goal=null,step=0,keys=new Set(),previous=0
 let cameraX=0,cameraY=0,scale=1,ww,hh,dirty=true,pending=false,toastTimer,lastSave=0
 try{
  const data=JSON.parse(localStorage.getItem(key))
  if(data&&data.items&&Array.isArray(data.log)&&data.body?.length===6&&Number.isFinite(data.x)&&Number.isFinite(data.y)&&!map.blocked(data.x,data.y))p=data
 }catch{saveOK=false}
 function save(){
  try{localStorage.setItem(key,JSON.stringify(p));saveOK=true}catch{saveOK=false}
  $('saveState').textContent=saveOK?'Guardado local':'Sin guardado local'
  lastSave=performance.now();pending=false
 }
 function event(msg){p.log.unshift(msg);dirty=true}
 function toast(msg){
  const el=$('notice');el.textContent=msg;el.classList.add('visible')
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2400)
 }
 function listLog(target,limit){
  target.replaceChildren()
  p.log.slice(0,limit).forEach((line,i)=>{
   const li=document.createElement('li'),n=document.createElement('span')
   n.textContent=String(p.log.length-i).padStart(2,'0')
   li.append(n,document.createTextNode(line));target.append(li)
  })
 }
 const weaponName=()=>p.body[2]?weapons[p.weapon]:'Sin arma'
 function update(){
  $('wellbeing').textContent=p.life<=25?'Malherido':p.life<=55?'Herido':p.life<100?'Lastimado':'Ileso'
  $('counters').textContent=p.opened.length+' / '+caches.length+' cofres　 ·　 '+p.done.length+' / '+foes.length+' encuentros'
  $('loadout').textContent=weaponName()+'　·　'+(p.body[3]?'Escudo':'Sin escudo')
  $('injuries').textContent=heroStatus(p).join(' · ')
  listLog($('recent'),5)
  dirty=true;save()
 }
 function cancelWalk(){keys.clear();path=[];goal=null;dirty=true;if(pending)save()}
 const dlg=$('folio')
 function open(id){
  cancelWalk()
  const pages=$('pages');pages.replaceChildren()
  const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;pages.append(el);return el}
  book=id;$('folioTitle').textContent={bag:'Inventario',log:'Registro de viaje',new:'Reiniciar exploración'}[id]
  if(id==='log')listLog(text('ol',''),p.log.length)
  if(id==='new'){
   text('p','Se borrarán los objetos, los encuentros y el registro de esta partida. Tus ajustes del laboratorio se conservan.')
   button(pages,'Empezar de nuevo',()=>{p=initial();zoom=1;update();dlg.close()}).className='solid'
   button(pages,'Cancelar',()=>dlg.close())
  }
  if(id==='bag'){
   const row=(label,hint,action,run,disabled)=>{
    const r=text('div','');r.className='bagRow'
    const col=document.createElement('div'),help=document.createElement('p')
    col.textContent=label;help.textContent=hint;col.append(help);r.append(col)
    button(r,action,run).disabled=disabled
   }
   text('small','Equipo')
   for(const n of p.weapons){
    const held=n===p.weapon&&p.body[2]
    row(weapons[n],['Corte y sangrado','Impacto contra escudos','Perforación del torso'][n],held?'Equipada':'Equipar',()=>{
     p.weapon=n;event('Equipaste '+weapons[n].toLowerCase()+'.');update();open('bag')
    },held||!p.body[2])
   }
   if(p.body[3])row('Escudo','Brazo izquierdo','Equipado',null,true)
   text('small','Consumibles')
   const useful={bandage:Object.keys(p.myWounds).length,tonic:p.life<100,antidote:p.poison}
   for(const [k,name] of Object.entries(supplies)){
    row(name+' × '+p.items[k],{bandage:'Detiene los sangrados.',tonic:'Recupera salud.',antidote:'Elimina el veneno.'}[k],'Usar',()=>{
     if(!p.items[k]||!useful[k])return
     if(k==='bandage')p.myWounds={}
     if(k==='tonic')p.life=Math.min(100,p.life+28)
     if(k==='antidote')p.poison=null
     p.items[k]--;event('Usaste '+name.toLowerCase()+'.');update();open('bag')
    },!useful[k]||!p.items[k])
   }
   text('p',$('wellbeing').textContent+' · '+(heroStatus(p).join(' · ')||'Sin efectos activos'))
  }
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 $('pack').onclick=()=>open('bag')
 $('allEvents').onclick=()=>open('log')
 $('newGame').onclick=()=>open('new')
 $('closeBook').onclick=()=>dlg.close()
 dlg.onclose=()=>{book=''}
 const isFoe=o=>typeof o.id==='string'
 const resolved=o=>isFoe(o)?p.done.includes(o.id):p.opened.includes(o.id)
 function close(a,o){
  const dx=Math.max(0,Math.abs(a.x-o.x)-o.w/2),dy=Math.max(0,Math.abs(a.y-o.y)-o.h/2)
  if(Math.hypot(dx,dy)>58)return false
  // Una pared o un tronco impiden interactuar incluso a corta distancia.
  for(let i=1;i<=10;i++){
   if(map.blocked(a.x+(o.x-a.x)*i/10,a.y+(o.y-a.y)*i/10))return false
  }
  return true
 }
 function near(){
  return entries.filter(o=>!resolved(o)&&close(p,o)).sort((a,b)=>distance(a,p)-distance(b,p))[0]
 }
 function interact(o=near()){
  if(!active||!o||dlg.open||resolved(o)||!close(p,o))return
  cancelWalk()
  if(isFoe(o)){sounds.unlock();start(o.id);return}
  const gain=[]
  for(const [k,n] of Object.entries(o.items)){p.items[k]+=n;gain.push(supplies[k]+' × '+n)}
  if(o.weapon!==undefined){p.weapons.push(o.weapon);gain.push(weapons[o.weapon])}
  p.opened.push(o.id);event('Cofre '+(o.id+1)+' · '+gain.join(', '));toast('+ '+gain.join('　·　'))
  sounds.unlock();sounds.play('rustle');update()
 }
 $('interact').onclick=()=>interact()
 function solid(x,y){
  return map.blocked(x,y)||entries.some(o=>!resolved(o)&&map.inside(x,y,box(o),10))
 }
 // Clic para caminar. Se recorre una malla transitable hasta el objeto o el punto más cercano.
 function route(x,y){
  const target=entries.find(o=>!resolved(o)&&map.inside(x,y,box(o),7))
  cancelWalk()
  if(target&&close(p,target)){interact(target);return}
  const q=[{x:p.x,y:p.y}],seen=new Set(),d=12
  let best=q[0],min=Infinity
  for(let i=0;i<q.length;i++){
   const a=q[i],dist=distance(a,target||{x,y})
   if(dist<min){best=a;min=dist}
   if(target?close(a,target):dist<=9){best=a;break}
   for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
    const u=a.x+dx*d,v=a.y+dy*d,key=Math.round(v)*2000+Math.round(u)
    if(seen.has(key)||solid(u,v)||dx&&dy&&(solid(u,a.y)||solid(a.x,v)))continue
    seen.add(key);q.push({x:u,y:v,prev:a})
   }
  }
  for(let a=best;a.prev;a=a.prev)path.push(a)
  goal=target
 }
 view.onclick=e=>{
  const b=view.getBoundingClientRect()
  route(cameraX+(e.clientX-b.left)/scale,cameraY+(e.clientY-b.top)/scale)
 }
 function move(dt){
  if(dlg.open)return
  const down=(a,b)=>Number(keys.has(a)||keys.has(b))
  let dx=down('d','arrowright')-down('a','arrowleft'),dy=down('s','arrowdown')-down('w','arrowup')
  const dest=path.at(-1),amount=dt*202*[.46,.72,1][p.body[4]+p.body[5]]
  if(dest){dx=dest.x-p.x;dy=dest.y-p.y}
  const length=Math.hypot(dx,dy)
  if(!length){if(pending)save();return}
  const dist=dest?Math.min(length,amount):amount
  const u=p.x+dx/length*dist,v=p.y+dy/length*dist
  p.angle=Math.atan2(dy,dx);dirty=true
  if(!solid(u,p.y))p.x=u
  if(!solid(p.x,v))p.y=v
  step+=dist;pending=true
  if(dest){
   if(distance(p,dest)<.2)path.pop()
   else if(distance(p,dest)>=length&&amount)cancelWalk()
   if(!path.length&&goal)interact(goal)
  }
  if(performance.now()-lastSave>650)save()
 }
 function resizeField(){
  if(!active)return
  const ratio=Math.min(2,devicePixelRatio||1)
  ww=area.clientWidth;hh=area.clientHeight
  view.width=ww*ratio;view.height=hh*ratio
  dirty=true
 }
 new ResizeObserver(resizeField).observe(area)
 function zoomTo(n){zoom=clamp(n,.70,2);dirty=true}
 $('plus').onclick=()=>zoomTo(zoom*1.2)
 $('minus').onclick=()=>zoomTo(zoom/1.2)
 $('centre').onclick=()=>zoomTo(1)
 view.onwheel=e=>{e.preventDefault();zoomTo(zoom*(e.deltaY>0?.9:1.1))}
 function paint(){
  if(!ww||!hh)return
  dirty=false
  scale=Math.max(ww/map.width,hh/map.height,Math.max(.78,Math.min(ww/1010,hh/735))*zoom)
  cameraX=clamp(p.x-ww/scale*.5,0,map.width-ww/scale)
  cameraY=clamp(p.y-hh/scale*.61,0,map.height-hh/scale)
  const ratio=view.width/ww
  ctx.setTransform(scale*ratio,0,0,scale*ratio,-cameraX*scale*ratio,-cameraY*scale*ratio)
  ctx.drawImage(map.sheet,0,0,map.width,map.height)
  const circle=(x,y,r,fill,stroke,lw=1)=>{
   ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2)
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.lineWidth=lw;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  if(path.length){
   ctx.beginPath();ctx.moveTo(p.x,p.y)
   for(let i=path.length-1;i>=0;i--)ctx.lineTo(path[i].x,path[i].y)
   ctx.setLineDash([3,5]);ctx.strokeStyle='#2c554f';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])
   circle(path[0].x,path[0].y,6,'#fffbe7','#2c554f',2)
  }
  const obj=near()
  for(const o of entries){
   const [x,y,w,h]=box(o),done=resolved(o)
   if(done&&isFoe(o))continue
   ctx.save();ctx.translate(x,y)
   const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
   if(obj===o){ctx.strokeStyle='#544632';ctx.lineWidth=1.4;ctx.setLineDash([5,3]);ctx.strokeRect(-7,-7,w+14,h+14);ctx.setLineDash([])}
   rect(4,5,w,h,'#49382238')
   if(isFoe(o)){
    rect(0,0,w,h,'#883e2c');rect(2,2,w-4,h-4,'#f1d8c4')
    for(const a of [0,w-5])for(const b of [0,h-5])rect(a,b,5,5,'#883e2c')
    ctx.textAlign='center';ctx.fillStyle='#722f22';ctx.font='600 15px system-ui'
    ctx.fillText(rivals[o.id].name,w/2,h/2+5)
   }else{
    rect(0,0,w,h,done?'#7b796b':'#694e29');rect(2,2,w-4,h-4,done?'#b8b297':'#e3ad52')
    rect(2,2,w-4,5,done?'#d5d0b4':'#ffda85');rect(0,10,w,2,'#775832')
    if(done)rect(4,11,w-8,12,'#666455')
    else{
     for(const a of [6,25])rect(a,2,3,h-4,'#916128')
     rect(13,8,8,9,'#5a4227');rect(15,10,4,4,'#ffe6a4')
    }
   }
   ctx.restore()
  }
  ctx.save();ctx.translate(p.x,p.y)
  circle(3,5,18,'#38392d45')
  circle(0,0,24,null,'#fff9e8',3);circle(0,0,26,null,'#195c5b',1.5)
  ctx.rotate(p.angle+Math.PI/2)
  ctx.beginPath();ctx.moveTo(-7,-29);ctx.lineTo(0,-41);ctx.lineTo(7,-29);ctx.closePath();ctx.fillStyle='#214e4c';ctx.fill()
  const stride=Math.floor(step/24)%2?4:-4
  for(const sign of [-1,1])circle(7*sign,10+stride*sign,5,'#354b4c')
  circle(0,0,14,'#397e7b','#183d3f',1.8)
  for(const sign of [-1,1])circle(sign*14,-sign*stride,5,'#5d9c94','#183d3f',1.5)
  circle(0,-4,9,'#c0ded0','#183d3f',1.8)
  ctx.restore()
  $('interact').hidden=!obj
  if(obj)$('interact').lastElementChild.textContent=isFoe(obj)?'Enfrentar al '+rivals[obj.id].name:'Abrir cofre'
 }
 function tick(now){
  if(!active)return
  move(Math.min(.04,(now-previous)/1000));previous=now
  if(active&&dirty)paint()
 }
 function keydown(e){
  const k=e.key.toLowerCase()
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(dlg.open){if(k==='i'&&!e.repeat)dlg.close();return}
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   e.preventDefault();keys.add(k);path=[];goal=null
   if(!e.repeat)move(.025)
  }else if(!e.repeat){
   if(k==='i')open('bag')
   if(k==='e')interact()
  }
 }
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('blur',cancelWalk)
 window.addEventListener('pagehide',cancelWalk)
 function display(on){
  active=on;cancelWalk();if(dlg.open)dlg.close()
  document.body.classList.toggle('roaming',on)
  $('explore').classList.toggle('on',on)
  if(on){previous=performance.now();update();resizeField();paint()}
 }
 function start(id){
  lab={id:enemy,weapon:$('weapon').selectedIndex}
  encounter=id;display(false);document.body.classList.add('expedition')
  battle=false;match=null
  selectRival(id,false)
  for(const opt of $('weapon').options)opt.disabled=!p.weapons.includes(opt.index)
  $('weapon').selectedIndex=p.weapon
  mode(true)
 }
 function hydrate(m){
  if(!encounter)return
  for(const k of ['items','body','life','myWounds','poison'])m[k]=structuredClone(p[k])
  for(const w of Object.values(m.myWounds))w.from=0
  if(m.poison)m.poison.from=0
 }
 function result(m){
  if(!encounter||m.phase!==over||m.settled)return
  m.settled=true
  const name=rivals[encounter].name
  if(m.life){
   for(const k of ['items','body','life','myWounds','poison'])p[k]=structuredClone(m[k])
   p.weapon=$('weapon').selectedIndex;p.done.push(encounter)
   event((m.truce?'Tregua con el ':helpless(encounter,m.hp)?'Inmovilizaste al ':'Venciste al ')+name+'.')
   if(heroStatus(p).length)event(heroStatus(p).join(' · '))
  }else event('Caíste ante el '+name+'. Recuperaste tu estado anterior al encuentro.')
  save()
 }
 function leave(){
  if(!encounter)return
  if(match&&!match.settled){
   event('Saliste del duelo con el '+rivals[encounter].name+'. Se restauró el estado anterior.')
   save()
  }
  encounter=null;document.body.classList.remove('expedition')
  battle=false;match=null
  for(const opt of $('weapon').options)opt.disabled=false
  $('weapon').selectedIndex=lab.weapon;selectRival(lab.id,false)
 }
 $('leaveFight').onclick=()=>{if(match.phase===over)navigate()}
 return {get active(){return active},get fighting(){return !!encounter},display,tick,keydown,hydrate,result,leave}
}
