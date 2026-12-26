extends SceneTree

const Main=preload("res://main.tscn")
const Rules=preload("res://combat/rules.gd")
var checks:=0
var failures:=0
var flow
var path:="user://test-duel-%s.json" % Time.get_ticks_usec()

func _initialize():
	call_deferred("play")

func check(ok:bool,what:String):
	checks+=1
	if not ok:
		failures+=1
		push_error(what)

func press(key:int):
	var event:=InputEventKey.new()
	event.keycode=key
	event.pressed=true
	flow._unhandled_input(event)

func move(key:String,ticks:int):
	Input.action_press(key)
	for i in ticks: await physics_frame
	Input.action_release(key)
	await physics_frame

func rules():
	var m:=Rules.new()
	m.rng.seed=9
	check(m.chance(0)==5 and m.chance(1)==48,"Chances iniciales")
	m.harm(4,36)
	m.harm(5,36)
	check(m.outcome=="" and m.has_axe() and m.chance(0)==49,"Sin piernas sigue luchando")
	m.open=true
	check(m.chance(0)==90,"Cabeza expuesta")
	m.harm(2,40)
	m.plan()
	check(m.intent=="Puño izquierdo" and not m.armed and m.chance(1)==64,"Suelta el hacha")
	m.harm(3,40)
	check(m.outcome=="still","Inmovilización")
	m=Rules.new()
	m.rng.seed=9
	m.harm(3,40)
	m.harm(2,40)
	m.plan()
	check(m.intent=="Placaje" and m.damage==7 and m.chance(1)==80,"Placaje")
	m.harm(1,93)
	check(m.support("talk") and m.outcome=="truce","Tregua")
	m=Rules.new()
	m.rng.seed=9
	m.plan()
	m.lane=0
	m.resolve(true)
	check(m.chance(0)==70 and m.hero.life==100,"Esquiva vertical")
	m=Rules.new()
	m.rng.seed=9
	for i in 3:
		m.begin_turn()
		m.plan()
		if i==2: check(m.zones.size()==3,"Tercer ataque cubre todo")
		m.defend("parry",0.225)
		m.resolve(true)
	check(m.charge==3 and m.hero.life==100,"Carga completa")
	for i in 60:
		m.attack(4)
		if m.hit: break
		check(m.charge==3,"Fallo conserva carga")
	check(m.hp[4]==0 and m.charge==0,"Doble daño al acertar")
	m=Rules.new()
	m.rng.seed=9
	m.plan()
	m.defend("parry",0.226)
	m.defend("block",0.1)
	m.resolve(true)
	check(m.hero.life==60 and m.action=="early","Desvío anticipado compromete turno")
	m=Rules.new()
	m.rng.seed=9
	m.plan()
	m.lane=0
	m.resolve(false)
	check(m.hero.life==60,"Esquiva tardía")
	m=Rules.new()
	m.rng.seed=9
	m.plan()
	m.defend("block",0.6)
	m.resolve(true)
	check(m.hero.life==86 and m.hero.details().is_empty(),"Bloqueo sin heridas")
	m.injure(0.55)
	check(m.hero.wounds.max()==3,"Herida nueva")
	m.harm(2,40)
	for i in 3:
		m.begin_turn()
		m.plan()
		m.lane=1-m.lane
		m.resolve(true)
	check(m.hero.life==74 and m.hero.wounds.max()==0,"Tres turnos de sangrado")
	m.injure(0.10)
	check(false in m.hero.present,"Amputación")
	m.hero.present[4]=false
	m.hero.present[5]=false
	check(not m.movable(),"Sin piernas no esquiva")
	m=Rules.new()
	m.rng.seed=9
	m.cuts[0]=2
	m.hp[0]=3
	m.plan()
	m.lane=2
	m.resolve(true)
	check(m.outcome=="fallen","Muerte por sangrado")

func play():
	rules()
	flow=Main.instantiate()
	flow.run.path=path
	root.add_child(flow)
	await physics_frame
	await physics_frame
	flow.arrive()
	press(KEY_E)
	press(KEY_E)
	await move("east",44)
	await move("south",151)
	await move("west",40)
	await move("south",59)
	check(flow.nearby=="judge","Bajar desde la plaza: "+str(flow.run.pos))
	press(KEY_E)
	check(flow.topic=="judge","Diálogo previo")
	press(KEY_1)
	check(flow.mode==flow.Mode.WALK,"Evitar combate")
	await move("west",34)
	await move("south",53)
	check(flow.nearby=="bell","Rodear y llegar a la campana: "+str(flow.run.pos))
	press(KEY_E)
	press(KEY_1)
	press(KEY_E)
	check(flow.run.bell and flow.run.result=="","Campana sin combate")
	await move("north",35)
	await move("east",26)
	check(flow.nearby=="judge","Volver al Verdugo: "+str(flow.run.pos))
	press(KEY_E)
	press(KEY_2)
	var d=flow.duel
	check(flow.mode==flow.Mode.FIGHT and d.visible,"Entrada en duelo")
	if flow.mode!=flow.Mode.FIGHT:
		quit(1)
		return
	d.m.rng.seed=17
	for i in 6:
		check(d.art.pick(d.art.anchor(i),d.m)==i,"Zona del sprite "+str(i))
	press(KEY_5)
	press(KEY_E)
	d._process(.52)
	check(d.phase==d.Phase.DEFEND,"Respuesta")
	press(KEY_ESCAPE)
	var freeze:float=d.clock
	d._process(5)
	check(d.clock==freeze and d.paused,"Pausa")
	press(KEY_ESCAPE)
	press(KEY_A)
	d._process(1.92)
	d._process(.6)
	check(d.m.open and d.m.lane==0,"A esquiva y expone")
	d.m.hero.life=60
	press(KEY_T)
	d._process(.51)
	press(KEY_SPACE)
	d._process(2)
	d._process(.6)
	check(d.m.hero.tonics==0 and d.m.hero.life==74,"Tónico y guardia")
	press(KEY_ESCAPE)
	press(KEY_R)
	check(flow.mode==flow.Mode.WALK and flow.run.body.life==100 and flow.run.body.tonics==1,"Abandonar restaura")
	press(KEY_E)
	press(KEY_2)
	d.m.hero.life=1
	press(KEY_E)
	d._process(.6)
	d._process(2)
	d._process(.6)
	check(d.m.outcome=="defeat" and d.phase==d.Phase.END,"Derrota")
	press(KEY_E)
	check(flow.run.body.life==100 and flow.run.result=="","Derrota restaura")
	press(KEY_E)
	press(KEY_2)
	d.m.rng.seed=39
	d.m.hero.wounds[1]=3
	press(KEY_B)
	d._process(.6)
	d._process(1.8)
	press(KEY_F)
	d._process(.15)
	d._process(.6)
	check(d.m.charge==1 and d.m.hero.bandages==1,"Venda y desvío")
	d.m.hero.present[2]=false
	d.m.hero.life=51
	for i in 60:
		if d.phase==d.Phase.END: break
		press(KEY_3 if d.m.hp[2] else KEY_2)
		press(KEY_E)
		d._process(.55)
		if d.phase==d.Phase.END: break
		if d.m.zones.size()==3: press(KEY_SPACE)
		else:
			press(KEY_A if d.m.lane==2 else KEY_D)
			if d.m.lane in d.m.zones:
				d._process(.2)
				press(KEY_A if 0 not in d.m.zones else KEY_D)
		d._process(2.2)
		d._process(.6)
	check(d.m.outcome=="fallen","Victoria por torso: "+d.m.outcome)
	press(KEY_E)
	check(flow.mode==flow.Mode.WALK and not flow.world.stops.judge.visible,"Rival ausente tras ganar")
	flow.title()
	press(KEY_E)
	check(flow.run.result=="fallen" and flow.run.bell and not flow.run.body.present[2] and flow.run.body.bandages==1,"Persistencia del encuentro")
	press(KEY_I)
	press(KEY_T)
	check(flow.run.body.tonics==0,"Usar tónico al volver")
	press(KEY_I)
	await move("east",8)
	await move("north",77)
	await move("east",40)
	await move("north",151)
	await move("west",44)
	check(flow.nearby=="mara","Regresar caminando a Mara: "+str(flow.run.pos))
	press(KEY_E)
	check(flow.speech.contains("mano"),"Mara reconoce lesión")
	flow.back()
	flow.run.begin(0)
	flow.run.started=true
	flow.run.pos=Vector2(686,1210)
	flow.walk()
	press(KEY_E)
	press(KEY_2)
	d.m.harm(2,40)
	d.m.harm(1,94)
	press(KEY_H)
	d._process(0.6)
	press(KEY_E)
	check(flow.run.result=="truce" and not flow.world.stops.judge.visible,"Negociar y volver")
	flow.run.resume()
	check(flow.run.result=="truce","Guardar la tregua")
	flow.ambience.enabled=false
	flow.ambience.silence()
	DirAccess.remove_absolute(path)
	OS.delay_msec(240)
	await process_frame
	await process_frame
	print("%d comprobaciones del duelo, %d fallos" % [checks,failures])
	quit(1 if failures else 0)
