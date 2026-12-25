extends Node2D

const LABELS = {"mara":"Hablar con Mara", "patio":"Mesa del patio", "muelle":"Mesa del muelle",
	"herb":"Examinar la planta", "post":"Leer las marcas", "net":"Hablar con Silvio"}
const SPEED = 222.0
@onready var player: CharacterBody2D = $Plaza/Huesped
@onready var camera: Camera2D = $Camara
var run
var stops := {}
var elapsed := 0.0
var walking := false
var facing := 1
var at_lunch := false
var companions := {}
var waves := Node2D.new()

func _ready() -> void:
	waves.z_index = -1
	waves.draw.connect(_ripples)
	add_child(waves)
	for piece in $Plaza.get_children():
		if "interaction" in piece and piece.interaction != "":
			stops[piece.interaction] = piece
	for id in ["mara","net"]:
		companions[id] = stops[id].position

func _ripples() -> void:
	for i in 77:
		var p := Vector2(1321+(i*67)%581+6*sin(i+elapsed), 80+(i*137)%742)
		if p.y > 665 and p.x < 1405:
			continue
		waves.draw_line(p,p+Vector2(11+9*sin(i+elapsed),0),Color("e5ffdca0"),1.8)

func can_stand(p: Vector2) -> bool:
	# Los bordes delimitan el tránsito. Para restaurar posiciones también se valida el interior.
	var shore: CollisionPolygon2D = $Bordes/Orilla
	if not Geometry2D.is_point_in_polygon(shore.to_local(to_global(p)),shore.polygon):
		return false
	var query := PhysicsShapeQueryParameters2D.new()
	query.shape = $Plaza/Huesped/Pies.shape
	query.transform = Transform2D(0,p)
	query.collision_mask = 1
	return get_world_2d().direct_space_state.intersect_shape(query,1).is_empty()

func place(dialog: bool) -> void:
	var focus: Vector2 = run.pos
	if at_lunch:
		focus = stops[run.lunch].position
		stops.mara.position = focus + Vector2(-78,0)
		stops.net.position = focus + Vector2(78,0)
	else:
		for key in companions:
			stops[key].position = companions[key]
	for key in stops:
		stops[key].markers = not dialog
		stops[key].loaf = key == run.lunch
		stops[key].queue_redraw()
	player.position = focus + Vector2(0,-37) if at_lunch else run.pos
	player.coat = Color(run.host().coat)
	player.markers = not dialog
	player.facing = facing
	player.stride = 0
	player.queue_redraw()
	frame(dialog,focus)

func frame(dialog: bool, focus: Vector2) -> void:
	# El panel ocupa los últimos 470 px. El encuadre mantiene la acción a la izquierda.
	var x := clampf(focus.x + (233 if dialog else 0),640,1730 if dialog else 1280)
	camera.position = Vector2(x,clampf(focus.y+18,360,760)).round()

func walk(dir: Vector2, dt: float, still := false) -> void:
	if dir.x != 0:
		facing = 1 if dir.x > 0 else -1
	var prior := player.position
	player.velocity = dir*SPEED
	player.move_and_slide()
	run.pos = player.position
	walking = not still and player.position.distance_to(prior) > 0.05
	if not still:
		elapsed += dt
		waves.queue_redraw()
	player.facing = facing
	player.stride = (3 if int(elapsed*7)%2 else -3) if walking else 0
	player.queue_redraw()
	frame(false,run.pos)

func nearest() -> String:
	var best := 100.0
	var found := ""
	for key in stops:
		var dist: float = run.pos.distance_to(stops[key].position)
		if dist < best:
			best = dist
			found = key
	return found

func district() -> String:
	if run.pos.y > 851:
		return "Muelle" if run.pos.x > 1325 else "Ribera"
	if run.pos.y > 660 and absf(run.pos.x-835) < 90:
		return "Puerta de la Sal"
	return "Pueblo alto"
