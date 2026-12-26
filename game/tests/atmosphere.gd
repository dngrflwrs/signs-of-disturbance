extends SceneTree

# Probar con --fixed-fps 60 para verificar el movimiento del panel.
const Main = preload("res://main.tscn")
var passed := 0
var failed := 0

func _initialize():
	call_deferred("test")

func check(ok: bool, label: String):
	if ok:
		passed += 1
	else:
		failed += 1
		push_error(label)

func test():
	var flow := Main.instantiate()
	flow.run.path = "user://sound-check-%s.json" % Time.get_ticks_usec()
	root.add_child(flow)
	var sound = flow.ambience
	var world = flow.world
	var ui = flow.ui
	await process_frame
	check(not sound.surf.playing,"El menú abre en silencio")
	for i in 3:
		flow.profile = i
		flow.start_poem()
		check(flow.poem_alpha()==0.0,"Poema en negro")
		flow._process(0.75)
		check(is_equal_approx(flow.poem_alpha(),0.5),"Entrada gradual")
		flow._process(2.0)
		check(flow.poem_alpha()==1.0,"Lectura")
		flow.time = flow.POEM_END-0.675
		check(is_equal_approx(flow.poem_alpha(),0.5),"Salida gradual")
		flow._process(0.7)
		check(flow.mode==flow.Mode.DARK,"Avance automático")
	flow._process(1.1)
	check(sound.surf.playing and sound.surf.stream.loop,"Entrada del mar en negro")
	flow._process(1)
	check(flow.mode==flow.Mode.TALK and ui.position.x>0,"Diálogo desde la derecha")
	await create_timer(0.5).timeout
	check(is_zero_approx(ui.position.x),"Se completa el desplazamiento")
	var region: Rect2 = ui._region(0)
	check(not ui.transcript.get_rect().intersects(region),"Área de clic despejada")
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.pressed = true
	click.position = region.get_center()
	root.push_input(click,true)
	check(flow.topic=="bread","Seleccionar opción con ratón")
	check(flow.history.size()==3 and ui.position.x==0,"Respuesta sin reiniciar el panel")
	flow.choose()
	check(flow.history.is_empty() and ui.transcript.get_parsed_text().is_empty(),"Cerrar la conversación")
	for key in ["mara","net","muelle","herb"]:
		flow.run.pos = world.stops[key].position+Vector2(-49,43)
		flow.walk()
		var p: Vector2 = world.camera.position
		flow.interact(key)
		check(p==world.camera.position,"Cámara fija al hablar con " + key)
		check(flow.history.size()==1 and (key=="mara" or not ui.transcript.get_parsed_text().contains("¿A la sombra")),"Historial independiente")
		flow.back()
		check(p==world.camera.position,"Cámara fija al volver")
	flow.still = true
	flow.interact("net")
	check(ui.position==Vector2.ZERO and ui.modulate.a==1.0,"Reducir movimiento")
	check(sound.coast_mix(Vector2(1580,928))>sound.coast_mix(flow.run.spawn),"Oleaje por ubicación")
	for stream in sound.calls:
		check(stream.get_length()>5.0 and not stream.loop,"Llamada de gaviota")
	sound.update(4.5,flow.run.pos,true,false)
	check(sound.birds.playing and sound.next_call>=8,"Intervalos de aves")
	sound.enabled = false
	flow._process(0.1)
	check(not sound.surf.playing and not sound.birds.playing,"Silenciar")
	DirAccess.remove_absolute(flow.run.path)
	OS.delay_msec(240) # El hilo de audio usa tiempo real con --fixed-fps.
	await process_frame
	await process_frame
	print("%d comprobaciones de ambiente e interfaz, %d fallos" % [passed,failed])
	quit(1 if failed else 0)
