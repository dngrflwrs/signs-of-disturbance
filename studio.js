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
const foe=rig(),hero=rig(true)
scene.add(foe.root,hero.root,new T.HemisphereLight(0xfff9eb,0xd6dcf4,1.6))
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
const defaults=()=>({pose:full(stance),name:'Guardia',yaw:-39,tilt:6,focal:48,zoom:100,pan:0,lift:0,chest:1,arm:1,leg:1,skull:1,grid:true,lines:true,plate:false,armed:true,shield:true,style:0,paper:'#dedbd2'})
let state=defaults(),w=1,h=1,battle=false,chosen='rib',marked=false,playing=false,tick=0,then=0,source=null,undo=[],redo=[],match=null
const modelKeys=['grid','lines','plate','armed','shield']
function validate(obj){
 const d=defaults()
 if(!obj||!obj.pose||!/^#[0-9a-f]{6}$/i.test(obj.paper))throw Error()
 for(let k of Object.keys(d)){
  if(typeof obj[k]!==typeof d[k])throw Error()
  if(typeof d[k]==='number'&&(!Number.isFinite(obj[k])||Math.abs(obj[k])>360))throw Error()
 }
 for(let k of ['arm','leg','skull','chest'])if(obj[k]<.6||obj[k]>1.6)throw Error()
 if(obj.focal<12||obj.zoom<10||obj.name.length>60)throw Error()
 for(let k in joints)if(!Array.isArray(obj.pose[k])||obj.pose[k].length!==3||!obj.pose[k].every(n=>Number.isFinite(n)&&Math.abs(n)<=180))throw Error()
 return obj
}
try{if(localStorage.sod02)state=validate(JSON.parse(localStorage.sod02))}catch{}
function remember(){try{localStorage.sod02=JSON.stringify(state)}catch{}}
function checkpoint(){undo.push(JSON.stringify(state));if(undo.length>80)undo.shift();redo=[];historyButtons()}
function historyButtons(){$('back').disabled=!undo.length;$('forward').disabled=!redo.length}
function restore(from,to){if(!from.length)return;freeze();to.push(JSON.stringify(state));state=JSON.parse(from.pop());sync();remember()}
$('back').onclick=()=>restore(undo,redo)
$('forward').onclick=()=>restore(redo,undo)
const baseCam=['yaw','tilt','zoom','pan','lift','focal']
function change(fn){freeze();checkpoint();fn();sync();remember()}
$('home').onclick=()=>change(()=>baseCam.forEach(k=>state[k]=defaults()[k]))
$('restore').onclick=()=>change(()=>{state.pose=full(templates[state.name]||stance);state.name=templates[state.name]?state.name:'Guardia';marked=false})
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
 hero.root.visible=false;foe.root.visible=true
 floor.visible=state.grid&&!clean
 shadow.visible=!clean&&state.tilt>=0
 foe.pose(state.pose,state,0)
 foe.display(state,marked&&!clean?chosen:null)
 camera(-state.yaw,state.tilt,state.focal,state.zoom*Math.min(1,w/h*1.18),.5+state.pan,.5+state.lift)
 engine.render(scene,cam)
}
function resize(){
 w=stage.clientWidth;h=stage.clientHeight
 engine.setPixelRatio(Math.min(devicePixelRatio,2));engine.setSize(w,h,false);render()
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
  else if(parent==='timing')times[key]=n
  else state[key]=n
  refresh();caption();render();remember()
 }
}
for(let [i,name] of ['Flexión','Giro','Inclinación lateral'].entries())slider('angles',name,i,-180,180,1,'°')
for(let [name,key,min,max,unit] of [['Giro','yaw',-180,180,'°'],['Elevación','tilt',-55,75,'°'],['Distancia focal','focal',18,110,' mm'],['Acercamiento','zoom',45,210,' %']])slider('lens',name,key,min,max,1,unit)
for(let [key,name] of Object.entries({chest:'Ancho de hombros',skull:'Cabeza',arm:'Brazos',leg:'Piernas'}))slider('shape',name,key,.75,1.3,.01,' ×')
for(let name in templates)button($('poses'),name,()=>change(()=>{state.name=name;state.pose=full(templates[name]);marked=false}))
for(let [name,angle] of [['Frente',0],['¾',-39],['Perfil',-90],['Espalda',180],['¾ atrás',142],['Otro lado',39]])button($('views'),name,()=>change(()=>{state.yaw=angle;state.pan=state.lift=0}))
function caption(){
 $('caption').textContent=source?$('clip').value:state.name
 $('degrees').textContent=Math.round(state.yaw)+'° giro  /  '+Math.round(state.tilt)+'° elevación'
}
function sync(){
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
 tick=v;state.pose=motion(source,$('clip').selectedIndex,v)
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
   if(sheet)state.pose=motion(source||prev,$('clip').selectedIndex,t)
   render(true)
   c.drawImage(canvas,i%4*width,Math.floor(i/4)*height)
  })
  const filename=sheet?'secuencia-'+$('clip').value+'-'+width+'x'+height:(source?$('clip').value:state.name)
  out.toBlob(b=>{if(b)download(URL.createObjectURL(b),'SOD-'+filename+'.png');else say('Error al exportar')})
 }finally{state.pose=prev;resize()}
}
$('store').onclick=()=>{stop();download(URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'})),'SOD-'+state.name+'.json')}
$('load').onclick=()=>$('file').click()
$('file').onchange=async e=>{
 try{const data=validate(JSON.parse(await e.target.files[0].text()));change(()=>{state=data;marked=false})}
 catch{say('El archivo no contiene una pose válida.')}
 e.target.value=''
}
function pick(e){
 const rect=canvas.getBoundingClientRect()
 ray.setFromCamera({x:(e.clientX-rect.left)/w*2-1,y:1-(e.clientY-rect.top)/h*2},cam)
 return ray.intersectObjects(foe.pieces.filter(m=>{for(let p=m;p&&p!==foe.root;p=p.parent)if(!p.visible)return false;return true}),false)[0]?.object.userData
}
let drag=null
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(battle){if(!match.phase){let p=pick(e);if(p)hit(p.part)}return}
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
// El duelo comparte el esqueleto, pero conserva sus propias cámaras y posturas.
const times={attack:1500,parry:225}
slider('timing','Preparación','attack',750,2300,25,' ms')
slider('timing','Parry','parry',50,450,25,' ms')
const targets=['Cabeza','Torso','Brazo · espada','Brazo · escudo','Pierna derecha','Pierna izquierda']
const hp0=[48,75,36,34,32,32],laneX=[.23,.5,.77]
let hover=-1,dirty=true,custom=null
try{if(localStorage.sodFighter)custom=validate(JSON.parse(localStorage.sodFighter))}catch{}
function setGuard(val){
 custom=val
 try{if(val)localStorage.sodFighter=JSON.stringify(val);else localStorage.removeItem('sodFighter')}catch{}
 reset();dirty=true
}
$('apply').onclick=()=>{stop();setGuard(JSON.parse(JSON.stringify(state)));location.hash='duelo';say('Guardia actualizada · Duelo reiniciado')}
$('defaultGuard').onclick=()=>setGuard(null)
targets.forEach((name,i)=>{
 const b=button($('targets'),'',()=>hit(i))
 b.onmouseenter=()=>{hover=i;dirty=true}
 b.onmouseleave=()=>{hover=-1;dirty=true}
})
function hud(msg){
 const m=match
 $('status').textContent=msg
 $('health').innerHTML='Vida '+m.life+'<small>Turno '+m.turn+'</small>'
 $('weapon').disabled=!!m.phase
 ;[...$('targets').children].forEach((b,i)=>{
  b.innerHTML=targets[i]+'<b>'+m.hp[i]+' / '+hp0[i]+'</b>'
  b.disabled=!!m.phase||!m.hp[i]
 })
 lanes();dirty=true
}
function lanes(){
 const m=match
 ;[...$('lanes').children].forEach((el,i)=>{
  el.style.left=(laneX[i]*100-10)+'%'
  el.classList.toggle('active',i===m.pos)
  el.classList.toggle('danger',m.phase===1&&$('hints').checked&&m.mask.includes(i))
 })
}
$('hints').onchange=lanes
$('weapon').onchange=()=>dirty=true
function reset(){
 match={hp:[...hp0],life:100,turn:1,phase:0,pos:1,from:1,step:-1000,mask:[],bonus:false,action:'',until:0}
 $('defaultGuard').disabled=!custom
 $('customNote').textContent=custom?'Guardia personalizada. El duelo conserva su cámara, espada y escudo.':'Centinela común · Guardia original'
 $('clock').firstElementChild.style.width=0
 hud('Tu turno · Elige un arma y un blanco.')
}
$('reset').onclick=reset
function hit(i){
 const m=match
 if(m.phase||!m.hp[i])return
 let d=[[13,24,24,10,23,23],[21,18,16,34,18,18],[16,25,18,8,16,16]][$('weapon').selectedIndex][i]*(m.bonus?2:1)
 if(i===1&&m.hp[3])d=Math.floor(d*.45)
 m.bonus=false;d=Math.min(d,m.hp[i]);m.hp[i]-=d
 if(!m.hp[0]||!m.hp[1]){m.phase=3;hud('Victoria · R para repetir.');return}
 m.type=m.hp[2]?(m.turn===1?0:Math.floor(Math.random()*4)):0
 m.mask=[[m.pos],[0,1],[1,2],[0,1,2]][m.type]
 m.duration=times.attack+(m.hp[4]&&m.hp[5]?0:450)+(m.hp[2]?0:250)
 m.window=times.parry;m.start=performance.now();m.end=m.start+m.duration;m.phase=1;m.action=''
 hud(targets[i]+' −'+d+'  ·  '+(m.hp[2]?['Estocada','Barrido izquierdo','Barrido derecho','Golpe amplio'][m.type]:'Empujón')+'  ·  Defiéndete')
}
function act(k){
 if(k==='r'){reset();return}
 const m=match,t=performance.now()
 if(m.phase!==1||t>=m.end||t-m.step<160||m.action)return
 if(k==='a'||k==='d'){
  const dest=m.pos+(k==='a'?-1:1)
  if(dest<0||dest>2)return
  m.step=t;m.from=m.pos;m.pos=dest;lanes()
 }
 if(k===' ')m.action='block'
 if(k==='f')m.action=m.end-t<=m.window?'parry':'early'
 if(m.action)hud(({block:'Bloqueando',parry:'Parry preparado',early:'Demasiado pronto'})[m.action])
}
for(let b of $('keys').children)b.onclick=()=>act(b.dataset.key)
function resolve(m){
 const safe=!m.mask.includes(m.pos)&&m.end-m.step>=160
 m.bonus=!safe&&m.action==='parry'
 const d=safe||m.bonus?0:m.action==='block'?5:25
 m.life=Math.max(0,m.life-d);m.turn++;m.phase=m.life?0:3;m.until=m.end+290;m.action=''
 $('clock').firstElementChild.style.width=0
 hud(!m.life?'Derrota · R para repetir.':(safe?'Esquiva':m.bonus?'Parry · Próximo daño ×2':d===5?'Bloqueo −5':'Impacto −25')+'  ·  Tu turno')
}
const basePose=full(stance),baseShape=defaults()
function paintDuel(t){
 const m=match
 if(m.phase===1&&t>=m.end)resolve(m)
 const progress=m.phase===1?clamp((t-m.start)/m.duration,0,1):0
 let frame=m.phase===1?progress*.77:m.until>t?.77+.23*(1-(m.until-t)/290):0
 if(m.phase===1){
  const bar=$('clock').firstElementChild
  bar.style.width=100*progress+'%';bar.style.background=m.end-t<=m.window?'#16835a':'#b44228'
 }
 floor.visible=false;shadow.visible=false
 const step=clamp((t-m.step)/160,0,1),loc=laneX[m.from]+(laneX[m.pos]-laneX[m.from])*step
 hero.root.visible=true;foe.root.visible=false
 let p=m.action==='block'||m.action==='parry'?full(templates.Bloqueo):progress>0&&t-m.start<300?motion(basePose,0,(t-m.start)/300):full(stance)
 p.base[2]=(m.from-m.pos)*Math.sin(step*Math.PI)*12
 if(!m.action&&!(progress>0&&t-m.start<300)){p.ra=[-14,12,-44];p.re=[-55,12,0];p.rw=[4,-50,0]}
 hero.pose(p,baseShape,0)
 hero.display({...baseShape,lines:false,weapon:$('weapon').selectedIndex},null)
 const narrow=Math.min(1,w/h*1.22)
 camera(185+(loc-.5)*65,10,52,39*narrow,loc,.90-.143*narrow)
 engine.render(scene,cam)
 engine.clearDepth()
 hero.root.visible=false;foe.root.visible=true
 const rest=custom?.pose||basePose
 foe.pose(frame?motion(rest,m.type,frame):rest,custom||baseShape,0)
 $('baseShadow').style.top=(52+1.2*narrow)+'%'
 foe.display({...baseShape,plate:state.plate,lines:state.lines},m.phase?null:hover,m.hp)
 camera(40+(loc-.5)*27,5,46,62*narrow,.5,.52-.23*narrow)
 engine.render(scene,cam)
}
function mode(on){
 stop();battle=on;document.querySelector('aside').scrollTop=0;window.scrollTo(0,0);document.body.classList.toggle('battle',on)
 $('fight').classList.toggle('on',on);$('edit').classList.toggle('on',!on)
 $('export').hidden=on;$('export').style.display=on?'none':'flex'
 const colors=$('colors').parentNode
 $('lines').parentNode.hidden=on
 $('grid').parentNode.hidden=on
 ;(on?$('battlePaper'):document.querySelector('.strip.edit')).append(colors)
 if(on&&!match)reset()
 if(on&&match.paused){const elapsed=performance.now()-match.paused;match.start+=elapsed;match.end+=elapsed;match.step+=elapsed;match.paused=0}
 if(!on&&match?.phase===1)match.paused=performance.now()
 resize();sync()
}
$('edit').onclick=()=>{location.hash='editor'}
$('fight').onclick=()=>{location.hash='duelo'}
onhashchange=()=>mode(location.hash==='#duelo')
onkeydown=e=>{
 const k=e.key.toLowerCase()
 if(e.ctrlKey||e.metaKey){if(!battle&&k==='z'){e.preventDefault();$(e.shiftKey?'forward':'back').click()}return}
 if(battle&&['a','d',' ','f','r'].includes(k)){e.preventDefault();if(!e.repeat)act(k)}
}
function loop(now){
 if(battle&&(match.phase===1||match.until>=now||dirty)){dirty=false;render();if(match.until>=now)dirty=true}
 if(!battle&&playing){scrub((tick+Math.min(now-then,100)/2200)%1);then=now}
 requestAnimationFrame(loop)
}
mode(location.hash==='#duelo')
new ResizeObserver(resize).observe(stage)
requestAnimationFrame(loop)
