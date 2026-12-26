extends Node2D

signal finished(outcome: String, condition)
const Rules = preload("res://combat/rules.gd")
const Figures = preload("res://combat/figures.gd")
const LANES = Figures.LANES
const INK = Color("0a191c")
const BONE = Color("f7ebce")
const GOLD = Color("f6c477")
const SEA = Color("9ce3cb")
const GREY = Color("9eb3ac")
const BLOOD = Color("fb8d71")
const DARK = Color("081518e6")
enum Phase { AIM, SWING, DEFEND, IMPACT, END }
var m := Rules.new()
var art := Figures.new()
var book := SystemFont.new()
var mono := SystemFont.new()
var phase := Phase.AIM
var zone := 2
var clock := 0.0
var step_left := 0.0
var from_lane := 1
var paused := false
var coat := Color("395867")
var reduced := false
var note := ""
var note_left := 0.0
var support := false
var cue := false

func _ready():
	mono.font_names = PackedStringArray(["Menlo","Liberation Mono","DejaVu Sans Mono"])
	book.font_names = PackedStringArray(["Georgia","Charter","Liberation Serif","DejaVu Serif"])
	set_process(false)

func enter(run,still:bool):
	m=Rules.new()
	m.hero.restore(run.body.snapshot())
	coat=Color(run.host().coat)
	reduced=still
	step_left=0.0
	zone=2
	paused=false
	support=false
	phase=Phase.AIM
	clock=0.0
	visible=true
	set_process(true)
	notify("Un brazo basta para que suelte el hacha.",3.3)

func leave():
	set_process(false)
	$Impacto.stop()
	hide()
	finished.emit(m.outcome,m.hero)

func notify(line:String,duration:=2.6):
	note=line
	note_left=duration
	queue_redraw()

func choose(cmd:String):
	if phase!=Phase.AIM: return
	support=cmd!="attack"
	if support:
		if not m.support(cmd):
			notify({"talk":"Ya intentaste negociar.","bandage":"No puedes vendarte ahora.","tonic":"No puedes usar el tónico ahora."}[cmd])
			return
		notify(m.report)
	else:
		if not m.hp[zone]: return
		m.attack(zone)
		note_left=0
	phase=Phase.SWING
	clock=0.0

func target(direction:int):
	for i in 6:
		zone=posmod(zone+direction,6)
		if m.hp[zone]: break

func defend(cmd:String):
	if phase!=Phase.DEFEND or m.action!="" or step_left>0.0: return
	if cmd in ["west","east"]:
		if not m.movable(): return
		var dest:=m.lane+(1 if cmd=="east" else -1)
		if dest<0 or dest>2: return
		from_lane=m.lane
		m.lane=dest
		step_left=m.step_time()
	else:
		m.defend(cmd,m.duration-clock)
		if m.action=="early": notify("Demasiado pronto. Has perdido la guardia.",1.2)

func toggle_pause():
	paused=not paused
	queue_redraw()

func handle(event:InputEvent):
	if event is InputEventMouseButton and event.pressed and event.button_index==MOUSE_BUTTON_LEFT:
		var p:Vector2=get_global_transform_with_canvas().affine_inverse()*event.position
		if paused:
			if Rect2(335,328,610,58).has_point(p): toggle_pause()
			elif Rect2(335,395,610,55).has_point(p): leave()
		elif phase==Phase.AIM:
			var part:=art.pick(p,m)
			for i in 6:
				if row(i).has_point(p): part=i
			if part>=0 and m.hp[part]: zone=part
			for i in 4:
				if option(i).has_point(p): choose(["attack","bandage","tonic","talk"][i])
		elif phase==Phase.DEFEND:
			if p.x<916 and p.y>425:
				var dest:=clampi(roundi((p.x-457)/235.0)+1,0,2)
				if dest!=m.lane: defend("west" if dest<m.lane else "east")
			if option(1).has_point(p): defend("block")
			if option(2).has_point(p): defend("parry")
		elif phase==Phase.END and option(0).has_point(p): leave()
		return
	if not event is InputEventKey or not event.pressed or event.echo: return
	if phase==Phase.END:
		if event.is_action_pressed("use") or event.is_action_pressed("back"): leave()
		return
	if event.is_action_pressed("back"):
		toggle_pause()
		return
	if paused:
		if event.is_action_pressed("use"): toggle_pause()
		elif event.keycode==KEY_R: leave()
		return
	if phase==Phase.AIM:
		if event.keycode>=KEY_1 and event.keycode<=KEY_6:
			var i:int=event.keycode-KEY_1
			if m.hp[i]>0: zone=i
		elif event.is_action_pressed("north") or event.is_action_pressed("west"): target(-1)
		elif event.is_action_pressed("south") or event.is_action_pressed("east"): target(1)
		elif event.is_action_pressed("use"): choose("attack")
		elif event.keycode==KEY_B: choose("bandage")
		elif event.keycode==KEY_T: choose("tonic")
		elif event.keycode==KEY_H: choose("talk")
	elif phase==Phase.DEFEND:
		if event.is_action_pressed("west"): defend("west")
		elif event.is_action_pressed("east"): defend("east")
		elif event.keycode==KEY_SPACE: defend("block")
		elif event.keycode==KEY_F: defend("parry")

func _process(dt:float):
	if paused: return
	queue_redraw()
	var before:=clock
	clock+=dt
	note_left=maxf(0,note_left-dt)
	if phase==Phase.SWING:
		if not support and before<0.216 and clock>=0.216:
			$Impacto.sound("cut" if m.hit else "miss")
			notify(m.lost if m.lost else m.report,2.2)
		if clock>=0.505:
			clock=0
			if m.outcome!="":
				phase=Phase.END
			else:
				m.plan()
				cue=false
				phase=Phase.DEFEND
	elif phase==Phase.DEFEND:
		step_left=maxf(0.0,step_left-minf(dt,m.duration-before))
		if not cue and m.duration-clock<=Rules.PARRY:
			cue=true
		if clock>=m.duration:
			m.resolve(step_left<=0.0)
			$Impacto.sound({"Desvío":"steel","Esquiva":"miss","Bloqueo":"block"}.get(m.reaction,"hit"))
			var text:=m.lost if m.lost else m.report
			notify(m.reaction+(" · "+text if text else ""),2.8)
			phase=Phase.IMPACT
			clock=0.0
			step_left=0.0
	elif phase==Phase.IMPACT and clock>=0.53:
		phase=Phase.END if m.outcome!="" else Phase.AIM
		if not m.hp[zone]: target(1)
		clock=0.0

func row(i:int) -> Rect2:
	return Rect2(936,125+i*41,322,39)

func option(i:int) -> Rect2:
	return Rect2(936,395+i*47,322,42)

func label(s:String,x:float,y:float,size:int,color:=BONE,width:=-1.0,align:=HORIZONTAL_ALIGNMENT_LEFT,face:=book):
	draw_string(face,Vector2(x,y),s,align,width,size,color)

func small(s:String,x:float,y:float,color:=GREY):
	label(s,x,y,15,color,-1,HORIZONTAL_ALIGNMENT_LEFT,mono)

func center(s:String,y:float,size:int,color:=BONE):
	label(s,0,y,size,color,916,HORIZONTAL_ALIGNMENT_CENTER)

func button(i:int,s:String,active:=true,primary:=false):
	var r:=option(i)
	draw_rect(r,Color("34463d") if primary else Color("12272a"))
	if primary: draw_rect(r,GOLD,false,1)
	label(s,r.position.x+14,r.position.y+28,20,(GOLD if primary else BONE) if active else Color("71807c"))

func drop(p:Vector2):
	draw_circle(p,7,Color("601d20"))
	draw_circle(p,5,BLOOD)
	draw_colored_polygon(PackedVector2Array([p+Vector2(-5,0),p+Vector2(0,-11),p+Vector2(5,0)]),BLOOD)

func _draw():
	if not visible: return
	var pose:=1 if phase==Phase.DEFEND else (2 if phase==Phase.IMPACT else 0)
	var attacking:=phase==Phase.SWING and not support
	draw_set_transform(Vector2(454,449),0,Vector2(1,0.17))
	draw_circle(Vector2.ZERO,158,Color("080f12aa"))
	draw_set_transform(Vector2.ZERO)
	art.enemy(self,m,pose)
	if phase==Phase.AIM:
		var p:=art.anchor(zone)
		draw_arc(p,22,0,TAU,48,INK,4,true)
		draw_arc(p,22,0,TAU,48,GOLD,2,true)
		draw_circle(p,4,GOLD)
		for i in 6:
			if m.cuts[i]: drop(art.anchor(i)+Vector2(18,0))
	if attacking and clock>=0.216 and m.hit:
		var p:=art.anchor(zone)
		draw_line(p-Vector2(56,-26),p+Vector2(56,-26),BONE,3,true)
	for i in 3:
		var x:float=LANES[i]
		var risk:bool=pose!=0 and i in m.zones
		var tint:=BLOOD if risk else SEA
		if pose==1:
			var marks:=PackedVector2Array([Vector2(x-69,491),Vector2(x+69,491),Vector2(x+103,613),Vector2(x-103,613)])
			draw_colored_polygon(marks,Color(tint,0.20 if risk else 0.04))
			draw_line(marks[0],marks[3],tint,2,true)
			draw_line(marks[1],marks[2],tint,2,true)
		draw_set_transform(Vector2(x,608),0,Vector2(1,0.22))
		draw_circle(Vector2.ZERO,94,Color(tint,0.34 if risk else 0.08))
		draw_arc(Vector2.ZERO,94,0,TAU,80,tint,3,true)
		draw_set_transform(Vector2.ZERO)
		if pose==1:
			var chip:=Vector2(x-84,539)
			draw_circle(chip,16,INK)
			if risk:
				draw_line(chip-Vector2(7,7),chip+Vector2(7,7),tint,3)
				draw_line(chip+Vector2(-7,7),chip+Vector2(7,-7),tint,3)
			else:
				draw_circle(chip,5,tint)
	var lane_x:float=LANES[m.lane]
	if step_left>0 and not reduced:
		lane_x=lerpf(lane_x,LANES[from_lane],step_left/m.step_time())
	art.hero(self,m,lane_x,coat,1 if attacking and clock>=0.216 else 0)
	if phase==Phase.IMPACT and clock<0.25:
		var t:=clock/0.25
		var tint:=BLOOD if m.reaction=="Recibes el golpe" else GOLD
		if m.reaction!="Esquiva" and not reduced:
			var p:=Vector2(lane_x,502)
			for i in 13:
				var d:=Vector2.from_angle(i*2.4)
				draw_line(p+d*(12+t*54),p+d*(17+t*75),Color(tint,1-t),2.4,true)
	if note_left>0 and phase!=Phase.END:
		var a:=minf(note_left*3,1.0)
		draw_rect(Rect2(0,0,916,42),Color(INK,0.9*a))
		center(note,28,21,Color(BONE,a))
	draw_rect(Rect2(916,0,364,720),INK)
	draw_rect(Rect2(0,636,916,84),DARK)
	small("EL LECHO   /   TURNO %02d" % m.turn,940,38,GOLD)
	label("El Verdugo",938,83,40)
	var equipment:="Hacha a dos manos" if m.has_axe() else ("Puño" if m.hp[2] or m.hp[3] else "Placaje")
	small(equipment,941,109)
	if phase==Phase.END:
		_ending()
	elif phase in [Phase.DEFEND,Phase.IMPACT]:
		_defense()
	else:
		_aim()
	_condition()
	if paused:
		draw_rect(Rect2(0,0,1280,720),Color("051010ee"))
		label("Duelo en pausa",0,265,44,BONE,1280,HORIZONTAL_ALIGNMENT_CENTER)
		label("Enter    Continuar",0,363,25,SEA,1280,HORIZONTAL_ALIGNMENT_CENTER)
		label("R    Volver al punto anterior al duelo",0,428,24,GOLD,1280,HORIZONTAL_ALIGNMENT_CENTER)

func _condition():
	draw_line(Vector2(938,592),Vector2(1254,592),Color("566459"))
	small("TU ESTADO",941,617)
	label(m.hero.status(),1082,619,21,BLOOD if m.hero.life<=50 else BONE)
	for i in 3:
		draw_rect(Rect2(941+i*43,638,38,8),GOLD if i<m.charge else Color("415052"))
	small("DAÑO DOBLE" if m.charge==3 else ("Carga" if m.hero.present[2] else "Sin arma"),1082,648,GOLD)
	var parts:="  ·  ".join(m.hero.details())
	if parts=="": parts="Sin lesiones activas"
	draw_multiline_string(mono,Vector2(941,674),parts,HORIZONTAL_ALIGNMENT_LEFT,315,13,3,GREY)

func _aim():
	for i in 6:
		var rect:=row(i)
		var y:=rect.position.y+27
		if i==zone: draw_rect(rect,Color("32443f"))
		small(str(i+1),946,y-2,GOLD)
		label(Rules.NAMES[i],972,y,21,BONE if m.hp[i] else GREY)
		if m.cuts[i]: drop(Vector2(1150,y-6))
		label(("%d %%" % m.chance(i)) if m.hp[i] else "—",1165,y,18,GOLD if i==zone else GREY,79,HORIZONTAL_ALIGNMENT_RIGHT,mono)
	button(0,"E    Atacar",true,true)
	button(1,"B    Venda  × %d" % m.hero.bandages,m.hero.can_use("bandage"))
	button(2,"T    Tónico  × %d" % m.hero.tonics,m.hero.can_use("tonic"))
	button(3,"H    Proponer tregua",not m.spoke)
	center("Elige una zona  ·  1–6 o clic      E  Atacar      Esc  Pausa",670,23)
	var hint:="Los porcentajes indican acierto. Esquiva el hachazo vertical para exponer la cabeza."
	if m.open: hint="La cabeza queda expuesta durante este turno."
	elif not m.has_axe(): hint="Sin hacha y con el torso muy herido, podría aceptar una tregua."
	center(hint,700,19,GOLD)

func _defense():
	label(m.intent,939,190,30,GOLD)
	var advice:="Sal de la zona marcada con una cruz."
	if m.zones.size()==3 or not m.movable(): advice="No puedes esquivar. Bloquea o desvía el golpe."
	if not m.hero.present[2]: advice="Sin espada. Usa la guardia o sal de la zona si puedes."
	if not m.movable() and not m.hero.present[2]: advice="Solo puedes bloquear. Pulsa Espacio."
	draw_multiline_string(book,Vector2(941,236),advice,HORIZONTAL_ALIGNMENT_LEFT,304,22,-1,BONE)
	small("El desvío solo funciona en" if m.hero.present[2] else "Has perdido la espada.",941,325)
	if m.hero.present[2]: small("el tramo dorado de la barra.",941,346)
	button(0,"A / D    Cambiar de posición",m.movable())
	button(1,"Espacio    Bloquear",true,m.action=="block")
	button(2,"F    Desviar",m.hero.present[2],m.hero.present[2] and phase==Phase.DEFEND and cue and m.action=="")
	var state: String={"early":"Demasiado pronto","block":"En guardia","parry":"Desvío preparado"}.get(m.action,"")
	label(state,941,573,21,GOLD)
	var progress:=1.0 if phase==Phase.IMPACT else clock/m.duration
	var window:=812*Rules.PARRY/m.duration
	draw_rect(Rect2(52,661,812,13),Color("40504c"))
	if m.hero.present[2]: draw_rect(Rect2(864-window,661,window,13),GOLD)
	draw_rect(Rect2(52,661,812*progress,13),SEA)
	draw_rect(Rect2(50+812*progress,656,4,23),BONE)
	var prompts:="Espacio   Bloquear"
	if m.movable(): prompts="A / D   Esquivar        "+prompts
	if m.hero.present[2]: prompts+="        F   Desviar al final"
	center(prompts,704,21)

func _ending():
	var line: String={"fallen":"El Verdugo cae","still":"Inmovilizado","truce":"Tregua","defeat":"Has caído"}[m.outcome]
	label(line,938,218,34,GOLD)
	var msg:="Conservarás las lesiones y los objetos que te quedan."
	if m.outcome=="defeat": msg="Volverás al instante anterior al duelo. Tus suministros y tu cuerpo se restaurarán."
	draw_multiline_string(book,Vector2(940,270),msg,HORIZONTAL_ALIGNMENT_LEFT,300,23,-1,BONE)
	button(0,"E    Volver al lecho",true,true)
	center("Solo se oye el agua entre las piedras.",687,24)
