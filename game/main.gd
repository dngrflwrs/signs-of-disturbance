extends Node

const CoastSound = preload("res://audio/coast_sound.gd")
const FADE_IN := 1.5
const READ := 4.3
const FADE_OUT := 1.35
const POEM_END := FADE_IN+READ+FADE_OUT
const Session = preload("res://core/session.gd")
const Controls = preload("res://core/controls.gd")
const Hosts = preload("res://core/hosts.gd")
enum Mode { TITLE, SELECT, REPLACE, POEM, DARK, WALK, TALK, BAG, PAUSE, SETTINGS, CLIP, FIGHT }

@export var first_bite: VideoStream
@onready var insert := $HUD/Inserto
@onready var duel := $HUD/Duelo
var history: Array[Dictionary] = []
var run := Session.new()
var ambience := CoastSound.new()
@onready var world := $PasoDeLaSal
@onready var ui := $HUD/Interface
var mode := Mode.TITLE
var origin := Mode.TITLE
var options: Array = []
var cursor := 0
var time := 0.0
var profile := 0
var topic := ""
var speech := ""
var speaker := ""
var save_failed := false
var still := false
var nearby := ""
var has_slot := false

func _ready() -> void:
	Controls.install()
	add_child(ambience)
	get_tree().auto_accept_quit = false
	world.run = run
	run.spawn = world.player.position
	run.pos = run.spawn
	ui.flow = self
	insert.finished.connect(finish_clip)
	duel.finished.connect(finish_fight)
	title()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		if run.started:
			run.save()
		get_tree().quit()
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and mode==Mode.FIGHT and is_node_ready() and not duel.paused and duel.phase!=duel.Phase.END:
		duel.toggle_pause()
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and mode == Mode.WALK and is_node_ready():
		pause_game()

func show_mode(next: Mode, labels := [], selected := 0) -> void:
	var previous := mode
	mode = next
	time = 0
	options = labels
	cursor = selected
	world.visible = mode in [Mode.WALK, Mode.TALK, Mode.BAG, Mode.PAUSE] or (mode == Mode.SETTINGS and origin == Mode.PAUSE)
	if world.visible:
		world.place(mode == Mode.TALK)
	if previous != mode:
		ui.set_dialog(mode == Mode.TALK,still)
	if previous == Mode.TALK and mode != Mode.CLIP and mode != Mode.TALK:
		history.clear()
	if mode == Mode.TALK:
		ui.sync_history()
	ui.queue_redraw()
	world.queue_redraw()

func title() -> void:
	$Bronce.stop()
	world.at_lunch = false
	world.place(false)
	var saved := run.read_slot()
	has_slot = not saved.is_empty()
	run.resonance = 1 if not has_slot else (3 if saved.get("resonance") == 3 else 2)
	history.clear()
	show_mode(Mode.TITLE, ["Continuar", "Nueva partida", "Ajustes", "Salir"], 0 if has_slot else 1)

func select_host() -> void:
	show_mode(Mode.SELECT, Hosts.ALL.map(func(h): return h.trade), profile)

func poem_alpha() -> float:
	return smoothstep(0.0,FADE_IN,time)*(1.0-smoothstep(FADE_IN+READ,POEM_END,time))

func start_poem() -> void:
	ambience.silence()
	show_mode(Mode.POEM, ["Continuar"])

func arrive() -> void:
	run.begin(profile)
	history.clear()
	world.facing = 1
	var h := run.host()
	talk("intro", "Mara", h.opening, [h.reply, "¿Qué habíamos acordado?"])

func walk() -> void:
	world.at_lunch = false
	show_mode(Mode.WALK)
	nearby = world.nearest()

func checkpoint() -> void:
	save_failed = not run.save()

func pause_game() -> void:
	if run.started:
		checkpoint()
	show_mode(Mode.PAUSE, ["Volver", "Ajustes", "Guardar y salir al título" if run.started else "Salir al título"])

func settings() -> void:
	var full := DisplayServer.window_get_mode() in [DisplayServer.WINDOW_MODE_FULLSCREEN, DisplayServer.WINDOW_MODE_EXCLUSIVE_FULLSCREEN]
	show_mode(Mode.SETTINGS, ["Pantalla completa   ·   " + ("Sí" if full else "No"), "Reducir movimiento   ·   " + ("Sí" if still else "No"), "Ambiente sonoro   ·   " + ("Sí" if ambience.enabled else "No"), "Volver"])

func talk(key: String, who: String, line: String, choices := ["Seguir"]) -> void:
	topic = key
	speaker = who
	speech = line
	history.append({"who": who, "line": line})
	if history.size() > 48:
		history.pop_front()
	show_mode(Mode.TALK, choices)

func finish_fight(outcome: String, condition) -> void:
	if outcome in ["fallen","still","truce"]:
		run.body=condition
		run.result=outcome
		checkpoint()
	walk()

func open_bag() -> void:
	var labels := ["Cerrar"]
	if run.body.can_use("bandage"): labels.append("Usar venda")
	if run.body.can_use("tonic"): labels.append("Usar tónico")
	show_mode(Mode.BAG,labels)

func mara_after() -> void:
	var b = run.body
	var text := "Desde aquí se oía el hacha. Menos mal que volviste."
	if not b.present[2] or not b.present[3]:
		text="Espera. ¿Dónde está tu mano?… Siéntate. Voy a buscar un paño limpio."
	elif not b.present[4] or not b.present[5]:
		text="¡Silvio! Acerca el banco. Apóyate en mí. ¿Cómo subiste esos escalones?"
	elif b.wounds.max()>0:
		text="Estás dejando un rastro en las losas. Saca una venda, yo sujeto el otro extremo."
	elif b.life<100:
		text="Tienes mala cara. Deja el pan donde está y descansa un rato."
	elif run.result=="truce":
		text="Lo vi alejarse sin el hacha. ¿Cómo conseguiste que te escuchara?"
	elif run.bell:
		text="Esa campana… Mi padre decía que se oía hasta en los huertos."
	talk("mara_after","Mara",text,["Hablar de la comida","Despedirse"])

func interact(key: String) -> void:
	if key.is_empty():
		return
	history.clear()
	var h := run.host()
	match key:
		"judge":
			talk("judge","El Verdugo","«No toques la campana». Levanta un hacha a dos manos. Puedes rodearlo por las piedras. Si peleas, podrías perder una extremidad.",["Mantener distancia","Desenvainar la espada"])
		"bell":
			if run.bell:
				talk(key,"La campana","La cuerda aún se balancea.")
			else:
				talk(key,"La campana","Bajo las costras de sal reconoces el sello de la puerta del pueblo. Hay una cuerda atada al badajo.",["Tocar la campana","Dejarla en silencio"])
		"mara":
			if run.result!="" or run.bell:
				mara_after()
				return
			meal_talk()
		"net":
			if run.lunch!="" and run.result=="" and not run.bell:
				var line := "Desde el muelle se ve la regata entera. Le voy a guardar lugar a mi hermana." if run.lunch=="muelle" else "¡A la sombra! Llevo las fichas. Ayer me dejaste a una jugada de ganar."
				talk(key,"Silvio",line+" Antes de comer, mira la escalera junto al cobertizo. La campana quedó al descubierto.")
			elif run.result=="" and not run.bell:
				talk(key,"Silvio","Mara dice que hoy comemos juntos. Mira, la marea dejó al descubierto la campana. Baja por la escalera al oeste, junto al cobertizo. Puedes rodear al hombre del hacha.")
			elif run.bell:
				talk(key,"Silvio","Hacía años que no oía esa campana. Se me había olvidado lo grave que sonaba.")
			else:
				talk(key,"Silvio","Desde el muelle vi lo que pasó abajo. Vuelve con Mara cuando puedas.")
		"herb", "post":
			talk(key, "Junto al muro" if key == "herb" else "Poste de mareas", h[key])
		"patio", "muelle":
			table_talk(key)

func meal_talk() -> void:
	var key := "mara"
	match run.lunch:
		"": talk(key, "Mara", "¿A la sombra del patio o en el muelle? Para el muelle, baja por la puerta entre las torres y sigue a la derecha.")
		"patio": talk(key, "Mara", "En el patio, entonces. Voy a sacar las jarras de barro para que el agua se mantenga fresca.")
		"muelle": talk(key, "Mara", "¿En el muelle? Buena idea. Así vemos entrar los barcos mientras comemos.")

func table_talk(key: String) -> void:
	var site := "En el patio" if key == "patio" else "En el muelle"
	if key == run.lunch:
		talk("wait", site, "Puedes esperar a los demás para comer o llevarte el pan a la otra mesa.", ["Quedarse a comer", "Recoger el pan"])
	elif run.lunch != "":
		talk(key, site, "Primero tendrías que recoger el pan de la otra mesa.")
	else:
		var desc := "Aquí da la sombra todo el día." if key == "patio" else "Desde aquí se ven las velas de la regata."
		talk(key, site, desc + " Si dejas el pan, todos se reunirán aquí al mediodía.", ["Dejar el pan", "Seguir caminando"])

func start_clip(clip: VideoStream) -> void:
	if clip == null:
		finish_clip()
		return
	show_mode(Mode.CLIP)
	insert.stream = clip
	insert.visible = true
	$HUD/Fondo.visible = true
	insert.play()
	if not insert.is_playing():
		finish_clip()
		return
	var texture: Texture2D = insert.get_video_texture()
	if texture and texture.get_width() > 0 and texture.get_height() > 0:
		var screen := Vector2(1280,720)
		var scale_factor := minf(screen.x/texture.get_width(),screen.y/texture.get_height())
		insert.size = texture.get_size()*scale_factor
		insert.position = (screen-insert.size)*0.5

func finish_clip() -> void:
	insert.stop()
	insert.visible = false
	$HUD/Fondo.visible = false
	var place := "A la sombra del patio" if run.lunch == "patio" else "Entre el ruido de las velas"
	talk("song", "Mediodía", place + ", Mara empieza a cantar. Antes de que termine la estrofa, sabes exactamente cuándo dar dos golpes en la mesa.", ["Dar dos golpes", "Seguir escuchando"])

func answer() -> void:
	if options.size() > 1:
		history.append({"who":"Tú", "line":options[cursor]})
	if topic=="judge":
		if cursor==1:
			checkpoint()
			if save_failed: return
			show_mode(Mode.FIGHT)
			duel.enter(run,still)
		else:
			walk()
	elif topic=="mara_after" and cursor==0:
		meal_talk()
	elif topic=="bell" and options.size()==2 and cursor==0:
		run.bell=true
		if ambience.enabled: $Bronce.sound("bell")
		checkpoint()
		talk("ring","La campana","El bronce retumba bajo tus manos. Una bandada se levanta de las ruinas. Desde lo alto, otra campana responde.")
	elif topic == "intro":
		var line: String = run.host().answer if cursor == 0 else "Una hogaza, como siempre. Recién salida del horno."
		talk("bread", "Mara", line + " Toma, lleva el pan a la mesa del patio o a la del muelle. Ahí nos vemos para comer.", ["Tomar el pan"])
	elif topic == "bread":
		run.started = true
		run.resonance = 2
		checkpoint()
		walk()
	elif topic == "wait":
		if cursor == 1:
			run.lunch = ""
			checkpoint()
			walk()
		else:
			world.at_lunch = true
			start_clip(first_bite)
	elif topic == "song":
		var line := "Silvio te sigue con dos golpes de su cuchara. Mara se ríe y pierde el hilo." if cursor == 0 else "Silvio da dos golpes con su cuchara. Eran justo ahí."
		talk("meal", "Mediodía", line + " La segunda voz te resulta familiar. La letra, en cambio, no.", ["Quedarse un rato más"])
	elif topic == "meal":
		run.resonance = 3
		checkpoint()
		talk("end", "Bajamar", "La marea ha bajado. Desde la ribera puedes descender al lecho por la escalera junto al cobertizo.", ["Volver al pueblo", "Volver al título"])
	elif topic == "end" and cursor == 1:
		title()
	elif topic in run.SITES and options.size() == 2 and cursor == 0:
		run.lunch = topic
		checkpoint()
		walk()
	else:
		walk()

func allowed(n: int) -> bool:
	return n >= 0 and n < options.size() and not (mode == Mode.TITLE and n == 0 and not has_slot)

func choose() -> void:
	match mode:
		Mode.TITLE:
			match cursor:
				0:
					if run.resume():
						if not world.can_stand(run.pos):
							run.pos = run.spawn
						walk()
					else:
						title()
				1: select_host()
				2:
					origin = Mode.TITLE
					settings()
				3: get_tree().quit()
		Mode.SELECT:
			profile = cursor
			if has_slot:
				show_mode(Mode.REPLACE, ["Volver", "Comenzar"])
			else:
				start_poem()
		Mode.REPLACE:
			if cursor == 1:
				start_poem()
			else:
				select_host()
		Mode.POEM: show_mode(Mode.DARK)
		Mode.WALK: interact(nearby)
		Mode.TALK: answer()
		Mode.BAG:
			if cursor==0:
				walk()
			else:
				run.body.use("bandage" if options[cursor]=="Usar venda" else "tonic")
				checkpoint()
				open_bag()
		Mode.PAUSE:
			match cursor:
				0: walk()
				1:
					origin = Mode.PAUSE
					settings()
				2:
					checkpoint()
					if not save_failed:
						title()
		Mode.SETTINGS:
			match cursor:
				0:
					var windowed := DisplayServer.window_get_mode() == DisplayServer.WINDOW_MODE_WINDOWED
					DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if windowed else DisplayServer.WINDOW_MODE_WINDOWED)
					settings()
				1:
					still = not still
					settings()
					cursor = 1
				2:
					ambience.enabled = not ambience.enabled
					settings()
					cursor = 2
				3: back()

func back() -> void:
	match mode:
		Mode.SELECT: title()
		Mode.POEM, Mode.REPLACE: select_host()
		Mode.WALK: pause_game()
		Mode.TALK:
			if not run.started:
				title()
			else:
				walk()
		Mode.BAG, Mode.PAUSE: walk()
		Mode.SETTINGS:
			if origin == Mode.PAUSE:
				pause_game()
			else:
				title()

func _process(dt: float) -> void:
	time += dt
	if mode == Mode.POEM:
		ui.queue_redraw()
		if time >= POEM_END:
			show_mode(Mode.DARK)
	elif mode == Mode.DARK and time >= 2.0:
		arrive()
	var hearing := mode in [Mode.TALK, Mode.WALK, Mode.BAG] or (mode == Mode.DARK and time > 0.9)
	var listener: Vector2 = run.spawn if mode == Mode.DARK else run.pos
	ambience.update(dt, listener, hearing, mode in [Mode.DARK,Mode.BAG])
	if mode == Mode.TITLE and not still:
		ui.queue_redraw()

func _physics_process(dt: float) -> void:
	if mode == Mode.WALK:
		world.walk(Input.get_vector("west","east","north","south"),dt,still)
		nearby = world.nearest()
		ui.queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if mode==Mode.FIGHT:
		duel.handle(event)
		return
	if mode == Mode.CLIP:
		if event.is_action_pressed("back") or event.is_action_pressed("use"):
			finish_clip()
		return
	if event is InputEventMouseMotion or event is InputEventMouseButton:
		var n: int = ui.pick(ui.get_global_transform_with_canvas().affine_inverse() * event.position)
		if allowed(n):
			cursor = n
			ui.queue_redraw()
			if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
				choose()
		return
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	ui.queue_redraw()
	if mode==Mode.BAG and event.keycode in [KEY_B,KEY_T]:
		if run.body.use("bandage" if event.keycode==KEY_B else "tonic"):
			checkpoint()
			open_bag()
		return
	if mode == Mode.TALK and event.keycode in [KEY_1,KEY_2,KEY_3,KEY_4,KEY_5,KEY_6,KEY_7,KEY_8,KEY_9]:
		var index: int = event.keycode-KEY_1
		if allowed(index):
			cursor = index
			choose()
	elif event.is_action_pressed("back"):
		back()
	elif event.is_action_pressed("bag") and mode in [Mode.WALK, Mode.BAG]:
		if mode == Mode.BAG:
			walk()
		else:
			open_bag()
	elif event.is_action_pressed("use"):
		choose()
	elif options.size() > 1:
		var direction := 0
		if event.is_action_pressed("south") or event.is_action_pressed("east"):
			direction = 1
		elif event.is_action_pressed("north") or event.is_action_pressed("west"):
			direction = -1
		if direction:
			cursor = posmod(cursor + direction, options.size())
			if not allowed(cursor):
				cursor = posmod(cursor + direction, options.size())
