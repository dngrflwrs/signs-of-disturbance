extends Node2D

# Las coordenadas marcan los pies. Las zonas de uso son independientes del dibujo.
const STOPS = {
	"mara": [Vector2(626, 304), "Hablar con Mara"],
	"patio": [Vector2(267, 365), "Mesa del patio"],
	"muelle": [Vector2(1100, 365), "Mesa del muelle"],
	"herb": [Vector2(420, 175), "Examinar la planta"],
	"post": [Vector2(965, 255), "Leer las marcas"],
	"net": [Vector2(768, 549), "Hablar con Silvio"]
}
const TABLE = Vector2(51, 24)
const TREES = [[110,272,72],[190,325,55],[316,196,43],[66,478,56],[367,515,65],
	[868,514,51],[942,120,47],[734,131,37],[39,194,56],[262,580,49],[922,665,62]]
const HOUSES = [[-37,145,307,154],[460,147,226,144],[750,107,147,122],
	[-38,680,260,155],[452,718,260,156]]
const PIER = Rect2(917, 328, 270, 98)
const SPEED = 205.0
var run
var elapsed := 0.0
var walking := false
var at_lunch := false
var facing := 1
var backdrop := Node2D.new()
var rng := RandomNumberGenerator.new()

func _ready() -> void:
	add_child(backdrop)
	backdrop.show_behind_parent = true
	backdrop.draw.connect(_landscape)

func can_stand(p: Vector2) -> bool:
	if not Rect2(43, 152, 902, 458).has_point(p) and not PIER.has_point(p):
		return false
	if Rect2(543,152,180,134).has_point(p):
		return false
	if p.x < 204 and p.y > 503 or (p.x > 858 and p.y < 194):
		return false
	for tree in TREES:
		if p.distance_to(Vector2(tree[0], tree[1])) < 25:
			return false
	for key in STOPS:
		var d: Vector2 = (p - STOPS[key][0]).abs()
		var size := TABLE if key in run.SITES else Vector2(20, 14)
		if d.x < size.x and d.y < size.y:
			return false
	return true

func walk(dir: Vector2, dt: float) -> void:
	walking = dir != Vector2.ZERO
	if dir.x != 0:
		facing = 1 if dir.x > 0 else -1
	var shift := dir * SPEED * minf(dt, 0.06)
	for step in [Vector2(shift.x, 0), Vector2(0, shift.y)]:
		if can_stand(run.pos + step):
			run.pos += step

func nearest() -> String:
	var best := 92.0
	var found := ""
	for key in STOPS:
		var dist: float = run.pos.distance_to(STOPS[key][0])
		if dist < best:
			best = dist
			found = key
	return found

func _process(delta: float) -> void:
	if visible and is_processing():
		elapsed += delta
		queue_redraw()

func _rect(p: Vector2, w: float, h: float, c: Color) -> void:
	backdrop.draw_rect(Rect2(p, Vector2(w,h)), c)

func _oval(p: Vector2, w: float, h: float, c: Color) -> void:
	backdrop.draw_set_transform(p, 0, Vector2(1, h/w))
	backdrop.draw_circle(Vector2.ZERO, w, c)
	backdrop.draw_set_transform(Vector2.ZERO)

func _poly(a: Array, c: Color) -> void:
	backdrop.draw_colored_polygon(PackedVector2Array(a), c)

func _cottage(x: float, y: float, w: float, h: float) -> void:
	var p := Vector2(x,y)
	_poly([p, p+Vector2(w,-66), p+Vector2(w+50,13),p+Vector2(12,13)], Color("44372750"))
	_rect(p+Vector2(0,-h), w, h, Color("ebcd98"))
	_rect(p+Vector2(0,-68), w, 17, Color("956443"))
	_rect(p+Vector2(0,-9), w, 9, Color("ac8360"))
	_rect(p+Vector2(w/2-18,-46),36,46,Color("684437"))
	_rect(p+Vector2(w/2-13,-42),25,42,Color("432f2a"))
	_rect(p+Vector2(w/2-23,0),46,6,Color("f0d6a7"))
	for wx in [x+18,x+w-48]:
		_rect(Vector2(wx,y-43),30,26,Color("855040"))
		_rect(Vector2(wx+4,y-40),22,21,Color("374c45"))
		_rect(Vector2(wx+14,y-40),2,21,Color("f2d699"))
		_rect(Vector2(wx-3,y-17),36,4,Color("fbdfa4"))
		_oval(Vector2(wx+14,y-17),15,5,Color("878b4f"))
	_rect(p+Vector2(-13,-h-4), w+26, h-54, Color("783f31"))
	for j in int((h-55)/11):
		var tx := x-11
		while tx < x+w+10:
			var shade := Color("bc6140").lightened(rng.randf_range(-0.13,0.2))
			_rect(Vector2(tx,y-h+11*j),minf(16,x+w+10-tx),10,shade)
			tx += 17
	_rect(p+Vector2(-14,-h-6), w+28, 6, Color("eda164"))
	_rect(p+Vector2(w*0.72,-h-26),20,47,Color("d6aa76"))
	_rect(p+Vector2(w*0.72-4,-h-26),28,7,Color("754138"))

func _tree(p: Vector2, r: int) -> void:
	_oval(p+Vector2(19,0), r*0.92, r*0.45, Color("383b2a55"))
	_rect(p+Vector2(-7,-49),14,51,Color("66482f"))
	_rect(p+Vector2(-5,-30),4,30,Color("ac7846"))
	for k in 42:
		var a := rng.randf()*TAU
		var q := p+Vector2(0,-r)+Vector2(cos(a),sin(a)*0.77)*rng.randf_range(0,r*0.79)
		var size := rng.randf_range(0.25,0.46)*r
		var shade := Color("365e49").lerp(Color("bec05a"),clampf((p.y-q.y-r*0.32)/(r*1.6),0,1))
		_oval(q,size,size*0.79,shade)
		_oval(q-Vector2(4,5),size*0.75,size*0.55,shade.lightened(0.09))
		if k%3 == 0:
			_oval(q,3,3,Color("ffd67f"))

func _landscape() -> void:
	rng.seed = 527
	_rect(Vector2.ZERO,1280,720,Color("429591"))
	for j in 4:
		var coast := [Vector2(954,0)]
		for i in 91:
			var x: float = 984 + [100, 58, 26, 21][j] + 18.0*cos(i*0.123+j*0.14) + 6*sin(0.5*i+j)
			coast.append(Vector2(x, i*8))
		coast.append(Vector2(954,720))
		_poly(coast,[Color("5daca0"),Color("87c6a9"),Color("fff0c0"),Color("e6c68f")][j])
	_rect(Vector2.ZERO,964,720,Color("e6c68f"))
	_rect(Vector2.ZERO,929,720,Color("acb468"))
	for p in [Vector2(106,384),Vector2(519,363),Vector2(593,202),Vector2(835,350),Vector2(645,539)]:
		for k in 32:
			_oval(p+Vector2(rng.randf_range(-88,88),rng.randf_range(-42,42)),193,97,Color("e8ca91"))
	for k in 85:
		var y := rng.randf()*710
		var x := 1014.0 + 18.0*cos(y*0.0154) + rng.randf_range(2,42)
		_oval(Vector2(x,y),rng.randf_range(1,4),1.4,Color("e3f2c699"))
	for k in 1350:
		var p := Vector2(rng.randf()*952,rng.randf()*720)
		_oval(p,rng.randf_range(2,9),rng.randf_range(1,3), Color("fff0be68") if k%3 else Color("78493629"))
	for i in 18:
		var p := Vector2(919+16*i,310)
		_rect(p,16,131,Color("724f37"))
		_rect(p,15,127,Color("b58154") if i%3 else Color("c8925b"))
		_rect(p,2,127,Color("f1bc7b"))
		if i%4 == 1:
			for j in [0,127]:
				_rect(p+Vector2(-3,j-6),13,17,Color("573c31"))
				_oval(p+Vector2(3,j-6),7,5,Color("efcf8c"))
	for h in HOUSES:
		_cottage(h[0],h[1],h[2],h[3])
	for t in TREES:
		_tree(Vector2(t[0],t[1]),t[2])
	# Puesto del pan y toldo de lona
	_rect(Vector2(558,211),150,70,Color("765036"))
	_rect(Vector2(563,215),140,48,Color("c68d53"))
	for k in 8:
		_oval(Vector2(578+k*15,249),6,11,Color("ffcd72"))
		_rect(Vector2(576+k*15,245),5,2,Color("ab642a"))
	for i in 10:
		var c := Color("a64c34") if i%2 else Color("ffdfab")
		_rect(Vector2(548+i*17,179),17,46,c)
		_oval(Vector2(556+i*17,224),8.5,7,c.darkened(0.07))
	for side in [0,1]:
		var origin := Vector2(73+side*589,83-side*22)
		for i in 18:
			var p := origin+Vector2(i*24, sin(i*PI/18.0)*67)
			var q := origin+Vector2((i+1)*24,sin((i+1)*PI/18.0)*67)
			backdrop.draw_line(p,q,Color("644732"),1.6,true)
			_poly([p,q-Vector2(6,0),(p+q)/2+Vector2(0,20)], [Color("ffeab2"),Color("ce6448"),Color("32645c")][i%3])
	for i in 42:
		var p := Vector2(421+rng.randf_range(-27,26),169+rng.randf_range(-11,10))
		_oval(p,6,11,Color("447451"))
		_oval(p,2,3,Color("d0bcdb"))
	_rect(Vector2(957,195),15,67,Color("6c4e37"))
	for i in 6:
		_rect(Vector2(957,200+i*9),10 if i%2 else 15,2,Color("ffecbc"))
	for key in run.SITES:
		var p: Vector2 = STOPS[key][0]
		_rect(p-Vector2(41,9),83,25,Color("69412f"))
		_rect(p-Vector2(48,25),96,33,Color("a76b41"))
		_rect(p-Vector2(21,25),42,38,Color("fff1c7"))
		for dx in [-33,32]:
			_oval(p+Vector2(dx,-9),10,7,Color("f7d19a"))
			_oval(p+Vector2(dx,-9),7,5,Color("dda770"))

func _person(p: Vector2, coat: Color, hair: Color, stride: int, look: int) -> void:
	draw_set_transform(p,0,Vector2(1,0.36))
	draw_circle(Vector2.ZERO,17,Color("382e2d52"))
	draw_set_transform(p,0,Vector2(look,1))
	for s in [-1,1]:
		draw_rect(Rect2(s*6-4,-13+s*stride,9,13),Color("433436"))
	draw_colored_polygon(PackedVector2Array([Vector2(-14,-9),Vector2(-10,-33),Vector2(9,-33),Vector2(14,-9)]),coat)
	draw_rect(Rect2(-11,-23,22,4),coat.darkened(0.38))
	draw_circle(Vector2(2,-39),11,Color("563b32"))
	draw_circle(Vector2(3,-39),10,Color("f6bd85"))
	draw_circle(Vector2(-2,-44),10,hair)
	draw_circle(Vector2(-5,-39),6,hair)
	draw_rect(Rect2(8,-40,2,3),Color("3a2928"))
	draw_rect(Rect2(-10,-33,21,4),Color("fce0a3"))
	draw_set_transform(Vector2.ZERO)

func _draw() -> void:
	for i in 84:
		var p := Vector2(1030+(i*83)%250+9*sin(elapsed+i), (i*137)%720)
		if p.y < 305 or p.y > 459 or p.x > 1218:
			draw_line(p,p+Vector2(14+9*sin(i+elapsed),0),Color("e3ffda96"),2)
	if at_lunch:
		draw_rect(Rect2(0,0,1280,720),Color("f9c36022"))
		var place: Vector2 = STOPS[run.lunch][0]
		_person(place+Vector2(-68,0),Color("b55339"),Color("e5d1aa"),0,1)
		_person(place+Vector2(68,0),Color("466b65"),Color("6e4227"),0,-1)
		_person(place+Vector2(0,-34),Color(run.host().coat),Color("422d26"),0,1)
		draw_circle(place-Vector2(0,11),10,Color("d98c35"))
		return
	for key in STOPS:
		var p: Vector2 = STOPS[key][0]
		if key == run.lunch:
			draw_circle(p-Vector2(0,11),11,Color("ae612e"))
			draw_circle(p-Vector2(1,14),9,Color("efa743"))
			draw_line(p-Vector2(4,11),p+Vector2(3,-19),Color("fff2bc"),3)
		var d := p-Vector2(0,69 if key not in ["herb","patio","muelle"] else 46)
		draw_circle(d,5,Color("503c30"))
		draw_circle(d,3,Color("ffe5a2"))
	_person(STOPS.mara[0],Color("b55339"),Color("e5d1aa"),0,-1)
	_person(STOPS.net[0],Color("466b65"),Color("6e4227"),0,1)
	var stride := (3 if int(elapsed*7)%2 else -3) if walking else 0
	_person(run.pos,Color(run.host().coat),Color("422d26"),stride,facing)
	var d: Vector2 = run.pos-Vector2(0,64)
	draw_colored_polygon(PackedVector2Array([d-Vector2(8,6),d+Vector2(8,-6),d+Vector2(0,4)]),Color("253e37"))
