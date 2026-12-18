// Unidades en metros. El eje +Z mira al frente, +Y hacia arriba.
const rad=Math.PI/180, V=T.Vector3
const joints={
 base:'Cuerpo entero',hip:'Pelvis',rib:'Tórax',head:'Cabeza',
 ra:'Hombro derecho',re:'Codo derecho',rw:'Muñeca derecha',
 la:'Hombro izquierdo',le:'Codo izquierdo',lw:'Muñeca izquierda',
 rt:'Cadera derecha',rk:'Rodilla derecha',rf:'Tobillo derecho',
 lt:'Cadera izquierda',lk:'Rodilla izquierda',lf:'Tobillo izquierdo'
}
const stance={"base":[0,0,0],"hip":[0,4,0],"rib":[10,0,2],"head":[4,29,-2],"ra":[-22,7,-24],"re":[-56,15,4],"rw":[8,-26,0],"la":[-32,3,21],"le":[-40,-12,0],"lw":[0,0,0],"rt":[-14,0,-11],"rk":[23,0,0],"rf":[-9,-10,0],"lt":[-28,18,13],"lk":[33,15,0],"lf":[4,12,0]}
const templates={
 'Guardia':stance,
 'Reposo':{ra:[3,0,-9],la:[-4,0,9],re:[-12,0,0],le:[-10,0,0],rt:[0,0,-6],lt:[0,0,6],rf:[0,-9,0],lf:[0,9,0]},
 'Abierta':{ra:[0,0,-85],la:[0,0,85],rt:[0,0,-7],lt:[0,0,7]},
 'Estocada':{"base":[0,0,0],"hip":[0,17,-3],"rib":[22,30,0],"head":[-17,-14,0],"ra":[-109,-22,-4],"re":[-5,1,0],"rw":[90,-12,0],"la":[20,0,35],"le":[-30,0,0],"lw":[0,0,0],"rt":[-45,0,-14],"rk":[50,0,0],"rf":[-5,0,0],"lt":[20,0,15],"lk":[5,0,0],"lf":[-25,16,0]},
 'Alzada':{"base":[0,0,0],"hip":[0,4,0],"rib":[6,1,0],"head":[11,21,0],"ra":[-141,-15,-24],"re":[-55,0,0],"rw":[-4,0,0],"la":[-27,0,32],"le":[-40,-12,0],"lw":[0,0,0],"rt":[-14,0,-11],"rk":[23,0,0],"rf":[-9,-10,0],"lt":[-9,20,13],"lk":[24,0,0],"lf":[4,12,0]},
 'Bloqueo':{"base":[0,0,0],"hip":[0,4,0],"rib":[16,18,1],"head":[-7,36,-1],"ra":[-10,-35,-34],"re":[-75,0,0],"rw":[-1,9,0],"la":[-56,-22,9],"le":[-42,-5,0],"lw":[0,0,0],"rt":[-25,0,-15],"rk":[54,0,0],"rf":[-29,0,0],"lt":[-51,0,14],"lk":[51,0,0],"lf":[0,12,0]}
}
function full(p){return Object.fromEntries(Object.keys(joints).map(k=>[k,[...(p[k]||[0,0,0])]]))}
function mix(a,b,n){
 let p={}
 for(let k in joints)p[k]=a[k].map((v,i)=>v+(b[k][i]-v)*n)
 return p
}
function motion(start,index,t){
 const wide={...stance,ra:[-35,-28,-76],re:[-22,0,0],rw:[-48,-18,0],rib:[9,-31,-10],head:[-4,44,3]}
 const across={...stance,ra:[-90,57,-8],re:[-19,0,0],rw:[-56,0,0],rib:[14,38,9],la:[7,0,30],head:[-9,-12,0]}
 const ready=[{...stance,ra:[21,0,-25],re:[-105,0,0],rw:[12,0,0],rib:[0,-20,0]},across,wide,templates.Alzada,stance][index]
 const impact=[templates.Estocada,wide,across,{...templates.Estocada,ra:[-86,0,-12],re:[-14,0,0],rw:[93,0,0],rib:[25,12,4]},templates.Bloqueo][index]
 const ease=v=>v*v*(3-2*v)
 if(t<.52)return mix(start,full(ready),ease(t/.52))
 if(t<.77)return mix(full(ready),full(impact),ease((t-.52)/.25))
 return mix(full(impact),start,ease((t-.77)/.23))
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
// Secciones elípticas con radio y centro variables, de abajo hacia arriba.
function rings(rows,n=18){
 const xyz=[],indices=[]
 rows.forEach(([y,w,d,z=0],i)=>{
  for(let j=0;j<n;j++){
   const a=j*Math.PI*2/n
   xyz.push(w*Math.sin(a),y,z+d*Math.cos(a))
   let v=i*n+j,next=i*n+(j+1)%n
   if(i)indices.push(v-n,next-n,v,v,next-n,next)
   if(j>0&&j<n-1&&i===0)indices.push(0,j+1,j)
   if(j>0&&j<n-1&&i===rows.length-1)indices.push(i*n,v,v+1)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
function rig(hero=false){
 const root=new T.Group(),body=group(root),nodes={},pieces=[],axes=[],equipment=[],plates=[]
 const ink=new T.MeshBasicMaterial({color:0x353839,side:T.BackSide})
 const lineMat=new T.LineBasicMaterial({color:0x713c2b})
 const color={clay:hero?0x90b3af:0xe2c9a5,joint:hero?0x526f70:0x957d68,metal:0x7d939a,band:0xad472a,light:0xe3e2d8,wood:0x986848}
 let owner,part
 function bone(name,parent,x,y,z,id){
  owner=name;part=id
  return nodes[name]=group(parent,x,y,z)
 }
 function mesh(parent,geo,x=0,y=0,z=0,type='clay',expand=.004){
  const mat=new T.MeshPhongMaterial({color:color[type],shininess:9,specular:0x181818})
  const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z)
  m.userData={owner,part,type};pieces.push(m)
  const outline=geo.clone(),v=outline.attributes.position,N=outline.attributes.normal
  for(let j=0;j<v.count;j++)v.setXYZ(j,v.getX(j)+expand*N.getX(j),v.getY(j)+expand*N.getY(j),v.getZ(j)+expand*N.getZ(j))
  m.add(new T.Mesh(outline,ink))
  return m
 }
 function oval(p,x,y,z,w,h,d,type){
  return mesh(p,new T.SphereGeometry(1,20,14).scale(w,h,d),x,y,z,type)
 }
 function block(p,x,y,z,w,h,d,type){return mesh(p,new T.BoxGeometry(w,h,d),x,y,z,type,.002)}
 function guide(p,points){
  const ln=new T.Line(new T.BufferGeometry().setFromPoints(points.map(a=>new V(...a))),lineMat)
  p.add(ln);axes.push(ln)
 }
 function hoop(p,y,w,d,z=0){guide(p,Array.from({length:61},(_,i)=>[Math.sin(i*Math.PI/30)*w,y,z+d*Math.cos(i*Math.PI/30)]))}
 const base=bone('base',body,0,0,0,1)
 const hip=bone('hip',base,0,0,0,1)
 mesh(hip,rings([[-.108,.098,.077],[-.052,.161,.104],[.05,.174,.113],[.106,.14,.095]]))
 hoop(hip,.05,.178,.117)
 const rib=bone('rib',hip,0,.092,0,1)
 oval(rib,0,.07,0,.128,.132,.086,'joint')
 const shell=group(rib)
 mesh(shell,rings([[.09,.129,.09],[.17,.154,.108],[.304,.205,.134,.012],[.39,.193,.121,.006],[.444,.135,.094],[.47,.076,.065]]))
 hoop(shell,.304,.21,.139,.012)
 guide(shell,[[0,.09,.096],[0,.17,.114],[0,.305,.154],[0,.39,.135],[0,.445,.101],[0,.47,.071]])
 guide(shell,[[0,.09,-.096],[0,.17,-.114],[0,.305,-.129],[0,.39,-.125],[0,.445,-.101]])
 plates.push(mesh(shell,rings([[.14,.162,.114],[.3,.223,.16,.018],[.4,.212,.14],[.465,.11,.09]],10),0,0,0,'metal'))
 const head=bone('head',rib,0,.46,0,0)
 oval(head,0,.041,0,.063,.083,.062,'joint')
 mesh(head,rings([[.065,.049,.065,.052],[.105,.082,.089,.03],[.173,.097,.116],[.226,.092,.108,-.007],[.265,.069,.088,-.008],[.288,.029,.05,-.01],[.293,.008,.016]]))
 oval(head,0,.151,.114,.018,.029,.019)
 for(let s of [-1,1])oval(head,.094*s,.157,-.004,.013,.027,.02,'joint')
 hoop(head,.176,.102,.121)
 guide(head,[[0,.064,.122],[0,.105,.125],[0,.18,.123],[0,.23,.107],[0,.27,.087],[0,.295,.03],[0,.295,-.028],[0,.268,-.105],[0,.218,-.123],[0,.175,-.124],[0,.11,-.069]])
 for(let [s,k] of [[-1,'r'],[1,'l']]){
  let a=bone(k+'a',rib,s*.224,.38,0,s<0?2:3)
  oval(a,0,0,0,.083,.085,.083,'joint')
  mesh(a,rings([[-.287,.051,.051],[-.195,.069,.075],[-.119,.076,.078],[-.05,.064,.064]]))
  plates.push(oval(a,0,-.01,0,.107,.097,.099,'metal'))
  hoop(a,-.191,.073,.08)
  let e=bone(k+'e',a,0,-.313,0,part)
  oval(e,0,0,0,.056,.056,.056,'joint')
  mesh(e,rings([[-.264,.036,.038],[-.222,.045,.044],[-.098,.066,.065],[-.05,.064,.058],[-.018,.049,.046]]))
  mesh(e,new T.CylinderGeometry(.051,.047,.026,16),0,-.215,0,'band')
  let hand=bone(k+'w',e,0,-.271,0,part)
  oval(hand,0,-.01,0,.039,.04,.039,'joint')
  oval(hand,0,-.078,0,.049,.071,.052)
  oval(hand,-s*.031,-.068,.028,.026,.036,.03)
  if(!hero){
   const knife=equipment[k+'Knife']=group(hand,0,-.075,0)
   block(knife,0,0,-.02,.032,.032,.197,'wood')
   block(knife,0,0,.08,.141,.032,.03,'band')
   const edge=mesh(knife,rings([[0,.035,.012],[.208,.031,.008],[.356,.001,.001]],4),0,0,.094,'light')
   edge.rotation.x=Math.PI/2
   oval(knife,0,0,-.12,.028,.028,.028,'metal')
  }
  if(s<0){
   let sword=group(hand,0,-.075,0);equipment.push(sword)
   block(sword,0,0,-.02,.032,.032,.224,'wood')
   block(sword,0,0,.088,.225,.033,.036,'metal')
   const blade=mesh(sword,rings([[0,.039,.013],[.58,.025,.01],[.705,.001,.001]],4),0,0,.107,'light')
   blade.rotation.x=Math.PI/2
   const mace=group(sword)
   block(mace,0,0,.36,.037,.037,.54,'wood')
   oval(mace,0,0,.65,.088,.088,.108,'metal')
   equipment.blade=blade;equipment.mace=mace
  }else{
   let shield=group(hand,.052,-.09,0);equipment.push(shield)
   mesh(shield,new T.CylinderGeometry(.232,.223,.038,16),0,-.026,0,'metal')
   mesh(shield,new T.CylinderGeometry(.198,.198,.019,16),0,-.05,0,'clay')
   oval(shield,0,-.065,0,.078,.058,.078,'metal')
  }
  let leg=bone(k+'t',hip,s*.116,-.045,0,s<0?4:5)
  oval(leg,0,0,0,.093,.092,.093,'joint')
  mesh(leg,rings([[-.407,.066,.065],[-.34,.078,.083],[-.182,.102,.117,.007],[-.09,.101,.114],[-.043,.085,.09]]))
  hoop(leg,-.182,.106,.122,.007)
  let knee=bone(k+'k',leg,0,-.431,0,part)
  oval(knee,0,0,0,.070,.071,.076,'joint')
  mesh(knee,rings([[-.407,.042,.047],[-.31,.049,.055,-.008],[-.16,.074,.082,-.022],[-.091,.075,.08,-.014],[-.04,.059,.058]]))
  hoop(knee,-.16,.079,.087,-.022)
  let foot=bone(k+'f',knee,0,-.426,0,part)
  oval(foot,0,0,0,.047,.051,.05,'joint')
  mesh(foot,rings([[-.08,.066,.138,.063],[-.045,.069,.138,.063],[.003,.052,.083,.019],[.018,.041,.057,0]],12))
 }
 if(!hero){
  owner='rw';part=2
  const axe=equipment.axe=group(root)
  mesh(axe,new T.CylinderGeometry(.024,.021,20/16,10),0,.23,0,'wood')
  for(const y of [-.37,-.18,.49,.62,.83])mesh(axe,new T.CylinderGeometry(.027,.027,.035,10),0,y,0,'band')
  block(axe,0,.73,0,.122,.156,.092,'metal')
  // Pares de puntos de la raíz y del filo, desde la punta superior al talón.
  const rows=[[.05,.79,.286,.9],[.052,.756,.317,.773],[.054,.716,.31,.64],[.068,.667,.261,.53],[.159,.61,.196,.478]]
  function bevel(first,last,depth,type){
   const pts=[],idx=[]
   for(const [ax,ay,bx,by] of rows){
    for(const z of [-depth,depth])for(const t of [first,last])pts.push(ax+(bx-ax)*t,ay+(by-ay)*t,z)
    const i=pts.length/3-4
    if(i)for(const [u,v] of [[0,1],[1,3],[3,2],[2,0]])idx.push(i-4+u,i-4+v,i+u,i+u,i-4+v,i+v)
   }
   const end=pts.length/3-4
   idx.push(0,2,1,1,2,3,end,end+1,end+2,end+1,end+3,end+2)
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   geo.setIndex(idx);geo.computeVertexNormals()
   mesh(axe,geo,0,0,0,type,.002)
  }
  bevel(0,.8,.028,'metal')
  bevel(.8,1,.017,'light')
  block(axe,-.073,.742,0,.098,.078,.062,'metal')
 }
 function gripAxe(){
  const hand=s=>root.worldToLocal(nodes[s+'w'].localToWorld(new V(0,-.075,0)))
  const a=hand('l'),b=hand('r'),axis=b.clone().sub(a)
  if(axis.lengthSq()<.00001)axis.set(0,1,0)
  axis.normalize()
  const side=new V().crossVectors(axis,new V(0,0,1))
  if(side.lengthSq()<.001)side.crossVectors(axis,new V(0,1,0))
  side.normalize().negate()
  const normal=new V().crossVectors(side,axis)
  equipment.axe.position.lerpVectors(a,b,.5)
  equipment.axe.quaternion.setFromRotationMatrix(equipment.axe.matrix.makeBasis(side,axis,normal))
 }
 function pose(p,shape,yaw,damage){
  root.rotation.y=yaw*rad
  for(let k in nodes){let [x,y,z]=p[k];nodes[k].rotation.set(x*rad,y*rad,z*rad,'YXZ')}
  shell.scale.x=shape.chest;head.scale.setScalar(shape.skull)
  for(let s of ['l','r']){
   nodes[s+'a'].position.x=(s==='l'?1:-1)*.224*shape.chest
   nodes[s+'a'].scale.setScalar(shape.arm)
   nodes[s+'t'].scale.setScalar(shape.leg)
  }
  body.position.y=0;body.updateWorldMatrix(true,true)
  let low=Infinity
  for(let s of ['l','r'].filter(s=>!damage||damage[s==='r'?4:5]>0))for(let z of [-.063,.19])for(let x of [-.04,.04]){
   const pt=nodes[s+'f'].localToWorld(new V(x,-.08,z))
   low=Math.min(low,pt.y)
  }
  body.position.y=Number.isFinite(low)?-low:.26
 }
 const flat=new T.MeshBasicMaterial({color:0xf8f6ed}),solid=new T.MeshBasicMaterial({color:0x25292b})
 pieces.forEach(m=>m.original=m.material)
 function display(opt,select,damage){
  // Ocultar el árbol entero retira también el arma, las guías y el contorno.
  for(const [joint,index] of [['head',0],['ra',2],['la',3],['rt',4],['lt',5]])nodes[joint].visible=!damage||damage[index]>0
  const kit=opt.enemy||'centinela'
  const right=!damage||damage[2]>0,left=!damage||damage[3]>0
  equipment[0].visible=kit==='centinela'&&opt.armed&&right
  equipment[1].visible=kit==='centinela'&&opt.shield&&left
  if(!hero){
   equipment.rKnife.visible=kit==='duelista'&&opt.armed&&right
   equipment.lKnife.visible=kit==='duelista'&&opt.shield&&left
   equipment.axe.visible=kit==='verdugo'&&opt.armed&&right&&left
   if(equipment.axe.visible)gripAxe()
  }
  const tint=kit==='verdugo'?0xc69677:kit==='duelista'?0xb3afc3:color.clay
  equipment.mace.visible=opt.weapon===1;equipment.blade.visible=opt.weapon!==1
  equipment.blade.scale.x=opt.weapon===2?.38:1
  axes.forEach(l=>l.visible=opt.lines&&opt.style!==2)
  plates.forEach(m=>m.visible=opt.plate)
  pieces.forEach(m=>{
   const {owner,part,type}=m.userData
   m.material=opt.style===1?flat:opt.style===2?solid:m.original
   m.children[0].visible=opt.style!==2
   m.original.color.set(damage&&!damage[part]?0x9e5649:type==='clay'?tint:color[type])
   m.original.emissive.set(select===owner||select===part?0x6d300e:0)
   if(opt.charged&&(m===equipment.blade||m.parent===equipment.mace||m.parent===equipment[0])){
    m.original.color.setHex(0xe7c98e)
    m.original.emissive.setHex(0xb76516)
   }
  })
 }
 return {root,nodes,pose,display,pieces,equipment}
}

// Poses de referencia para el hacha a dos manos.
const axeGrips={
 guard:{"ra":[-13,21,-32],"re":[-101,0,0],"rw":[0,0,0],"la":[-5,-44,20],"le":[-61,0,0],"lw":[0,0,0]},
 high:{"ra":[-50,26,-61],"re":[-96,0,0],"rw":[0,0,0],"la":[-47,-54,50],"le":[-71,0,0],"lw":[0,0,0]},
 low:{"ra":[-21,40,-28],"re":[-39,0,0],"rw":[0,0,0],"la":[0,-35,23],"le":[-82,0,0],"lw":[0,0,0]},
 left:{"ra":[-5,-12,-35],"re":[-106,0,0],"rw":[0,0,0],"la":[-37,-56,27],"le":[-50,0,0],"lw":[0,0,0]},
 right:{"ra":[-39,52,-35],"re":[-52,0,0],"rw":[0,0,0],"la":[-5,-2,34],"le":[-96,0,0],"lw":[0,0,0]},
 block:{"ra":[-24,21,-37],"re":[-100,0,0],"rw":[0,0,0],"la":[-20,-30,32],"le":[-100,0,0],"lw":[0,0,0]},
}
function guardPose(id){
 if(id==='verdugo')return full({...stance,...axeGrips.guard,rib:[8,11,0],head:[-2,14,0],rt:[-19,0,-18],lt:[-27,10,21]})
 if(id==='duelista')return full({...stance,hip:[-2,-19,3],rib:[16,13,3],head:[-3,40,-6],
  ra:[-26,8,-43],re:[-52,1,5],rw:[24,-36,0],la:[-23,6,49],le:[-79,-14,5],lw:[10,82,0],
  rt:[-16,0,-23],rk:[32,0,0],lt:[-46,18,19],lk:[59,0,0]})
 return full(stance)
}
function attackMotion(id,start,clip,t){
 if(id==='centinela')return motion(start,clip,t)
 let ready,impact
 if(id==='verdugo'){
  const grip=(key,rib)=>full({...start,...axeGrips[key],rib})
  const left=grip('left',[3,-22,8]),right=grip('right',[13,39,-6])
  ready=[grip('high',[-5,8,6]),right,left,grip('left',[-5,-34,3]),start][clip]
  impact=[grip('low',[26,18,0]),left,right,grip('right',[18,49,-5]),grip('block',[10,18,3])][clip]
 }else{
  const blade=(side,arm,elbow,wrist,rib)=>full({...start,[side+'a']:arm,[side+'e']:elbow,[side+'w']:wrist,rib})
  const r=blade('r',[-17,-17,-66],[-45,0,0],[12,-22,0],[11,-22,-5])
  const l=blade('l',[-19,8,63],[-43,0,0],[17,14,0],[9,42,7])
  ready=[r,r,l,l,start][clip]
  impact=[
   blade('r',[-91,19,-11],[-12,0,0],[87,14,0],[26,30,5]),
   blade('r',[-82,50,-4],[-24,0,0],[29,19,0],[20,42,5]),
   blade('l',[-82,-46,4],[-24,0,0],[29,-19,0],[20,-16,-5]),
   blade('l',[-91,-19,11],[-12,0,0],[87,-14,0],[26,-5,-5]),
   full({...start,ra:[-55,15,-13],la:[-55,-15,13],re:[-66,18,0],le:[-66,-18,0]})
  ][clip]
 }
 const ease=v=>v*v*(3-2*v)
 if(t<.52)return mix(start,ready,ease(t/.52))
 if(t<.77)return mix(ready,impact,ease((t-.52)/.25))
 return mix(impact,start,ease((t-.77)/.23))
}
