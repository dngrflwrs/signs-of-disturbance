extends SceneTree

# Con --fixed-fps 60 se puede repetir la caminata sin depender del equipo.
const Main = preload("res://main.tscn")
var flow
var checks := 0
var failures := 0

func _initialize():
	call_deferred("play")

func check(ok:bool, label:String):
	checks += 1
	if not ok:
		failures += 1
		push_error("%s en %s" % [label,flow.run.pos])

func move(action: String, ticks: int):
	Input.action_press(action)
	for i in ticks:
		await physics_frame
	Input.action_release(action)
	await physics_frame

func play():
	flow = Main.instantiate()
	var slot := "user://coast-test-%s.json" % Time.get_ticks_usec()
	flow.run.path = slot
	root.add_child(flow)
	await physics_frame
	await physics_frame
	var w = flow.world
	flow.arrive()
	var key := InputEventKey.new()
	key.keycode = KEY_2
	key.pressed = true
	flow._unhandled_input(key)
	check(flow.topic == "bread" and flow.history[1].who == "Tú","Respuesta numérica e historial")
	flow.choose()
	check(w.can_stand(flow.run.pos),"Punto de partida")
	check(not w.can_stand(w.stops.net.position),"Silvio ocupa su espacio")
	check(not w.can_stand(w.get_node("Plaza/Olivo1").position),"Tronco sólido")
	check(w.can_stand(w.get_node("Plaza/Olivo1").position-Vector2(0,65)),"Caminar tras el follaje")
	check(w.get_node("Plaza").y_sort_enabled,"Orden de profundidad")
	check(not w.can_stand(Vector2(385,670)),"Casa sur")
	await move("east",44)
	check(absf(flow.run.pos.x-835)<8,"Alineación con la puerta")
	await move("south",124)
	check(flow.run.pos.y>858,"Cruzar el arco y la escalera")
	check(w.get_node("Plaza/PuertaDeLaSal").modulate.a==1.0,"Arco opaco")
	await move("south",60)
	check(flow.run.pos.y>990 and flow.run.pos.y<1016,"Borde del agua")
	await move("north",15)
	await move("east",106)
	check(flow.run.pos.x<1100 and flow.nearby=="net","Silvio bloquea el avance")
	flow.choose()
	check(flow.speaker=="Silvio","Conversar en la ribera")
	flow.back()
	await move("south",11)
	await move("east",61)
	await move("north",15)
	await move("east",81)
	check(flow.nearby=="muelle","Llegar andando a la mesa del muelle")
	flow.choose()
	flow.choose()
	check(flow.run.lunch=="muelle","Colocar el pan tras el recorrido")
	flow.choose()
	flow.choose()
	check(flow.topic=="song" and w.at_lunch,"Continuar sin vídeo asignado")
	flow.choose()
	flow.choose()
	flow.cursor=1
	flow.choose()
	check(flow.run.resonance==3 and flow.mode==flow.Mode.TITLE,"Tercer centro al volver al menú")
	flow.choose()
	check(flow.nearby=="muelle" and flow.run.lunch=="muelle","Restaurar el muelle")
	flow.title()
	var file := FileAccess.open(slot,FileAccess.WRITE)
	file.store_string('{"version":1,"host":"boticaria","x":579,"y":260,"lunch":"patio"}')
	file.close()
	flow.title()
	flow.choose()
	check(flow.run.lunch=="patio" and flow.run.host().id=="boticaria" and flow.run.pos==flow.run.spawn,"Migración 0.1.0")
	DirAccess.remove_absolute(slot)
	print("%d pruebas de recorrido, %d fallos" % [checks,failures])
	flow.ambience.enabled = false
	flow.ambience.silence()
	OS.delay_msec(240) # El hilo de audio usa tiempo real con --fixed-fps.
	await process_frame
	await process_frame
	quit(1 if failures else 0)
