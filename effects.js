'use strict'
// Sonidos de una sola ejecución, sin descargas ni muestras de terceros.
function makeSounds(){
  const rate=44100,bank={}
  let seed=439,buffer
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
  function begin(length){buffer=new Float32Array(Math.ceil(rate*length))}
  // Resonancias de metal, graves de impacto y caída rápida de frecuencia.
  function strike(hz,tail,gain,drop=0,delay=0){
    let phase=0
    for(let i=0,at=Math.round(delay*rate);at<buffer.length;i++,at++){
      let t=i/rate
      phase+=2*Math.PI*(hz+drop*Math.exp(-75*t))/rate
      buffer[at]+=gain*Math.sin(phase)*Math.min(1,t*1050)*Math.exp(-t/tail)
    }
  }
  function metal(hz,tail,gain){
    ;[1,1.41,2.29,3.84,4.93,6.15].forEach((f,i)=>strike(f*hz,tail/(1+i*.27),gain/(1+i*.32),3,.001*i))
  }
  // Ruido de banda limitada con filtro de dos polos de frecuencia variable.
  function hiss(from,to,seconds,gain,delay=0,attack=.04){
    let lo=0,bp=0
    for(let i=0,at=Math.round(delay*rate);at<buffer.length&&i<rate*seconds;i++,at++){
      const t=i/(rate*seconds),f=2*Math.sin(Math.PI*(from+(to-from)*t)/rate)
      lo+=f*bp;bp+=f*(rand()-lo-.52*bp)
      const envelope=t<attack?t/attack:Math.pow(1-(t-attack)/(1-attack),2.2)
      buffer[at]+=bp*envelope*gain
    }
  }
  function save(key,peak){
    const m=buffer.reduce((x,y)=>Math.max(x,Math.abs(y)),.001)
    for(let i=0;i<buffer.length;i++)buffer[i]*=peak/m*Math.min(1,(buffer.length-i)/550)
    bank[key]=buffer
  }
  begin(.29);hiss(2000,225,.28,1,0,.41);hiss(4200,810,.19,.41,.05,.38);save('slash',.36)
  begin(.26);hiss(3600,940,.195,.7,0,.46);hiss(960,310,.21,1,0,.42);save('thrust',.34)
  begin(.35);hiss(880,110,.32,1,0,.5);hiss(1800,380,.29,.27,0,.43);save('swing',.39)
  begin(.30);hiss(2700,620,.29,1,0,.1);hiss(5200,2200,.16,.33,.07,.22);save('miss',.32)
  begin(.25);hiss(700,170,.19,1);hiss(2700,770,.18,.38,.05);strike(88,.042,.31,77,.06);save('step',.43)
  begin(.31);strike(82,.069,.94,142);strike(139,.036,.40,262);hiss(1100,185,.19,1);hiss(4900,980,.066,.68);save('impact',.78)
  begin(.37);strike(92,.066,.8,170);metal(430,.09,.16);hiss(3250,330,.16,1);save('cut',.73)
  begin(.38);hiss(5500,630,.16,.89);strike(125,.041,.68,173);metal(950,.072,.15);save('pierce',.65)
  begin(.52);strike(123,.062,.94,130);metal(328,.136,.24);hiss(2300,460,.15,1.2);save('block',.76)
  begin(.94);metal(884,.25,.38);metal(1246,.12,.16);strike(213,.04,.56,190);hiss(4700,1550,.087,.93);save('parry',.67)
  begin(.73);hiss(2050,180,.36,1);metal(261,.112,.18);strike(70,.07,.92,148);strike(120,.06,.38,81,.135);hiss(2600,590,.25,.66,.135);save('break',.85)
  begin(.44);strike(56,.093,1,160);hiss(2500,190,.19,1.2);strike(156,.051,.47,92);save('hurt',.81)
  begin(.38);hiss(1270,410,.25,.73,0,.26);hiss(4700,950,.18,.27,.12);metal(660,.055,.065);save('rustle',.24)
  return {bank,rate}
}
function soundSystem(){
 let audio,bus,clips={},muted=false,level=55,count=0
 const mute=document.getElementById('mute'),volume=document.getElementById('volume')
 try{
  const saved=JSON.parse(localStorage.sodSound)
  if(Number.isFinite(saved.level)&&saved.level>=0&&saved.level<=100){level=saved.level;muted=!!saved.muted}
 }catch{}
 function update(){
  const quiet=muted||level===0
  mute.setAttribute('aria-pressed',String(!quiet))
  mute.querySelector('span').textContent=quiet?'Silencio':'Sonido'
  document.getElementById('waves').setAttribute('d',quiet?'M13 7l5 6m0-6-5 6':'M13 7q3 3 0 6M16 4q5 6 0 12')
  volume.value=level
  if(bus)bus.gain.setTargetAtTime(quiet?0:.84*Math.pow(level/100,1.24),audio.currentTime,.008)
  try{localStorage.sodSound=JSON.stringify({level,muted})}catch{}
 }
 function unlock(){
  if(muted||!level)return
  try{
   if(!audio){
    const Context=window.AudioContext||window.webkitAudioContext
    audio=new Context({latencyHint:'interactive'})
    bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
    update()
    const {bank,rate}=makeSounds()
    for(const name in bank){
     const b=audio.createBuffer(1,bank[name].length,rate);b.copyToChannel(bank[name],0);clips[name]=b
    }
   }
   if(audio.state==='suspended')audio.resume().catch(()=>{})
  }catch{muted=true;update();say('Audio no disponible en este navegador. Puedes seguir jugando.')}
 }
 function play(name,pan=0,volume=1){
  if(!audio||muted||!level||!clips[name])return
  const source=audio.createBufferSource(),gain=audio.createGain()
  source.buffer=clips[name];source.playbackRate.value=[1,1.027,.974,1.013][count++%4]
  gain.gain.value=volume;source.connect(gain)
  if(audio.createStereoPanner){
   const stereo=audio.createStereoPanner()
   stereo.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(stereo);stereo.connect(bus)
  }else gain.connect(bus)
  source.start()
 }
 function toggle(){
  muted=!(muted||!level);if(!level)level=55
  update();unlock();play('rustle')
 }
 mute.onclick=toggle
 volume.oninput=()=>{level=+volume.value;muted=false;update();unlock()}
 volume.onchange=()=>play('block',0,.65)
 document.getElementById('demoSound').onclick=()=>{
  if(muted||!level){say('Activa el sonido con M para probarlo.');return}
  unlock();play('parry')
 }
 update()
 return {play,unlock,toggle,settings:()=>({level,muted}),configure:s=>{level=s.level;muted=s.muted;update()}}
}

function visualSystem(layer){
 const g=layer.getContext('2d')
 let bursts=[],W,H,blank=true
 function resize(width,height){
  W=width;H=height
  const scale=Math.min(2,devicePixelRatio)
  layer.width=W*scale;layer.height=H*scale
  g.setTransform(scale,0,0,scale,0,0)
 }
 function clear(){g.clearRect(0,0,W,H);bursts=[];blank=true}
 function burst(kind,point,time,side=1){
  if(!document.getElementById('particles').checked)return
  bursts.push({kind,point,time,side})
 }
 function draw(now){
  if(!document.getElementById('particles').checked){if(!blank)clear();return}
  if(blank&&!bursts.length)return
  g.clearRect(0,0,W,H)
  bursts=bursts.filter(b=>now-b.time<510)
  blank=!bursts.length
  for(const {kind,point,time,side} of bursts){
   const t=Math.min(1,Math.max(0,(now-time)/510)),x=W*point[0],y=H*point[1]
   const parry=kind==='parry',heavy=kind==='break'||kind==='impact',air=kind==='miss'||kind==='dodge'
   const size=Math.min(W,H)/600
   g.save();g.translate(x,y);g.scale(size*side,size);g.lineCap='round'
   if(kind==='hurt'){
    const gradient=g.createRadialGradient(0,0,20,0,0,110)
    gradient.addColorStop(0,'#b83617ad');gradient.addColorStop(1,'#b8361700')
    g.fillStyle=gradient;g.globalAlpha=(1-t)**2;g.fillRect(-112,-112,224,224)
   }
   // Las líneas paralelas se distinguen del abanico de chispas de un impacto.
   if(air||kind==='cut'||kind==='pierce'){
    g.save()
    g.rotate(kind==='pierce'?-.95:kind==='dodge'?0:-.56)
    for(let j=0;j<(air?3:1);j++){
     const dx=128*t-79-j*16,dy=j*9
     g.beginPath();g.moveTo(dx,dy+6);g.quadraticCurveTo(dx+59,dy-10,dx+118-j*9,dy+6)
     g.strokeStyle=air?'#5a7884':'#863b2c';g.lineWidth=4-j
     g.globalAlpha=(1-t)**2;g.stroke();g.strokeStyle='#fff9d6';g.lineWidth=2-j*.5;g.stroke()
    }
    g.restore()
   }
   if(!air){
    const color=parry?'#006765':kind==='hurt'?'#982f24':kind==='block'?'#4a5d6d':'#b45a20'
    g.globalAlpha=Math.max(0,1-1.65*t)
    g.strokeStyle=color;g.lineWidth=2
    g.beginPath();g.arc(0,0,4+(parry?62:heavy?43:28)*Math.sqrt(t),0,Math.PI*2);g.stroke()
    for(let j=0;j<(parry?22:heavy?16:10);j++){
     const a=j*2.399+time*.001,dx=Math.cos(a),dy=Math.sin(a)
     const r=(18+((j*19)%39))*(parry?1.65:1)*(1-Math.pow(1-t,3)),fall=t*t*41
     const tip=r+3+(1-t)*((j%4)*4+4)
     g.globalAlpha=(1-t)**1.5;g.strokeStyle=color;g.lineWidth=3.6
     g.beginPath();g.moveTo(dx*r,dy*r+fall);g.lineTo(dx*tip,dy*tip+fall);g.stroke()
     g.lineWidth=1.9;g.strokeStyle=parry?'#dcfffa':'#fff2b8';g.stroke()
    }
   }
   g.restore()
  }
 }
 function delay(ms){for(const burst of bursts)burst.time+=ms}
 return {resize,burst,clear,draw,delay}
}
