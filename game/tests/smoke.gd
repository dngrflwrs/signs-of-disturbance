extends SceneTree

# godot --headless --path game --script res://tests/smoke.gd
const MAIN = preload("res://main.tscn")
var flow
var slot := "user://test-%s.json" % Time.get_ticks_usec()
var checks := 0
var failures := 0

func _initialize() -> void:
	call_deferred("play")

func fresh() -> void:
	if flow:
		flow.free()
	flow = MAIN.instantiate()
	flow.run.path = slot
	root.add_child(flow)

func check(test: bool, detail: String) -> void:
	checks += 1
	if not test:
		failures += 1
		push_error(detail)

func press(code: int) -> void:
	var key := InputEventKey.new()
	key.keycode = code
	key.pressed = true
	flow._unhandled_input(key)

func visit(key: String) -> void:
	flow.run.pos = flow.world.stops[key].position + Vector2(-44, 38)
	check(flow.world.can_stand(flow.run.pos), "Acceso a " + key)
	flow.world.place(false)
	flow._physics_process(0.01)
	check(flow.nearby == key, "Interacción con " + key)
	press(KEY_E)

func play() -> void:
	for index in 3:
		fresh()
		await physics_frame
		await process_frame
		check(not flow.allowed(0), "No hay guardado")
		check(flow.ui.pick(Vector2(173,468)) == 1, "Nueva partida con ratón")
		press(KEY_ENTER)
		for i in index:
			press(KEY_S)
		press(KEY_SPACE)
		check(flow.mode == flow.Mode.POEM and flow.profile == index, "Poema por personaje")
		press(KEY_E)
		flow._process(1.9)
		check(flow.mode == flow.Mode.DARK, "Pausa en negro")
		flow._process(0.11)
		check(flow.topic == "intro" and not flow.run.started, "Conversación inicial")
		if index == 1:
			press(KEY_DOWN)
		press(KEY_ENTER)
		press(KEY_E)
		check(flow.run.started and flow.mode == flow.Mode.WALK, "Inicio de exploración")
		check(flow.run.read_slot().host == flow.run.host().id, "Primer guardado")
		flow.world.walk(Vector2.DOWN,0.05)
		check(flow.run.pos.y > flow.run.spawn.y, "Caminar")
		check(not flow.world.can_stand(Vector2(1500,510)), "No se camina en el agua")
		check(not flow.world.can_stand(Vector2(745,274)), "Colisión del puesto")
		press(KEY_I)
		check(flow.mode == flow.Mode.BAG, "Abrir inventario")
		press(KEY_I)
		for key in ["herb","post","net","mara"]:
			visit(key)
			if key in ["herb","post"]:
				check(flow.speech == flow.run.host()[key],"Conocimientos del huésped")
			press(KEY_ESCAPE)
		visit("patio")
		press(KEY_DOWN)
		press(KEY_E)
		check(flow.run.lunch == "", "Permitir seguir explorando")
		visit("patio")
		press(KEY_E)
		check(flow.run.lunch == "patio", "Dejar pan en el patio")
		press(KEY_E)
		press(KEY_S)
		press(KEY_E)
		check(flow.run.lunch == "", "Recuperar pan")
		visit("muelle")
		press(KEY_E)
		press(KEY_ESCAPE)
		check(flow.mode == flow.Mode.PAUSE and not flow.save_failed, "Pausa y guardado")
		var previous: Vector2 = flow.run.pos
		fresh()
		press(KEY_E)
		check(flow.mode == flow.Mode.WALK and flow.run.pos == previous and flow.run.lunch == "muelle","Cargar en otra instancia")
		press(KEY_E)
		press(KEY_E)
		check(flow.world.at_lunch and flow.topic == "song", "Comida")
		if index == 2:
			press(KEY_DOWN)
		press(KEY_E)
		press(KEY_E)
		check(flow.topic == "end", "Cierre de escena")
		press(KEY_E)
		check(not flow.world.at_lunch and flow.mode == flow.Mode.WALK,"Regreso libre")
		flow.title()
		press(KEY_DOWN)
		press(KEY_E)
		press(KEY_E)
		check(flow.mode == flow.Mode.REPLACE, "Confirmar nueva partida")
		press(KEY_ESCAPE)
		check(flow.run.read_slot().lunch == "muelle", "Cancelar conserva la partida")
		DirAccess.remove_absolute(slot)
	var invalid := FileAccess.open(slot, FileAccess.WRITE)
	invalid.store_string('{"version":1,"host":"desconocido","x":3,"y":4,"lunch":""}')
	invalid.close()
	check(not flow.run.resume(), "Descartar guardado no compatible")
	DirAccess.remove_absolute(slot)
	print("%d comprobaciones, %d fallos" % [checks, failures])
	flow.ambience.enabled = false
	flow.ambience.silence()
	OS.delay_msec(240) # El hilo de audio usa tiempo real con --fixed-fps.
	await process_frame
	await process_frame
	quit(1 if failures else 0)
