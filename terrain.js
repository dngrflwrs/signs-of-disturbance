// Plano cenital en unidades de mapa. Dibujo y colisiones usan las mismas medidas.
function buildTerrain(){
 const width=1500,height=1120
 const water=y=>889+39*Math.sin(y/93)+18*Math.sin(y/48)
 const bank=y=>64+11*Math.cos(y/62)
 const bridge=[730,534,264,76]
 const walls=[
  [510,170,165,24],[721,170,130,24],[510,194,22,96],[829,194,22,116],
  [510,324,22,63],[532,365,78,22],[731,365,89,22],[808,348,22,39],
  [579,231,30,30],[757,231,30,30],[579,301,30,30],[757,301,30,30],
  [220,457,24,153],[244,457,65,22],[378,457,62,22],[420,479,20,45],
  [220,610,84,20],[378,610,62,20],[420,580,20,30],
  [1050,342,172,22],[1200,364,22,121],[1135,462,65,23],
  [1056,674,26,26],[1150,674,26,26],[1056,766,26,26],[1150,766,26,26],
  [430,814,130,23],[430,837,22,105],[430,942,90,22],[636,907,24,58],[552,942,84,23]
 ]
 const trees=[]
 let seed=7021
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const clusters=[
  [140,240,140,155,24],[355,173,112,130,12],[582,74,141,52,9],[94,534,72,154,13],
  [397,349,69,58,4],[530,496,49,49,3],[141,800,130,150,18],[338,819,83,93,7],
  [541,707,54,40,3],[783,807,50,114,5],[658,1037,120,44,5],
  [1194,131,178,111,15],[1097,271,76,38,5],[1372,506,78,236,16],
  [1323,915,135,108,10],[1111,973,95,88,7],[268,1021,98,69,8]
 ]
 for(const [cx,cy,rx,ry,n] of clusters){
  for(let j=0,made=0;j<n*15&&made<n;j++){
   const x=cx+rx*(2*rnd()-1),y=cy+ry*(2*rnd()-1),r=25+rnd()*22
   if(trees.some(t=>Math.hypot(x-t.x,y-t.y)<(r+t.r)*.79)||Math.abs(x-water(y))<bank(y)+r+5)continue
   trees.push({x,y,r});made++
  }
 }
 const inside=(x,y,[a,b,w,h],pad=0)=>x>=a-pad&&x<=a+w+pad&&y>=b-pad&&y<=b+h+pad
 function blocked(x,y){
  if(x<14||x>width-14||y<14||y>height-14)return true
  if(Math.abs(x-water(y))<bank(y)+9&&!(y>bridge[1]+11&&y<bridge[1]+bridge[3]-11))return true
  return walls.some(w=>inside(x,y,w,10))||trees.some(t=>(x-t.x)**2+(y-t.y)**2<(t.r*.68+10)**2)
 }
 const sheet=document.createElement('canvas'),g=sheet.getContext('2d',{alpha:false})
 sheet.width=width*2;sheet.height=height*2;g.scale(2,2)
 function shape(points,fill,edge,lw=1){
  g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}
  if(edge){g.lineWidth=lw;g.strokeStyle=edge;g.stroke()}
 }
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function line(x,y,w,h,color){shape([[x,y],[x+w,y+h]],null,color)}
 function label(s,x,y,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.textAlign='center';g.fillStyle='#504939a6'
  g.font='italic 17px Georgia';g.fillText(s,0,0);g.restore()
 }
 rect(0,0,width,height,'#dfdfc9')
 for(const [x,y,r] of [[77,184,360],[342,272,169],[118,887,366],[529,535,96],[774,774,120],[1282,380,267],[1155,1001,193]]){
  const pts=Array.from({length:24},(_,i)=>{const a=Math.PI*i/12;return [Math.cos(a)*(rnd()*.26+.8)*r,Math.sin(a)*(rnd()*.26+.8)*r]})
  for(let j=0;j<4;j++)shape(pts.map(([a,b])=>[x+a*(1.14-j*.08),y+b*(1.14-j*.08)]),j===2?'#c6cdb3':null,'#8c997445')
 }
 g.lineCap='round'
 for(const d of ['M624 1130 Q535 946 652 692 T665 361 Q680 250 702 0','M-30 697 Q210 670 332 537 Q350 455 283 356 Q343 420 525 584 Q600 627 673 591 Q711 566 799 571 L987 571 Q1114 568 1182 549 T1510 605','M1089 569 Q1108 715 1118 816 T1075 1130','M1209 555 Q1330 407 1179 304 T1279 -30']){
  for(const [c,l] of [['#d1cbb0',70],['#f0e6cc',67],['#eadfc5',51]]){
   g.strokeStyle=c;g.lineWidth=l;g.stroke(new Path2D(d))
  }
 }
 g.lineCap='butt'
 for(let i=0;i<8300;i++){
  const x=rnd()*width,y=rnd()*height
  line(x,y,rnd()*3+1,rnd()-.5,i%2?'#918d7144':'#fffced94')
  if(i%33===0)for(const dx of [-3,0,3])line(x+dx,y,dx*.55,-rnd()*5-3,'#84896677')
 }
 function edge(side,pad){return Array.from({length:225},(_,i)=>[water(i*5)+side*(bank(i*5)+pad),i*5])}
 for(const [pad,color] of [[19,'#d4c9a7'],[17,'#f0e4c7'],[3,'#809c94'],[0,'#accac1'],[-7,'#90b4ae'],[-21,'#83a9a6']]){
  shape([...edge(-1,pad),...edge(1,pad).reverse()],color)
 }
 for(const k of [-1,1])for(const pad of [12,-4,-16,-32])shape(edge(k,pad),null,pad>0?'#a5936f88':'#ebf5db99',1.1)
 for(let i=0;i<320;i++){
  const y=rnd()*height,x=water(y)+(rnd()-.5)*bank(y)*1.62
  line(x,y,4+rnd()*14,0,'#e2f2de99')
 }
 for(let i=0;i<62;i++){
  const y=rnd()*height,x=water(y)+(bank(y)+6)*(i%2?1:-1),r=rnd()*8+3
  shape([[x-r,y],[x,y-r*.8],[x+r,y-3],[x+.6*r,y+r],[x-r*.7,y+r*.6]],'#b6b6a0','#858d7c')
  line(x-r,y,1.6*r,0,'#f0ebd5')
 }
 for(let x=0;x<width;x+=48)for(let y=0;y<height;y+=48){
  line(x-3,y,6,0,'#53625336');line(x,y-3,0,6,'#53625336')
 }
 const [bx,by,bw,bh]=bridge
 rect(bx+6,by+7,bw,bh,'#3744324a')
 rect(bx,by,bw,bh,'#685b47')
 for(let i=0;i<22;i++){
  rect(bx+12*i+1,by+1,11,bh-2,i%3?'#cfad81':'#e2c59a')
  rect(bx+12*i+1,by+1,2,bh-2,'#f6e3bd')
 }
 for(const yy of [by+3,by+bh-6]){
  rect(bx,yy,bw,4,'#876747')
  for(let x=bx;x<=bx+bw;x+=44){
   rect(x-5,yy-4,11,12,'#514d3d');rect(x-4,yy-3,9,8,'#e7cd9e')
  }
 }
 for(const [x,y,w,h] of walls){
  const a=x+w,b=y+h
  shape([[x,y],[a,y],[a+12,y+16],[a+12,b+16],[x+12,b+16],[x,b]],'#534f413c')
  rect(x,y,w,h,'#5b5a50');rect(x+1,y+1,w-2,h-2,'#b0aa97')
  shape([[x+1,y+1],[a-1,y+1],[a-4,y+5],[x+5,y+5],[x+5,b-5],[x+1,b-1]],'#f6f1df')
  shape([[a-1,y+1],[a-1,b-1],[x+1,b-1],[x+5,b-5],[a-5,b-5],[a-5,y+5]],'#878576')
  rect(x+5,y+5,w-10,h-10,'#d3cebc')
  if(w>h)for(let i=30;i<w-5;i+=30)line(x+i,y,0,h,'#706d60')
  if(h>w)for(let i=30;i<h-5;i+=30)line(x,y+i,w,0,'#706d60')
 }
 // Mantener despejado el rectángulo del Centinela sin cambiar la semilla del bosque.
 for(let i=trees.length-1;i>=0;i--){
  const {x,y,r}=trees[i]
  if(Math.hypot(Math.max(0,Math.abs(x-364)-54),Math.max(0,Math.abs(y-392)-18))<r+10)trees.splice(i,1)
 }
 trees.sort((a,b)=>a.y-b.y)
 for(const {x,y,r} of trees){
  const phase=rnd()*2
  const ring=(f,dx,dy)=>Array.from({length:9},(_,i)=>{
   const a=phase+2*Math.PI*i/9
   return [x+dx+r*f*Math.cos(a),y+dy+r*f*Math.sin(a)]
  })
  shape(ring(.98,13,18),'#42574038')
  shape(ring(1,0,2),'#667967','#44594d',1.5)
  const base=ring(1,0,0),tip=[x-.19*r,y-.21*r],shade=rnd()<.4
  const tones=shade?['#587566','#688571','#809781','#9ea989','#a6b393']:['#708664','#839972','#9fab7d','#b1bb8e','#c1c99b']
  for(let i=0;i<9;i++){
   const a=phase+2*Math.PI*(i+.5)/9
   shape([base[i],base[(i+1)%9],tip],tones[Math.round(2-2*Math.cos(a-.85))],'#465d4a70',.8)
  }
  shape(ring(.64,-r*.07,-r*.08),'#ebf5d418','#48634869',.85)
 }
 label('Patio de guardia',677,138);label('Vado del norte',1076,615)
 label('El aljibe',331,654);label('Camino de la sal',686,818,-1.32)
 return {sheet,width,height,blocked,inside}
}
