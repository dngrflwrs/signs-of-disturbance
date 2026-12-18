// Maniquí de la Hiladora. Cada pata se puede seleccionar desde cualquiera de sus segmentos.
function spiderRig(){
 const root=new T.Group(),parts=[],pieces=[],centres=[],legs=[]
 const ink=new T.MeshBasicMaterial({color:0x2d3031,side:T.BackSide})
 const shell=0x847588,leg=0xb29b9b,knuckle=0x635263,acid=0xa7b950
 function part(i,x,y,z){
  const p=parts[i]=group(root,x,y,z)
  p.userData.part=i
  return p
 }
 function piece(p,i,geometry,color,x=0,y=0,z=0){
  const m=new T.Mesh(geometry,new T.MeshPhongMaterial({color,shininess:14}))
  m.position.set(x,y,z);m.userData.part=i;p.add(m);pieces.push(m)
  const line=new T.Mesh(geometry,ink)
  line.scale.set(1.035,1.035,1.035);m.add(line)
  return m
 }
 function bulb(p,i,x,y,z,w,h,d,c){
  return piece(p,i,new T.SphereGeometry(1,16,12).scale(w,h,d),c,x,y,z)
 }
 function rod(p,i,a,b,ra,rb,color){
  const d=b.clone().sub(a)
  const m=piece(p,i,new T.CylinderGeometry(rb,ra,d.length(),10),color)
  m.position.lerpVectors(a,b,.5)
  m.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize())
  return m
 }
 const body=part(1,0,.68,0)
 centres[1]=bulb(body,1,0,.14,-.35,.51,.49,.64,shell)
 bulb(body,1,0,.02,.30,.41,.32,.43,knuckle)
 for(const sign of [-1,1]){
  for(let j=0;j<3;j++)bulb(body,1,sign*(.085+j*.087),.112+j*.024,.686-.048*j,.052,.056,.042,0xf2c780)
  rod(body,1,new V(sign*.14,-.05,.62),new V(sign*.09,-.27,.78),.072,.009,0xeee1c4)
 }
 const sac=part(0,0,1.16,-.36)
 rod(sac,0,new V(),new V(.025,.34,.07),.105,.072,knuckle)
 rod(sac,0,new V(.025,.34,.07),new V(.02,.48,.37),.072,.108,knuckle)
 centres[0]=bulb(sac,0,.02,.46,.44,.174,.182,.24,acid)
 rod(sac,0,new V(.02,.46,.56),new V(.02,.42,.79),.115,.052,0x505d35)
 bulb(sac,0,.02,.42,.79,.042,.041,.022,0x232918)
 for(let i=2;i<10;i++){
  const sign=i<6?-1:1,k=(i-2)%4
  const p=part(i,sign*.235,.69,.395-k*.236)
  const a=new V(),b=new V(sign*[.43,.65,.65,.42][k],.34+.08*k,[.48,.2,-.12,-.54][k])
  const c=new V(sign*[.68,1.04,1.06,.72][k],-.24,[.79,.35,-.23,-.91][k])
  const foot=new V(c.x+sign*.12,-.69,c.z+.08)
  rod(p,i,a,b,.082,.059,leg);centres[i]=bulb(p,i,b.x,b.y,b.z,.087,.088,.087,knuckle)
  rod(p,i,b,c,.067,.039,leg);bulb(p,i,c.x,c.y,c.z,.05,.05,.05,knuckle)
  rod(p,i,c,foot,.044,.006,knuckle)
  legs.push(p)
 }
 const drop=new T.Mesh(new T.SphereGeometry(.075,12,9),new T.MeshBasicMaterial({color:0x92b422}))
 root.add(drop)
 function pose(m,t,selected){
  const count=legCount(m.hp),open=exposed(m)
  const ready=m.phase===defend&&!m.cued, impact=m.phase===defend&&m.cued||m.until>t
  const a=impact?1:0
  const strike=m.sequence?.[m.index]
  const force=m.impact?Math.max(0,1-(t-m.impact.time)/240):0
  const lowered=(open?.16:0)+.035*(8-count)
  for(let i=0;i<parts.length;i++)parts[i].visible=m.hp[i]>0||i===1
  body.position.y=.68-lowered-(m.hp[1]?0:.19)
  body.rotation.z=open?.18:0
  sac.position.y=1.16-lowered
  sac.rotation.x=(open?.45:0)+(m.type===5?.68*a**4-(ready?.20:0):0)
  sac.rotation.z=open?-.49:0
  centres[0].material.color.setHex(open?0xffbf4b:acid)
  for(const p of legs){
   const active=p.userData.part===strike?.leg
   p.position.y=.69-lowered
   p.rotation.x=active?(ready?-.65:a*.5):0
   p.rotation.z=(p.userData.part<6?-1:1)*(lowered*.8+(active?(ready?.49:-a*.3):0))
  }
  drop.visible=m.type===5&&a>.72&&m.hp[0]>0
  if(drop.visible){
   const u=m.phase===defend?1-(m.end-t)/m.window:1
   drop.position.set((m.mask[0]-1)*u*1.28,1.55-lowered-1.4*u+.15*Math.sin(u*Math.PI),.54+u*1.16)
  }
  root.position.z=0
  for(const mesh of pieces){
   const i=mesh.userData.part
   mesh.material.emissive.setHex(i===selected?0x6d300e:0)
   if(force&&m.impact.index===i&&$('particles').checked)mesh.material.emissive.setRGB(.5*force,.19*force,.04*force)
  }
 }
 return {root,pieces,pose,centres}
}
