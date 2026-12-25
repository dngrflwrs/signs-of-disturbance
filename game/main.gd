extends Node

const Session = preload("res://core/session.gd")
const Controls = preload("res://core/controls.gd")
const Hosts = preload("res://core/hosts.gd")
enum Mode { TITLE, SELECT, REPLACE, POEM, DARK, WALK, TALK, BAG, PAUSE, SETTINGS }

var run := Session.new()
@onready var world := $PasoDeLaSal
@onready var ui := $Interface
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
	get_tree().auto_accept_quit = false
	world.run = run
	ui.flow = self
	title()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		if run.started:
			run.save()
		get_tree().quit()
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and mode == Mode.WALK and is_node_ready():
		pause_game()

func show_mode(next: Mode, labels := [], selected := 0) -> void:
	mode = next
	time = 0
	options = labels
	cursor = selected
	world.visible = mode in [Mode.WALK, Mode.TALK, Mode.BAG, Mode.PAUSE] or (mode == Mode.SETTINGS and origin == Mode.PAUSE)
	world.set_process(mode in [Mode.WALK, Mode.TALK] and not still)
	world.walking = false
	ui.queue_redraw()
	world.queue_redraw()

func title() -> void:
	world.at_lunch = false
	has_slot = not run.read_slot().is_empty()
	show_mode(Mode.TITLE, ["Continuar", "Nueva partida", "Ajustes", "Salir"], 0 if has_slot else 1)

func select_host() -> void:
	show_mode(Mode.SELECT, Hosts.ALL.map(func(h): return h.trade), profile)

func start_poem() -> void:
	show_mode(Mode.POEM, ["Continuar"])

func arrive() -> void:
	run.begin(profile)
	world.facing = 1
	var h := run.host()
	talk("intro", "Mara", h.opening, [h.reply, "¿Qué habíamos acordado?"])

func walk() -> void:
	world.at_lunch = false
	nearby = world.nearest()
	show_mode(Mode.WALK)

func checkpoint() -> void:
	save_failed = not run.save()

func pause_game() -> void:
	if run.started:
		checkpoint()
	show_mode(Mode.PAUSE, ["Volver", "Ajustes", "Guardar y salir al título" if run.started else "Salir al título"])

func settings() -> void:
	var full := DisplayServer.window_get_mode() in [DisplayServer.WINDOW_MODE_FULLSCREEN, DisplayServer.WINDOW_MODE_EXCLUSIVE_FULLSCREEN]
	show_mode(Mode.SETTINGS, ["Pantalla completa   ·   " + ("Sí" if full else "No"), "Reducir movimiento   ·   " + ("Sí" if still else "No"), "Volver"])

func talk(key: String, who: String, line: String, choices := ["Seguir"]) -> void:
	topic = key
	speaker = who
	speech = line
	show_mode(Mode.TALK, choices)

func interact(key: String) -> void:
	var h := run.host()
	match key:
		"mara":
			match run.lunch:
				"": talk(key, "Mara", "¿A la sombra del patio o en el muelle? Donde dejes el pan nos vemos al mediodía.")
				"patio": talk(key, "Mara", "En el patio, entonces. Voy a sacar las jarras de barro para que el agua se mantenga fresca.")
				"muelle": talk(key, "Mara", "¿En el muelle? Buena idea. Así vemos entrar los barcos mientras comemos.")
		"net":
			match run.lunch:
				"": talk(key, "Silvio", "Dile a Mara que hoy sí alcanzo a comer con ustedes. En cuanto termine de remendar esto.")
				"muelle": talk(key, "Silvio", "Desde el muelle se ve la regata entera. Le voy a guardar lugar a mi hermana.")
				"patio": talk(key, "Silvio", "¡A la sombra! Llevo las fichas. Ayer me dejaste a una jugada de ganar.")
		"herb", "post":
			talk(key, "Junto al muro" if key == "herb" else "Poste de mareas", h[key])
		"patio", "muelle":
			var site := "En el patio" if key == "patio" else "En el muelle"
			if key == run.lunch:
				talk("wait", site, "Puedes esperar a los demás para comer o llevarte el pan a la otra mesa.", ["Quedarse a comer", "Recoger el pan"])
			elif run.lunch != "":
				talk(key, site, "Primero tendrías que recoger el pan de la otra mesa.")
			else:
				var desc := "Aquí da la sombra todo el día." if key == "patio" else "Desde aquí se ven las velas de la regata."
				talk(key, site, desc + " Si dejas el pan, todos se reunirán aquí al mediodía.", ["Dejar el pan", "Seguir caminando"])

func answer() -> void:
	if topic == "intro":
		var line: String = run.host().answer if cursor == 0 else "Una hogaza, como siempre. Recién salida del horno."
		talk("bread", "Mara", line + " Toma, lleva el pan a la mesa del patio o a la del muelle. Ahí nos vemos para comer.", ["Tomar el pan"])
	elif topic == "bread":
		run.started = true
		checkpoint()
		walk()
	elif topic == "wait":
		if cursor == 1:
			run.lunch = ""
			checkpoint()
			walk()
		else:
			world.at_lunch = true
			var place := "A la sombra del patio" if run.lunch == "patio" else "Entre el ruido de las velas"
			talk("song", "Mediodía", place + ", Mara empieza a cantar. Antes de que termine la estrofa, sabes exactamente cuándo dar dos golpes en la mesa.", ["Dar dos golpes", "Seguir escuchando"])
	elif topic == "song":
		var line := "Silvio te sigue con dos golpes de su cuchara. Mara se ríe y pierde el hilo." if cursor == 0 else "Silvio da dos golpes con su cuchara. Eran justo ahí."
		talk("meal", "Mediodía", line + " La segunda voz te resulta familiar. La letra, en cambio, no.", ["Quedarse un rato más"])
	elif topic == "meal":
		talk("end", "Fin de la prueba", "Aquí termina esta primera mañana en Paso de la Sal. Puedes volver al momento anterior a la comida.", ["Volver al pueblo", "Volver al título"])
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
							run.pos = Session.SPAWN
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
		Mode.BAG: walk()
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
				2: back()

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
	if mode == Mode.DARK and time >= 2.0:
		arrive()
	if mode == Mode.WALK:
		world.walk(Input.get_vector("west","east","north","south"), dt)
		if still:
			world.walking = false
		nearby = world.nearest()
		if still:
			world.queue_redraw()
	if mode == Mode.WALK or (mode == Mode.TITLE and not still):
		ui.queue_redraw()

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion or event is InputEventMouseButton:
		var n: int = ui.pick(ui.get_local_mouse_position())
		if allowed(n):
			cursor = n
			ui.queue_redraw()
			if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
				choose()
		return
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	ui.queue_redraw()
	if event.is_action_pressed("back"):
		back()
	elif event.is_action_pressed("bag") and mode in [Mode.WALK, Mode.BAG]:
		if mode == Mode.BAG:
			walk()
		else:
			show_mode(Mode.BAG, ["Cerrar"])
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
