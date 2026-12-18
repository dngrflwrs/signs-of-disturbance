'use strict'
const $=id=>document.getElementById(id), canvas=$('view'),stage=$('stage')
let notice
function say(s){$('toast').hidden=false;$('toast').textContent=s;clearTimeout(notice);notice=setTimeout(()=>$('toast').hidden=true,3500)}
function button(el,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;el.append(b);return b
}
const engine=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
engine.autoClear=false
const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.01,100),ray=new T.Raycaster()
const foe=rig(),hero=rig(true),spider=spiderRig()
scene.add(spider.root,foe.root,hero.root,new T.HemisphereLight(0xfff9eb,0xd6dcf4,1.6))
for(let [x,y,z,a] of [[-3,5,4,2.25],[3,2,-4,1.5]]){
 let light=new T.DirectionalLight(0xfff9f0,a);light.position.set(x,y,z);scene.add(light)
}
const floor=new T.GridHelper(14,42,0x697269,0x81877f)
floor.material.transparent=true;floor.material.opacity=.26;scene.add(floor)
const tex=document.createElement('canvas');tex.width=tex.height=128
const ctx=tex.getContext('2d'),gradient=ctx.createRadialGradient(64,64,1,64,64,64)
gradient.addColorStop(0,'#221c17a0');gradient.addColorStop(1,'#221c1700')
ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(1.55,.85),new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,opacity:.46,depthWrite:false}))
shadow.rotation.x=-Math.PI/2;shadow.position.y=.003;scene.add(shadow)
const defaults=()=>({pose:full(stance),name:'Guardia',enemy:'centinela',yaw:-39,tilt:6,focal:48,zoom:94.17645335842491,pan:0,lift:0,chest:1,arm:1,leg:1,skull:1,grid:true,lines:true,plate:false,armed:true,shield:true,style:0,paper:'#dedbd2'})
let state=defaults(),w=1,h=1,battle=false,chosen='rib',marked=false,playing=false,tick=0,then=0,source=null,undo=[],redo=[],match=null
const modelKeys=['grid','lines','plate','armed','shield']
function validate(obj){
 const d=defaults()
 if(!obj||!obj.pose||!/^#[0-9a-f]{6}$/i.test(obj.paper))throw Error()
 if(obj.enemy===undefined)obj.enemy='centinela'
 if(!humans.includes(obj.enemy))throw Error()
 for(let k of Object.keys(d)){
  if(typeof obj[k]!==typeof d[k])throw Error()
  if(typeof d[k]==='number'&&(!Number.isFinite(obj[k])||Math.abs(obj[k])>360))throw Error()
 }
 for(let k of ['arm','leg','skull','chest'])if(obj[k]<.6||obj[k]>1.6)throw Error()
 if(obj.focal<12||obj.zoom<10||obj.name.length>60)throw Error()
 for(let k in joints)if(!Array.isArray(obj.pose[k])||obj.pose[k].length!==3||!obj.pose[k].every(n=>Number.isFinite(n)&&Math.abs(n)<=180))throw Error()
 return obj
}
try{state=validate(JSON.parse(localStorage.sodEditor05||localStorage.sodEditor04))}catch{}
function remember(){try{localStorage.sodEditor05=JSON.stringify(state)}catch{}}
function checkpoint(){undo.push(JSON.stringify(state));if(undo.length>80)undo.shift();redo=[];historyButtons()}
function historyButtons(){$('back').disabled=!undo.length;$('forward').disabled=!redo.length}
function restore(from,to){if(!from.length)return;freeze();to.push(JSON.stringify(state));state=JSON.parse(from.pop());sync();remember()}
$('back').onclick=()=>restore(undo,redo)
$('forward').onclick=()=>restore(redo,undo)
const baseCam=['yaw','tilt','zoom','pan','lift','focal']
function change(fn){freeze();checkpoint();fn();sync();remember()}
$('home').onclick=()=>change(()=>baseCam.forEach(k=>state[k]=defaults()[k]))
$('restore').onclick=()=>change(()=>{state.pose=preset(state.name);if(!Object.hasOwn(referenceFrames[state.enemy]||templates,state.name))state.name='Guardia';marked=false})
$('neutral').onclick=()=>change(()=>{state.pose[chosen]=[0,0,0];marked=true})
function camera(yaw,tilt,focal,zoom,x=.5,y=.5){
 const a=tilt*rad,b=yaw*rad,dist=(focal/24)*2.40*100/zoom
 cam.clearViewOffset();cam.aspect=w/h;cam.fov=2*Math.atan(12/focal)/rad
 cam.position.set(dist*Math.sin(b)*Math.cos(a),1+dist*Math.sin(a),dist*Math.cos(b)*Math.cos(a))
 cam.lookAt(0,1,0)
 cam.setViewOffset(w,h,(.5-x)*w,(.5-y)*h,w,h)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
}
function render(clean=false){
 engine.clear()
 if(battle){paintDuel(performance.now());return}
 spider.root.visible=false;hero.root.visible=false;foe.root.visible=true
 floor.visible=state.grid&&!clean
 shadow.visible=!clean&&state.tilt>=0
 foe.pose(state.pose,state,0)
 foe.display(state,marked&&!clean?chosen:null)
 camera(-state.yaw,state.tilt,state.focal,state.zoom*Math.min(1,w/h*1.18),.5+state.pan,.5+state.lift)
 engine.render(scene,cam)
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight
 engine.setPixelRatio(Math.min(devicePixelRatio,2));engine.setSize(w,h,false);fx.resize(w,h);render()
}
function paper(){
 const c=state.paper,bright=[1,3,5].reduce((v,i,k)=>v+parseInt(c.slice(i,i+2),16)*[.3,.59,.11][k],0)>142
 stage.style.background=c;stage.style.setProperty('--tone',bright?'#292d2c':'#fcf8ef')
 floor.material.opacity=bright?.25:.49
 $('paper').value=c
 for(let b of $('colors').children)b.classList.toggle('picked',b.dataset.color===c)
}
for(let [v,name] of [['#dedbd2','Piedra'],['#fffdf7','Papel'],['#9faebe','Azul'],['#99ada1','Salvia'],['#4c515b','Pizarra'],['#181a20','Carbón']]){
 const b=button($('colors'),'',()=>{state.paper=v;paper();render();remember()})
 b.title=name;b.setAttribute('aria-label',name);b.dataset.color=v;b.style.background=v
}
$('paper').oninput=e=>{state.paper=e.target.value;paper();render();remember()}
for(let k of modelKeys)$(k).onchange=()=>{state[k]=$(k).checked;render();remember()}
$('style').onchange=()=>change(()=>state.style=$('style').selectedIndex)
for(let k in joints)$('joint').add(new Option(joints[k],k))
$('joint').onchange=()=>{chosen=$('joint').value;marked=true;sync()}
let sliders=[]
function slider(parent,label,key,min,max,step,unit){
 let el=document.createElement('label');el.className='slider';el.innerHTML=label+'<output></output><input type="range">'
 $(parent).append(el)
 const input=el.lastChild,out=el.querySelector('output')
 Object.assign(input,{min,max,step});input.id=parent+key
 const refresh=()=>{
  let val=parent==='angles'?state.pose[chosen][key]:parent==='timing'?times[key]:state[key]
  input.value=val;out.value=(step<1?val.toFixed(2):Math.round(val))+unit
 }
 sliders.push(refresh)
 input.onpointerdown=()=>{if(parent!=='timing')checkpoint()}
 input.onkeydown=e=>{if(!e.repeat&&parent!=='timing')checkpoint()}
 input.oninput=()=>{
  const n=+input.value
  if(parent==='angles'){freeze();state.pose[chosen][key]=n;marked=true}
  else if(parent==='timing'){times[key]=n;refreshTimes();storeOptions();if(key==='charge'&&match){match.power=Math.min(match.power,n);powerHUD(match)}}
  else state[key]=n
  refresh();caption();render();remember()
 }
}
for(let [i,name] of ['Flexión','Giro','Inclinación lateral'].entries())slider('angles',name,i,-180,180,1,'°')
for(let [name,key,min,max,unit] of [['Giro','yaw',-180,180,'°'],['Elevación','tilt',-55,75,'°'],['Distancia focal','focal',18,110,' mm'],['Acercamiento','zoom',45,210,' %']])slider('lens',name,key,min,max,1,unit)
for(let [key,name] of Object.entries({chest:'Ancho de hombros',skull:'Cabeza',arm:'Brazos',leg:'Piernas'}))slider('shape',name,key,.75,1.3,.01,' ×')
// Las referencias de los rivales usan los mismos instantes que el combate.
const referenceFrames={
 verdugo:{Guardia:null,Alzada:[0,.52],Hachazo:[0,.77],'Siega izq.':[1,.77],'Siega der.':[2,.77],Bloqueo:[4,.77]},
 duelista:{Guardia:null,'Punta der.':[0,.77],'Punta izq.':[3,.77],'Corte izq.':[1,.77],'Corte der.':[2,.77],Bloqueo:[4,.77]}
}
function preset(name){
 const id=state.enemy,rest=guardPose(id)
 if(id==='centinela')return full(templates[name]||stance)
 const frame=referenceFrames[id][name]
 return Array.isArray(frame)?attackMotion(id,rest,...frame):rest
}
function updatePresets(){
 const list=$('poses'),id=state.enemy
 if(list.dataset.enemy===id)return
 list.dataset.enemy=id
 list.replaceChildren()
 for(const name of Object.keys(referenceFrames[id]||templates)){
  button(list,name,()=>change(()=>{state.name=name;state.pose=preset(name);marked=false}))
 }
}
const clipNames={
 centinela:['Estocada','Barrido izquierdo','Barrido derecho','Golpe alto','Bloqueo'],
 verdugo:['Hachazo vertical','Siega izquierda','Siega derecha','Barrido total','Bloqueo'],
 duelista:['Punta derecha','Corte izquierdo','Corte derecho','Punta izquierda','Bloqueo']
}
$('model').onchange=()=>change(()=>{
 const enemy=$('model').value
 Object.assign(state,{enemy,pose:guardPose(enemy),name:'Guardia',chest:1,arm:1,leg:1,skull:1,armed:true,shield:true},rivals[enemy].shape)
 $('clip').selectedIndex=0;marked=false
})
for(let [name,angle] of [['Frente',0],['¾',-39],['Perfil',-90],['Espalda',180],['¾ atrás',142],['Otro lado',39]])button($('views'),name,()=>change(()=>{state.yaw=angle;state.pan=state.lift=0}))
function caption(){
 $('caption').textContent=source?$('clip').value:state.name
 $('degrees').textContent=Math.round(state.yaw)+'° giro  /  '+Math.round(state.tilt)+'° elevación'
}
function sync(){
 updatePresets()
 $('model').value=state.enemy
 $('mainHand').textContent=state.enemy==='verdugo'?'Hacha':state.enemy==='duelista'?'Daga der.':'Arma'
 $('offHand').parentElement.style.display=state.enemy==='verdugo'?'none':''
 $('offHand').textContent=state.enemy==='duelista'?'Daga izq.':'Escudo'
 $('apply').textContent='Usar guardia · '+rivals[state.enemy].name
 clipNames[state.enemy].forEach((n,i)=>$('clip').options[i].textContent=n)
 $('joint').value=chosen
 for(let k of modelKeys)$(k).checked=state[k]
 $('style').selectedIndex=state.style
 for(let b of $('poses').children)b.classList.toggle('on',b.textContent===state.name)
 paper();caption();historyButtons();sliders.forEach(f=>f());render()
}
function stop(){playing=false;$('run').textContent='▷'}
function freeze(){stop();source=null;tick=0;$('time').value=0;$('percent').value='0 %'}
function scrub(v){
 if(!source){checkpoint();source=full(state.pose)}
 tick=v;state.pose=attackMotion(state.enemy,source,$('clip').selectedIndex,v)
 $('time').value=v*1000;$('percent').value=Math.round(v*100)+' %'
 marked=false;caption();sliders.slice(0,3).forEach(f=>f());render()
}
$('run').onclick=()=>{
 if(playing){stop();return}
 playing=true;then=performance.now();$('run').textContent='Ⅱ'
}
$('clip').onchange=()=>{stop();scrub($('clip').selectedIndex===4?.77:.52)}
$('time').oninput=e=>{stop();scrub(+e.target.value/1000)}
function download(url,name){
 const a=document.createElement('a');a.href=url;a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),5000)
}
$('sheet').onclick=()=>exportPose(true)
$('export').onclick=()=>exportPose(false)
function exportPose(sheet){
 stop()
 const out=document.createElement('canvas'),factor=(sheet?960:2400)/Math.max(w,h)
 const width=Math.round(w*factor),height=Math.round(h*factor)
 out.width=width*(sheet?4:1);out.height=height*(sheet?2:1)
 const prev=state.pose
 try{
  engine.setPixelRatio(1);engine.setSize(width,height,false)
  const c=out.getContext('2d')
  if($('alpha').selectedIndex===1){c.fillStyle=state.paper;c.fillRect(0,0,out.width,out.height)}
  const frames=sheet?[0,.18,.34,.52,.64,.71,.77,.88]:[0]
  frames.forEach((t,i)=>{
   if(sheet)state.pose=attackMotion(state.enemy,source||prev,$('clip').selectedIndex,t)
   render(true)
   c.drawImage(canvas,i%4*width,Math.floor(i/4)*height)
  })
  const filename=(state.enemy==='centinela'?'':rivals[state.enemy].name+'-')+(sheet?'secuencia-'+$('clip').value+'-'+width+'x'+height:(source?$('clip').value:state.name))
  out.toBlob(b=>{if(b)download(URL.createObjectURL(b),'SOD-'+filename+'.png');else say('Error al exportar')})
 }finally{state.pose=prev;resize()}
}
$('store').onclick=()=>{stop();download(URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),'SOD-'+(state.enemy==='centinela'?'':rivals[state.enemy].name+'-')+state.name+'.json')}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 try{const data=validate(JSON.parse(await e.target.files[0].text()));change(()=>{state=data;marked=false})}
 catch{say('El archivo no contiene una pose válida.')}
 e.target.value=''
}
function pick(e){
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-rect.left)/w*2-1,y:1-(e.clientY-rect.top)/h*2},cam)
 const model=battle&&isSpider()?spider:foe
 return ray.intersectObjects(model.pieces.filter(m=>{for(let p=m;p&&p!==model.root;p=p.parent)if(!p.visible)return false;return true}),false)[0]?.object.userData
}
// Un gesto de desplazamiento en pantalla táctil no cuenta como ataque.
canvas.onclick=e=>{
 if(!battle||match.phase!==choose||e.button!==0)return
 const part=pick(e)?.part
 if(part!==undefined)hit(part)
}
let drag=null
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(battle)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,yaw:state.yaw,tilt:state.tilt,pan:state.pan,lift:state.lift,shift:e.shiftKey||e.button!==0}
}
canvas.onpointermove=e=>{
 if(battle&&!match.phase&&e.pointerType==='mouse'){const old=hover;hover=pick(e)?.part??-1;dirty=dirty||old!==hover}
 if(!drag||battle)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 if(!drag.moved)checkpoint()
 drag.moved=true
 if(drag.shift){state.pan=clamp(drag.pan+dx/w,-.6,.6);state.lift=clamp(drag.lift+dy/h,-.6,.6)}
 else{state.yaw=((drag.yaw+dx*.4+1980)%360)-180;state.tilt=clamp(drag.tilt+dy*.27,-55,75)}
 sync()
}
canvas.onpointerup=e=>{
 if(!drag)return
 if(!drag.moved){let p=pick(e);marked=!!p;if(p)chosen=p.owner;sync()}
 drag=null;remember()
}
canvas.onpointerleave=()=>{hover=-1;dirty=true}
canvas.onpointercancel=()=>drag=null
canvas.onwheel=e=>{if(!battle){e.preventDefault();state.zoom=clamp(state.zoom*Math.exp(-e.deltaY*.001),45,210);sync();remember()}}
canvas.title='Mayús + arrastrar para mover el encuadre'
// El maniquí y la demo comparten el esqueleto, pero el reposo y los efectos
// del combate nunca se escriben en los fotogramas del editor.
const startTimes=id=>({attack:rivals[id].time,parry:225,charge:3})
const basicSetup=id=>({odds:[...rivals[id].odds],times:startTimes(id),guard:null})
const options=['motion','particles','hints','showOdds']
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
for(let id of ['motion','particles'])$(id).checked=!reduced
function validTimes(t){
 return t&&Number.isInteger(t.attack)&&t.attack>=750&&t.attack<=2300&&
 Number.isInteger(t.parry)&&t.parry>=50&&t.parry<=450&&Number.isInteger(t.charge)&&t.charge>=2&&t.charge<=6
}
function checkedSetup(data,id){
 const a=data.odds,t=data.times
 if(!Array.isArray(a)||a.length!==rivals[id].odds.length||!a.every(x=>Number.isInteger(x)&&x>=0&&x<=100)||!validTimes(t))throw Error()
 const guard=data.guard==null?null:validate(data.guard)
 if(guard&&guard.enemy!==id)throw Error()
 return {odds:a.slice(),times:{attack:t.attack,parry:t.parry,charge:t.charge},guard}
}
function setupsFrom(input){
 return Object.fromEntries(rivalIDs.map(id=>[id,input&&!(id==='arana'&&!input[id])?checkedSetup(input[id],id):basicSetup(id)]))
}
let setups=setupsFrom(),enemy='centinela'
try{
 const data=JSON.parse(localStorage.sodCombat06||localStorage.sodCombat05||'null')
 const legacy=JSON.parse(localStorage.sodCombat04||'null')
 if(data){
  setups=setupsFrom(data.setups)
  // Actualizar solo los valores de fábrica de 0.5. Respetar perfiles ajustados.
  if(!localStorage.sodCombat06&&setups.centinela.odds.join()==='95,78,15,35,20,20,38'){
   setups.centinela.odds=rivals.centinela.odds.slice()
  }
  if(rivalIDs.includes(data.enemy))enemy=data.enemy
 }else if(legacy||localStorage.sodFighter04){
  setups.centinela=checkedSetup({...basicSetup('centinela'),...legacy,guard:JSON.parse(localStorage.sodFighter04||'null')},'centinela')
 }
 const flags=data?.options||legacy
 for(const k of options)if(typeof flags?.[k]==='boolean')$(k).checked=flags[k]
}catch{}
function flags(){return Object.fromEntries(options.map(k=>[k,$(k).checked]))}
function storeOptions(){
 try{localStorage.sodCombat06=JSON.stringify({enemy,setups,options:flags()})}catch{}
}
let times=setups[enemy].times,odds=setups[enemy].odds
slider('timing','Preparación','attack',750,2300,25,' ms')
slider('timing','Parry','parry',50,450,25,' ms')
slider('timing','Parries para cargar','charge',2,6,1,'')
const laneX=[.23,.5,.77],sounds=soundSystem(),fx=visualSystem($('sparks'))
const choose=0,defend=1,swing=2,over=3
const baseShape=defaults()
const heroRest=full({...stance,ra:[-14,12,-44],re:[-55,12,0],rw:[4,-50,0]})
let hover=-1,dirty=true,targets=[],hp0,custom,restPose,rivalShape
const opponentButtons=[...$('opponents').querySelectorAll('button')]
function refreshTimes(){
 for(const b of opponentButtons){
  const id=b.dataset.rival
  b.setAttribute('aria-pressed',String(id===enemy))
  b.querySelector('small').textContent=setups[id].times.attack+' ms'
 }
}
function rebuildOdds(){
 const names=[...targets]
 if(enemy==='centinela'){names[1]='Torso cubierto';names.push('Torso sin escudo')}
 $('odds').replaceChildren()
 names.forEach((name,i)=>{
  const label=document.createElement('label')
  label.className='slider';label.textContent=name
  const out=document.createElement('output'),input=document.createElement('input')
  Object.assign(input,{type:'range',min:0,max:100,step:1,id:'chance'+i,value:odds[i]})
  out.value=odds[i]+' %'
  label.append(out,input);$('odds').append(label)
  input.oninput=()=>{odds[i]=+input.value;out.value=odds[i]+' %';storeOptions();refreshReadouts()}
 })
}
function setOdds(values){
 setups[enemy].odds=odds=values.slice()
 rebuildOdds();storeOptions();refreshReadouts()
}
$('noMiss').onclick=()=>setOdds(odds.map(()=>0))
$('restoreOdds').onclick=()=>setOdds(rivals[enemy].odds)
$('resetTime').onclick=()=>{
 Object.assign(times,startTimes(enemy))
 match.power=Math.min(match.power,times.charge)
 sliders.forEach(f=>f());refreshTimes();refreshReadouts();storeOptions()
}
function opening(m){
 return isSpider()?exposed(m):enemy==='verdugo'&&m.openUntil>=m.turn
}
function missRate(m,i){return missChance(enemy,m.hp,odds,i,opening(m))}
function refreshReadouts(){if(match)hud($('status').textContent)}
function selectRival(id,save=true){
 enemy=id
 const def=rivals[id],prefs=setups[id]
 times=prefs.times;odds=prefs.odds;custom=prefs.guard
 hp0=def.life;targets=def.zones||['Cabeza','Torso',...def.arms,'Pierna derecha','Pierna izquierda']
 $('guardOptions').hidden=isSpider()
 buildTargets()
 restPose=custom?.pose||guardPose(id)
 rivalShape=custom||{...baseShape,...def.shape}
 $('enemyName').textContent=def.name
 $('tip').textContent=def.hint
 refreshTimes();rebuildOdds();sliders.forEach(f=>f())
 if(save)storeOptions()
 if(battle||match)reset()
}
for(const b of opponentButtons)b.onclick=()=>{
 if(b.dataset.rival===enemy)return
 selectRival(b.dataset.rival)
}
function setGuard(val){
 const id=val?.enemy||enemy
 setups[id].guard=val
 selectRival(id)
}
$('apply').onclick=()=>{stop();setGuard(JSON.parse(JSON.stringify(state)));location.hash='duelo';say('Guardia actualizada · '+rivals[enemy].name)}
$('defaultGuard').onclick=()=>setGuard(null)

function powerHUD(m){
 const max=times.charge,ready=m.power>=max
 $('powerLabel').textContent=!m.body[2]?'Sin arma':ready?'Lista':m.power+' / '+max
 $('power').classList.toggle('ready',ready)
 $('powerSegments').replaceChildren(...Array.from({length:max},(_,i)=>{const el=document.createElement('i');el.classList.toggle('filled',i<m.power);return el}))
}

function buildTargets(){
 const list=$('targets')
 list.replaceChildren()
 list.classList.toggle('many',isSpider())
 targets.forEach((_,i)=>{
  const b=button(list,'',()=>hit(i))
  b.onmouseenter=()=>{hover=i;dirty=true}
  b.onmouseleave=()=>{hover=-1;dirty=true}
 })
}
function report(text,kind=''){
 $('report').textContent=text;$('report').dataset.kind=kind
}
function hud(msg){
 const m=match,critical=m.life>0&&m.life<=25
 $('status').textContent=msg
 $('health').dataset.injury=critical?'critical':''
 $('health').innerHTML='Turno '+m.turn+'<small>'+(m.life<=0?'Caíste':critical?'Malherido':m.life<=55?'Herido':m.life<100?'Lastimado':'Ileso')+'</small>'
 const ailments=heroStatus(m)
 if(ailments.length)$('health').innerHTML+='<small class="affliction">'+ailments.join(' · ')+'</small>'
 $('weapon').disabled=m.phase!==choose||!m.body[2]
 drawMenu(m)
 $('gear').textContent=equipmentLabel(enemy,m.hp)+(opening(m)?(isSpider()?' · Apéndice expuesto':' · Cabeza expuesta'):'')
 for(const b of opponentButtons)b.disabled=!m.paused&&(m.phase===defend||m.phase===swing)
 ;[...$('targets').children].forEach((b,i)=>{
  const current=m.hp[i]
  const lost=isSpider()?(i===1?'Vencida':i===0?'Perdido':'Perdida'):i<2?'Vencido':i<4?'Amputado':'Amputada'
  const label=!current?lost:i===0&&opening(m)?(isSpider()?'Expuesto':'Expuesta'):isSpider()&&i===1&&!m.hp[0]?'Expuesto':current<=hp0[i]*.35?'Daño grave':current<hp0[i]?'Con daño':i===1&&hasShield(enemy,m.hp)?'Cubierto':''
  b.innerHTML=(m.wounds[i]?'🩸 ':'')+targets[i]+'<b class="'+(current<hp0[i]?'hurt':'')+'">'+label+(current&&$('showOdds').checked?'<small class=effective>'+missRate(m,i)+' % fallo</small>':'')+'</b>'
  b.classList.toggle('lost',!current)
  b.disabled=m.phase!==choose||!current
 })
 for(let b of $('keys').children){
  const key=b.dataset.key
  if(key===' ')b.textContent=m.body[3]?'Espacio · Bloquear':'Espacio · Cubrirse'
  b.disabled=m.phase!==defend||(key==='f'&&!canParry(m))||(['a','d'].includes(key)&&!canWalk(m))||!!m.action||(key==='a'&&!m.pos)||(key==='d'&&m.pos===2)
  b.classList.toggle('chosen',m.phase===defend&&((key===' '&&m.action==='block')||(key==='f'&&m.action==='parry')))
 }
 $('clock').classList.toggle('noParry',!canParry(m))
 $('clock').classList.toggle('active',m.phase===defend)
 lanes();powerHUD(m);dirty=true
}
function lanes(){
 const m=match
 ;[...$('lanes').children].forEach((el,i)=>{
  el.style.left=(laneX[i]*100-10)+'%'
  el.classList.toggle('active',i===m.pos)
  el.classList.toggle('danger',m.phase===defend&&$('hints').checked&&m.mask.includes(i))
 })
}
$('hints').onchange=()=>{lanes();storeOptions()}
$('showOdds').onchange=()=>{storeOptions();refreshReadouts()}
$('motion').onchange=$('particles').onchange=()=>{if(!$('particles').checked)fx.clear();dirty=true;storeOptions()}
$('weapon').onchange=()=>{dirty=true;drawMenu(match);sounds.unlock();sounds.play('rustle')}
function reset(){
 $('line').textContent='';$('history').replaceChildren();$('drops').replaceChildren()
 match={body:[1,1,1,1,1,1],myWounds:{},wounds:{},poison:null,items:{bandage:2,antidote:1,tonic:1},
  openUntil:0,page:'attack',spoken:false,truce:false,plan:attackPlan(enemy,hp0,1),hp:[...hp0],life:100,turn:1,phase:choose,pos:1,from:1,step:-1000,mask:[],power:0,action:'',until:0,target:-1,paused:0,impact:null,playerImpact:null}
 $('pause').hidden=true;hover=-1;fx.clear()
 $('defaultGuard').disabled=!custom
 $('customNote').textContent=rivals[enemy].name+(custom?' · Guardia personalizada':' · Guardia original')
 $('clock').firstElementChild.style.width=0
 report('');hud('Tu turno · Elige dónde atacar')
 if(battle&&w>1){render();dirty=false}
}
$('reset').onclick=reset
const contactAt=216,windup=505
function hit(i){
 const m=match
 if(!battle||m.phase!==choose||!m.hp[i]||m.paused)return
 sounds.unlock()
 $('line').textContent='';m.page='attack';m.target=i;m.weapon=$('weapon').selectedIndex
 m.strikePoint=strikePoint(i)
 if(window.matchMedia('(max-width:850px)').matches&&stage.getBoundingClientRect().top<0){
  stage.scrollIntoView({block:'start',behavior:'instant'})
 }
 m.miss=Math.random()*100<missRate(m,i)
 m.coveredMiss=m.miss&&(i===0||i===1)&&(hasShield(enemy,m.hp)||hasAxe(enemy,m.hp))
 m.charged=m.power>=times.charge;m.contacted=false;m.playerImpact=null;m.impact=null
 m.phase=swing;m.swingStart=performance.now();m.action='';m.until=0;hover=-1
 sounds.play(['slash','swing','thrust'][m.weapon],(m.pos-1)*.32)
 report('');hud((m.charged?'Ataque cargado':'Ataque')+' · '+targets[i])
}
// Coordenadas del punto de impacto a partir de la pose y la cámara actuales.
function anchor(node,offset){
 const p=node.localToWorld(new V(...offset)).project(cam)
 return [clamp(.5+.5*p.x,.02,.98),clamp(.5-.5*p.y,.03,.96)]
}
function strikePoint(i){
 if(isSpider())return anchor(spider.centres[i],[0,0,0])
 const [joint,x,y,z]=[['head',0,.16,.07],['rib',0,.275,.105],['re',0,-.08,0],['lw',.052,-.09,0],['rk',0,.09,0],['lk',0,.09,0]][i]
 return anchor(foe.nodes[joint],[x,y,z])
}
function contact(m,t){
 m.contacted=true
 const i=m.target,pan=i===2||i===4?-.24:i>=3?.24:0
 const where=m.strikePoint||[.5,.3]
 if(m.miss){
  sounds.play(m.coveredMiss?'block':'miss',pan);fx.burst(m.coveredMiss?'block':'miss',m.coveredMiss?m.guardPoint||where:where,t,pan>=0?1:-1)
  report((m.coveredMiss?'Interceptado':'Fallaste')+' · '+targets[i],'miss')
  return
 }
 const covered=i===1&&hasShield(enemy,m.hp)
 if(m.charged)m.power=0
 harmEnemy(m,i,playerDamage(enemy,m,i,m.weapon,m.charged))
 const broken=!m.hp[i]
 if(!broken&&m.body[2]&&!covered&&Math.random()<ourBleed[m.weapon]){
  bleedAt(m.wounds,i,m.turn)
  logLine('🩸 Herida abierta en '+targets[i].toLowerCase()+'.')
 }
 if(broken&&!victory(m))m.plan=attackPlan(enemy,m.hp,m.turn)
 const kind=broken?'break':(covered||enemy==='centinela'&&i===3)?'block':['cut','impact','pierce'][m.weapon]
 sounds.play(kind,pan)
 fx.burst(kind,where,t,pan<0?-1:1)
 m.impact={time:t,index:i,kind}
 report(broken?'Cede · '+targets[i]:covered?'El escudo amortiguó el golpe':'Acierto · '+targets[i])
 if(victory(m)){m.phase=over;m.finish=t;hud('Victoria · R para repetir')}
 else hud('Ataque · '+targets[i])
}
function startReply(m,t){
 m.sequence=m.plan
 m.index=0
 beginStrike(m,t)
}
function beginStrike(m,t){
 const strike=m.sequence[m.index]
 m.type=strike.clip
 m.mask=threatened(strike.zone,m.pos)
 m.duration=Math.round(times.attack*tempo(m.turn))+(strike.delay||0)
 m.window=Math.min(times.parry,m.duration);m.start=t;m.end=t+m.duration;m.phase=defend;m.action='';m.cued=false
 $('clock').firstElementChild.style.width=0
 $('clock').lastElementChild.style.width=100*m.window/m.duration+'%'
 m.incoming=(m.sequence.length>1?(m.index+1)+'/'+m.sequence.length+' · ':'')+strike.name
 hud(m.incoming+(canParry(m)?' · Defiéndete':canWalk(m)?' · Esquiva o bloquea':' · Cúbrete'))
}

function act(k){
 if(k==='r'){reset();return}
 const m=match,t=performance.now()
 if(m.phase!==defend||m.paused||t>=m.end||t-m.step<stepTime(m)||m.action)return
 sounds.unlock()
 if(k==='a'||k==='d'){
  const dest=m.pos+(k==='a'?-1:1)
  if(!canWalk(m)||dest<0||dest>2)return
  m.step=t;m.from=m.pos;m.pos=dest
  sounds.play('step',(dest-1)*.65)
  hud(m.incoming+(canParry(m)?' · Defiéndete':canWalk(m)?' · Esquiva o bloquea':' · Cúbrete'))
 }
 if(k===' ')m.action='block'
 if(k==='f'&&canParry(m))m.action=m.end-t<=m.window?'parry':'early'
 if(m.action){
  sounds.play('rustle',(m.pos-1)*.4)
  hud(({block:'Guardia alta',parry:'Desvío preparado',early:'Demasiado pronto'})[m.action])
 }
}
for(let b of $('keys').children){
 b.onpointerdown=e=>{if(e.button===0)act(b.dataset.key)}
 b.onclick=e=>{if(e.detail===0)act(b.dataset.key)}
}
function resolve(m,t){
 const safe=!m.mask.includes(m.pos)&&m.end-m.step>=stepTime(m)
 const {kind,loss}=defenseResult(m.sequence[m.index],safe,m.action,m.turn)
 if(kind==='parry')m.power=Math.min(times.charge,m.power+1)
 const where=m.playerPoint||[laneX[m.pos],.72]
 fx.burst(kind,where,t,m.from>m.pos?-1:1)
 sounds.play(safe?'miss':kind,(m.pos-1)*.45)
 m.playerImpact={time:t,kind}
 const strike=m.sequence[m.index]
 const taken=kind==='block'&&!m.body[3]?Math.ceil(strike.damage*.6):loss
 m.life=Math.max(0,m.life-taken)
 if(kind==='hurt'&&m.life)hurtPlayer(m,strike)
 const feedback={dodge:'Esquiva',block:'Bloqueo',hurt:'Recibiste el golpe',
  parry:m.power===times.charge?'Parry · Potencia lista':'Parry · Potencia '+m.power+'/'+times.charge}[kind]
 if(m.life&&m.index+1<m.sequence.length){
  report('1/2 · '+feedback,kind)
  m.index++;beginStrike(m,t)
  return
 }
 if(m.life)finishWounds(m)
 if(m.life&&!victory(m)&&kind==='dodge'&&strike.weapon==='hacha'&&strike.clip===0){
  m.openUntil=m.turn+1
  logLine('El hacha se clava en el suelo. La cabeza del Verdugo queda expuesta un turno.')
 }
 if(m.life&&!victory(m)){
  m.turn++;m.phase=choose;m.plan=attackPlan(enemy,m.hp,m.turn)
  if([4,7,10,13].includes(m.turn)&&m.plan[0].weapon!=='golpe'){
   logLine(m.turn===13?'El bloqueo absorbe menos daño.': 'El rival acelera. Bloquear cuesta más salud.',true)
  }
 }else m.phase=over
 m.until=t+320;m.action='';m.finish=t
 $('clock').firstElementChild.style.width=0
 if(!m.life)hud('Derrota · R para repetir')
 else if(victory(m))hud('Victoria por sangrado · R para repetir')
 else hud((m.index?'2/2 · ':'')+feedback+(kind==='parry'?'':' · Tu turno'))
}

function advance(m,t){
 if(m.phase===swing){
  if(!m.contacted&&t-m.swingStart>=contactAt)contact(m,t)
  if(m.phase===swing&&t-m.swingStart>=windup)startReply(m,t)
 }
 if(m.phase===defend){
  if(t>=m.end){resolve(m,t);return}
  if(!m.cued&&m.end-t<=m.window){
   m.cued=true;sounds.play(m.type===4?'rustle':enemy==='verdugo'||m.type===3&&enemy==='centinela'?'swing':m.type===0?'thrust':'slash',0,.88)
  }
  const bar=$('clock').firstElementChild
  bar.style.width=100*clamp((t-m.start)/m.duration,0,1)+'%'
  bar.style.background=m.cued&&canParry(m)?'#16835a':'#b44228'
 }
}
// La respiración se compone sobre las rotaciones locales. No desplaza los pies.
function idle(p,t,wear){
 const breath=Math.sin(t*(.00195+wear*.00058)),balance=Math.sin(t*.00137+.9)
 p.rib[0]+=wear*9-breath*(2.4+wear*1.2)
 p.rib[1]+=balance*1.8;p.rib[2]+=balance*1.5
 p.head[0]+=wear*7+breath*1.4;p.head[2]-=balance*1.2
 p.ra[2]+=3*breath+5*wear;p.ra[0]+=3*balance
 p.re[0]+=5*Math.sin(t*.0021-.5)+10*wear
 p.rw[1]+=4*Math.sin(t*.00195-.8);p.rw[0]+=balance*3
 p.la[2]-=2*breath;p.le[0]+=balance*4+wear*7
}
function heroPose(m,t){
 const stroke=(t-m.swingStart)/windup
 const wear=1-m.life/100
 let p=full(heroRest)
 if(m.phase===swing&&stroke>=0&&stroke<1){
  const x=stroke<.427?stroke/.427:1-(stroke-.427)/.573
  const thrust=full(templates.Estocada)
  if(m.weapon===0){thrust.rib=[14,29,5];thrust.ra=[-100,8,-11];thrust.rw=[66,12,0]}
  if(m.weapon===1){thrust.rib=[22,20,2];thrust.ra=[-119,2,-12];thrust.rw=[99,7,0]}
  if(!m.body[2]){
   thrust.rib=[24,-18,0];thrust.la=[-96,0,12];thrust.le=[-10,0,0]
  }
  p=mix(p,thrust,Math.sin(x*Math.PI/2)**2)
 }else if(m.action==='block'||m.action==='parry'||m.action==='early'){
  p=full(templates.Bloqueo)
  if(m.action!=='block'){p.ra=[-71,14,-5];p.re=[-44,0,0];p.rw=[-2,26,0]}
 }else if($('motion').checked&&m.phase!==over){
  idle(p,t,wear)
 }else if(m.phase!==over){p.rib[0]+=wear*9}
 if(m.playerImpact){
  const v=clamp((t-m.playerImpact.time)/370,0,1)
  const impulse=Math.sin(v*Math.PI)*(1-v)
  if(m.playerImpact.kind==='hurt'){p.rib[0]-=33*impulse;p.head[0]-=20*impulse;p.ra[2]-=25*impulse}
  if(m.playerImpact.kind==='block')p=mix(p,full(templates.Bloqueo),1-v)
  if(m.playerImpact.kind==='parry'){p.re[0]-=32*impulse;p.ra[2]-=45*impulse}
 }
 if(m.phase===over&&!m.life)p.rib[0]+=52*clamp((t-m.finish)/400,0,1)
 return p
}
function foePose(m,t){
 const rest=restPose
 const frame=m.phase===defend?clamp((t-m.start)/m.duration,0,1)*.77:m.until>t?.77+.23*(1-(m.until-t)/320):0
 let p=frame?attackMotion(enemy,rest,m.type,frame):full(rest)
 if(frame&&m.type===4){
  const push=full({...rest,ra:[-85,10,-9],re:[-15,0,0],la:[-85,-10,9],le:[-15,0,0],rib:[24,15,0]})
  if(!m.hp[2]&&!m.hp[3])push.rib=[54,4,0]
  p=mix(rest,push,frame<.77?(frame/.77)**3:Math.max(0,(1-frame)/.23))
 }
 if(m.phase===defend&&m.index>0&&frame<.18){
  const last=m.sequence[m.index-1]
  p=mix(attackMotion(enemy,rest,last.clip,.77),p,frame/.18)
 }
 const k=m.target
 if(m.phase===swing&&m.miss){
  const shift=Math.sin(Math.PI*clamp((t-m.swingStart-35)/410,0,1))
  if(m.coveredMiss)p=mix(p,attackMotion(enemy,rest,4,.77),shift*.9)
  else if(k===0){p.rib[2]-=18*shift;p.head[2]-=12*shift;p.head[0]+=12*shift}
  else if(k===1){p.rib[1]+=36*shift;p.rib[0]-=18*shift}
  else if(k===2||k===3){
   const side=k===2?'r':'l'
   p[side+'a'][0]+=39*shift;p[side+'e'][0]-=31*shift;p.rib[1]+=(k===2?-1:1)*22*shift
  }
  else if(k>=4){
   const side=k===4?'r':'l'
   p[side+'t'][0]-=29*shift;p[side+'k'][0]+=55*shift;p.rib[2]+=(k===4?-1:1)*9*shift
  }
 }
 if(m.impact){
  const v=clamp((t-m.impact.time)/295,0,1)
  const force=Math.sin(v*Math.PI)*(1-v)*(m.weapon===1?1.35:1)
  p.rib[0]-=14*force
  if(k===0)p.head[0]-=26*force
  if(k===2||k===3)p[k===2?'ra':'la'][2]+=(k===2?-1:1)*27*force
  if(k>=4)p[k===4?'rk':'lk'][0]+=23*force
 }
 if(!m.hp[2]){p.re[0]*=.4;p.ra[2]*=.5}
 if(!m.hp[3]){p.le[0]*=.46;p.la[0]*=.4}
 if(Boolean(m.hp[4])!==Boolean(m.hp[5]))p.rib[2]+=!m.hp[4]?7:-7
 if(m.phase===over&&m.life&&!m.truce)p.rib[0]+=52*clamp((t-m.finish)/400,0,1)
 return p
}
function woundMarkers(){
 let index=0
 const list=$('drops')
 function place([x,y]){
  let el=list.children[index++]
  if(!el){el=document.createElement('span');el.textContent='🩸';list.append(el)}
  el.style.left=x*100+'%';el.style.top=y*100+'%'
 }
 function finish(){while(list.children.length>index)list.lastElementChild.remove()}
 return {place,finish}
}
function paintDuel(t){
 const m=match
 if(m.paused)t=m.paused
 else advance(m,t)
 floor.visible=false;shadow.visible=false
 const step=clamp((t-m.step)/stepTime(m),0,1),loc=laneX[m.from]+(laneX[m.pos]-laneX[m.from])*step
 const narrow=Math.min(1,w/h*1.22)
 spider.root.visible=false;hero.root.visible=true;foe.root.visible=false
 const p=heroPose(m,t)
 p.base[2]+=(m.from-m.pos)*Math.sin(step*Math.PI)*12
 hero.pose(p,baseShape,0,m.body)
 hero.display({...baseShape,lines:false,weapon:$('weapon').selectedIndex,charged:m.power>=times.charge||(m.phase===swing&&m.charged)},null,m.body)
 camera(185+(loc-.5)*65,10,52,39*narrow,loc,.90-.143*narrow)
 engine.render(scene,cam)
 m.playerPoint=m.action==='block'&&m.body[3]?anchor(hero.nodes.lw,[0,-.1,0]):m.action==='parry'?anchor(hero.nodes.rw,[0,-.1,.26]):anchor(hero.nodes.rib,[0,.32,0])
 const drops=woundMarkers()
 for(const i of Object.keys(m.myWounds)){
  const bone=['head','rib','re','le','rk','lk'][i]
  drops.place(anchor(hero.nodes[bone],[0,i==='1'?.24:0,0]))
 }
 engine.clearDepth()
 hero.root.visible=false;foe.root.visible=!isSpider();spider.root.visible=isSpider()
 const selected=m.phase||!m.hp[hover]?null:hover
 $('baseShadow').style.top=(52+1.2*narrow)+'%'
 if(isSpider()){
  spider.pose(m,t,selected)
  const scale=Math.min(1,w/h*.96)
  camera(18+(loc-.5)*20,16,46,54*scale,.5,.52-.205*scale)
 }else{
  foe.pose(foePose(m,t),rivalShape,0,m.hp)
  foe.display({...baseShape,enemy,plate:state.plate,lines:state.lines},selected,m.hp)
  if(m.impact&&$('particles').checked&&t-m.impact.time<165){
   const flash=1-(t-m.impact.time)/165
   for(const part of foe.pieces)if(part.userData.part===m.impact.index)part.original.emissive.setRGB(.6*flash,.24*flash,.065*flash)
  }
  camera(40+(loc-.5)*27,5,46,62*narrow,.5,.52-.23*narrow)
 }
 engine.render(scene,cam)
 for(const i of Object.keys(m.wounds))drops.place(strikePoint(+i))
 drops.finish()
 if(m.phase===swing&&!m.contacted){m.strikePoint=strikePoint(m.target);m.guardPoint=enemy==='verdugo'?anchor(foe.equipment.axe,[0,.12,0]):strikePoint(3)}
 if(m.hover!==selected){
  ;[...$('targets').children].forEach((b,i)=>b.classList.toggle('hot',i===selected&&!b.disabled))
  m.hover=selected
 }
 fx.draw(t)
}

function config(){
 return {schema:'SOD-combat-0.6',enemy,setups:JSON.parse(JSON.stringify(setups)),options:flags(),
  weapon:$('weapon').selectedIndex,sound:sounds.settings(),editor:JSON.parse(JSON.stringify(state))}
}
function applyConfig(c){
 if(!c||!['SOD-combat-0.4','SOD-combat-0.5','SOD-combat-0.6'].includes(c.schema)||![0,1,2].includes(c.weapon)||
  !options.every(k=>typeof c.options?.[k]==='boolean')||typeof c.sound?.muted!=='boolean'||
  !Number.isFinite(c.sound.level)||c.sound.level<0||c.sound.level>100)throw Error()
 const old=c.schema==='SOD-combat-0.4',id=old?'centinela':c.enemy
 if(!rivalIDs.includes(id)||(!old&&!c.setups))throw Error()
 const incoming=old?{...setups,centinela:checkedSetup(c,'centinela')}:setupsFrom(c.setups)
 const editor=validate(c.editor)
 freeze();state=editor;setups=incoming
 for(const k of options)$(k).checked=c.options[k]
 $('weapon').selectedIndex=c.weapon;sounds.configure(c.sound)
 selectRival(id);remember();sync()
}
$('configSave').onclick=()=>download(URL.createObjectURL(new Blob([JSON.stringify(config(),null,2)],{type:'application/json'})),'SOD-config-0.6.json')
$('configLoad').onclick=()=>$('configInput').click()
$('configInput').onchange=async e=>{
 try{applyConfig(JSON.parse(await e.target.files[0].text()));say('Configuración importada · Duelo reiniciado')}
 catch{say('Usa una configuración de combate 0.4, 0.5 o 0.6. Para una pose, abre el editor.')}
 e.target.value=''
}

function pauseFight(){
 if(!match||match.paused||![swing,defend].includes(match.phase))return
 match.paused=performance.now()
 $('pause').hidden=!battle
}
function resumeFight(){
 if(!match?.paused)return
 const elapsed=performance.now()-match.paused
 for(const key of ['start','end','step','swingStart','until','finish'])if(match[key])match[key]+=elapsed
 if(match.impact)match.impact.time+=elapsed
 fx.delay(elapsed)
 match.paused=0;$('pause').hidden=true;dirty=true
}
$('resume').onclick=()=>{sounds.unlock();resumeFight()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battle)pauseFight()})
function mode(on){
 stop();battle=on;document.querySelector('aside').scrollTop=0;window.scrollTo(0,0);document.body.classList.toggle('battle',on)
 $('fight').classList.toggle('on',on);$('edit').classList.toggle('on',!on)
 $('export').hidden=on;$('export').style.display=on?'none':'flex'
 const colors=$('colors').parentNode
 $('lines').parentNode.hidden=on
 $('grid').parentNode.hidden=on
 ;(on?$('battlePaper'):document.querySelector('.strip.edit')).append(colors)
 if(on&&!match)reset()
 if(!on){pauseFight();fx.clear()}
 $('pause').hidden=!on||!match?.paused
 resize();sync()
}
$('edit').onclick=()=>{location.hash='editor'}
$('fight').onclick=()=>{location.hash='duelo'}
onhashchange=()=>mode(location.hash!=='#editor')
onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey){if(!battle&&k==='z'){e.preventDefault();$(e.shiftKey?'forward':'back').click()}return}
 if(!battle||e.altKey)return
 if(k==='m'){if(!e.repeat)sounds.toggle();return}
 if(k==='escape'&&!e.repeat){match.paused?resumeFight():pauseFight();return}
 if(['a','d',' ','f','r'].includes(k)){
  if(k===' '&&match.phase!==defend&&match.phase!==swing&&['INPUT','SELECT','BUTTON'].includes(e.target.tagName))return
  e.preventDefault();if(!e.repeat)act(k)
 }
}
let lastPaint=-Infinity,wasMoving=false
function loop(now){
 if(battle&&!match.paused){
  const animating=match.phase===swing||match.phase===defend||now<match.finish+545||now<match.step+stepTime(match)+30
  const breathe=match.phase===choose&&$('motion').checked&&now-lastPaint>=1000/30
  if(animating||wasMoving||breathe||dirty){dirty=false;lastPaint=now;render()}
  wasMoving=animating
 }
 if(!battle&&playing){scrub((tick+Math.min(now-then,100)/2200)%1);then=now}
 requestAnimationFrame(loop)
}
selectRival(enemy,false)
mode(location.hash!=='#editor')
new ResizeObserver(resize).observe(stage)
requestAnimationFrame(loop)
