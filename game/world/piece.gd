@tool
extends Node2D

# Origen local al pie de la pieza. La textura sustituye solo el dibujo base.
@export var kind := "":
	set(value):
		kind = value
		queue_redraw()
@export_range(0,2) var style := 0:
	set(value):
		style = value
		queue_redraw()
@export var interaction := ""
@export var artwork: Texture2D:
	set(value):
		artwork = value
		queue_redraw()
@export var offset := Vector2.ZERO:
	set(value):
		offset = value
		queue_redraw()

var limbs := [true,true,true,true,true,true]
var loaf := false
var markers := true
var facing := 1
var stride := 0
var coat := Color("31596a")
var rng := RandomNumberGenerator.new()

func _box(x: float,y: float,w: float,h: float,c: Color):
	draw_rect(Rect2(x,y,w,h),c)

func _oval(x: float,y: float,w: float,h: float,c: Color):
	draw_set_transform(Vector2(x,y),0,Vector2(1,h/w))
	draw_circle(Vector2.ZERO,w,c)
	draw_set_transform(Vector2.ZERO)

func _poly(coords: Array, c: Color):
	var pts := PackedVector2Array()
	for i in range(0,coords.size(),2):
		pts.append(Vector2(coords[i],coords[i+1]))
	draw_colored_polygon(pts,c)

func _window(x: int,y: int):
	_box(x-15,y-32,30,34,"795138")
	_box(x-11,y-29,22,28,"304640")
	_box(x-1,y-29,2,28,"e8ba76")
	_box(x-12,y-16,24,2,"e8ba76")
	_box(x-19,y-2,38,5,"fbe2b1")

func _house():
	var roof: Color = [Color("b35336"),Color("546762"),Color("984432")][style]
	_poly([-109,0,110,-58,145,19,-79,19],"392d3052")
	_box(-110,-148,220,148,"edce9d")
	_box(-110,-86,220,26,"ae7650")
	_box(-110,-13,220,13,"a47b57")
	for side in [-1,1]:
		_box(side*97-4,-70,8,68,"684030")
		_window(side*63,-18)
		_box(side*63-18,-18,37,7,"a45832")
		for i in 9:
			_oval(side*63+rng.randi_range(-17,17),-21,5,5,"78813e")
	_box(-22,-52,44,52,"92623d")
	_box(-17,-49,34,49,"513829")
	_box(-25,0,50,7,"f2d4a0")
	_oval(10,-22,2,2,"edc65e")
	_box(-120,-178,240,105,roof.darkened(0.42))
	for j in 9:
		for k in 15:
			var tile := roof.lightened(rng.randf_range(-0.1,0.18))
			_box(-120+k*16,-178+j*11,15,10,tile)
			_box(-120+k*16,-170+j*11,13,2,tile.lightened(0.11))
	_box(-122,-181,244,8,roof.lightened(0.24))
	_box(50,-202,25,52,"dbac78")
	_box(46,-202,33,8,"704735")

func _stone(x: int,y: int,cols: int,rows: int):
	_box(x,y,cols*30,rows*16,"88694f")
	for row in rows:
		var dx := 0
		while dx < cols*30:
			var w := mini(15 if row%2 and dx == 0 else 30,cols*30-dx)
			_box(x+dx,y+row*16,w-1,15,Color("c3a97e").lightened(rng.randf_range(-0.12,0.16)))
			dx += w

func _tower():
	_poly([-60,0,60,-46,106,23,-23,23],"3c342c55")
	_stone(-60,-208,4,13)
	_box(32,-207,28,207,"49363251")
	_box(-60,-208,120,31,"63413270")
	_box(-67,-218,134,31,"82654d")
	_box(-68,-219,136,11,"edd2a1")
	for i in 5:
		_box(-67+28*i,-240,21,25,"c0a77c")
		_box(-68+28*i,-242,23,6,"f7dbac")
	for y in [-144,-77]:
		_box(-20,y,10,28,"403430")
		_box(11,y,10,28,"403430")
	_box(-65,-13,130,13,"99744e")
	_box(-65,-17,130,6,"e8c999")
	if style == 1:
		_box(-36,-306,72,84,"dfbe8a")
		_box(-23,-296,46,60,"503730")
		_poly([-53,-304,0,-371,53,-304],"9c4931")
		_poly([0,-371,17,-304,53,-304],"72362b")
		_box(-2,-297,4,24,"fff0bc")
		_poly([-19,-249,-12,-277,9,-277,19,-249],"d9973b")
	else:
		_box(-3,-292,5,90,"5d4130")
		_poly([0,-292,62,-284,44,-273,66,-265,0,-265],"9c4131")
		_box(-38,-163,16,89,"ac4935")
		_poly([-38,-74,-22,-74,-30,-56],"ac4935")

func _gate():
	# El arco permanece por delante. Las dos torres son sólidos independientes.
	_stone(-90,-192,6,5)
	for i in 6:
		_box(-90+i*32,-210,19,22,"d4b486")
	_box(-91,-195,182,6,"ecd5a2")
	_box(-90,-119,180,8,"816044")
	for side in [-1,1]:
		_poly([side*90,-113,side*90,0,side*71,0,side*71,-56,side*52,-84,side*24,-103,0,-113],"937353")
		_poly([side*80,-109,side*71,-56,side*52,-84,side*24,-103,0,-109],"e7c992")
	_oval(0,-153,25,25,"836140")
	_oval(0,-153,21,21,"374e47")
	for i in 3:
		_oval([-8,8,0][i],[-149,-149,-162][i],4,4,"ebc880")

func _tree():
	_oval(15,1,47,16,"30342746")
	_box(-9,-59,18,61,"714831")
	_box(-6,-30,6,30,"ac7846")
	if kind == "cipres":
		for j in 4:
			_oval(0,-64-j*20,26-4*j,43,Color("314f3f").lightened(j*0.06))
		return
	var base: Color = [Color("48633f"),Color("36604b"),Color("697633")][style]
	for i in 42:
		var a := rng.randf()*TAU
		var x := cos(a)*rng.randf_range(3,57)
		var y := -81+sin(a)*rng.randf_range(5,38)
		var size := rng.randf_range(16,32)
		var c := base.lerp(Color("bbbc58"),clampf((-y-x*0.22-44)/100,0,1))
		_oval(x,y,size,size*0.87,c)
		_oval(x-4,y-5,size*0.75,size*0.62,c.lightened(0.09))
		if i%3 == 0:
			_oval(x-6,y-4,3,3,"f7cf66")

func _person():
	var hair := Color("442d24")
	var fabric := coat
	if kind == "mara":
		fabric = Color("ab4831")
		hair = Color("eddbaf")
	elif kind == "silvio":
		fabric = Color("375e55")
		hair = Color("77482d")
	_oval(3,1,19,7,"3a2b2b55")
	draw_set_transform(Vector2.ZERO,0,Vector2(facing,1))
	for s in [-1,1]:
		if limbs[4 if s>0 else 5]: _box(s*6-4,-15+s*stride,9,15,"3d2724")
	_poly([-16,-8,-11,-36,10,-36,16,-8],fabric)
	_box(-12,-24,24,4,fabric.darkened(0.4))
	if kind == "player":
		for side in [-1,1]:
			if limbs[2 if side>0 else 3]:
				_box(side*14-4,-33,8,17,fabric.darkened(0.17))
				draw_circle(Vector2(side*14,-15),4,Color("d59c64"))
			else:
				_box(side*12-3,-31,7,6,"e4d1ab")
	_box(-12,-36,24,5,"fbe5b8")
	draw_circle(Vector2(2,-44),12,Color("532e22"))
	draw_circle(Vector2(3,-44),11,Color("f2b684"))
	draw_circle(Vector2(-2,-50),11,hair)
	draw_circle(Vector2(-6,-44),7,hair)
	if kind == "mara":
		draw_circle(Vector2(-11,-51),6,hair)
		_box(-9,-20,18,11,"e0c49b")
	elif kind == "silvio":
		_box(-11,-56,25,7,"613d2d")
		_box(2,-39,10,7,hair)
	_box(9,-45,2,3,"372b26")
	draw_set_transform(Vector2.ZERO)

func _furniture():
	match kind:
		"mesa":
			_box(-48,-15,96,25,"6b4027")
			_box(-55,-37,110,38,"a7653d")
			_box(-21,-37,42,43,"fff2cf")
			for x in [-37,37]:
				_oval(x,-17,11,8,"ffdb97")
				_oval(x,-17,8,6,"d29960")
		"pan":
			_box(-81,-62,162,62,"815132")
			_box(-81,-65,162,50,"c59158")
			for i in 8:
				_oval(-68+i*19,-33,8,13,"ffd383")
				_box(-71+i*19,-38,7,2,"a75c27")
			for i in 10:
				var c := Color("a54832") if i%2 else Color("ffdfa9")
				_box(-90+i*18,-110,18,55,c)
				_oval(-81+i*18,-55,9,8,c)
		"poste":
			_box(-8,-93,16,97,"634833")
			for i in 9:
				_box(-8,-85+i*9,11 if i%2 else 16,3,"ffedb3")
		"romero":
			for i in 38:
				var x := rng.randf_range(-30,30)
				var y := rng.randf_range(-26,1)
				_oval(x,y,6,11,"447451")
				_oval(x,y,2,3,"dabbe3")
		"pozo":
			_box(-42,-32,84,27,"926749")
			_oval(0,-6,42,16,"926749")
			_oval(0,-34,46,24,"f1d1a1")
			_oval(0,-34,34,16,"354944")
			for x in [-35,31]:
				_box(x,-90,6,61,"694124")
			_box(-45,-87,90,6,"6d4a32")
			_box(0,-84,2,54,"edc378")
		"cajas":
			_box(-32,-44,64,51,"78462a")
			for i in 4:
				_box(-30+i*15,-42,13,46,"b47b4a")
			_box(-34,-45,68,14,"d8a063")
			draw_line(Vector2(-27,0),Vector2(27,-29),Color("744528"),6)
		"red":
			for x in [-54,51]:
				_box(x,-61,6,64,"724331")
			for i in 12:
				draw_line(Vector2(-53+i*8,-54),Vector2(-36+i*8,-8),Color("8d704f"),2)
				draw_line(Vector2(-36+i*8,-54),Vector2(-53+i*8,-8),Color("8d704f"),2)
			_box(-54,-56,110,4,"edddae")

func _draw():
	rng.seed = 93+style
	if artwork:
		draw_texture(artwork,offset-Vector2(artwork.get_width()*0.5,artwork.get_height()))
	else:
		match kind:
			"casa": _house()
			"cobertizo":
				_box(-108,-80,218,84,"73482d")
				for k in 15:
					_box(-107+14*k,-80,13,78,"97643f")
				_box(-114,-99,229,46,"40504b")
				for k in 18:
					_box(-113+k*13,-97,11,40,"567167")
				_box(-119,-101,239,7,"92a488")
				_box(-21,-47,42,50,"44312a")
				_window(62,-10)
				_window(-62,-10)
				_box(-115,1,226,5,"573b2b")
			"torre": _tower()
			"arco": _gate()
			"olivo","cipres": _tree()
			"muralla":
				_stone(-75,-80,5,5)
				_box(-76,-83,152,9,"edd6a4")
			"player","mara","silvio": _person()
			"judge":
				_oval(0,0,26,7,"2a2a2960")
				for x in [-12,6]:
					_box(x,-26,9,26,"303234")
				_poly([-20,-18,-14,-55,14,-55,20,-18],"16242a")
				_poly([-21,-55,-3,-62,17,-53,8,-37,-13,-40],"566467")
				_box(-11,-74,20,24,"687a79")
				_box(-10,-66,16,4,"101d25")
				draw_line(Vector2(-44,-63),Vector2(23,-24),Color("433b30"),5)
				_poly([-46,-69,-31,-56,-41,-45,-61,-48],"253436")
			"bell":
				_oval(0,-2,52,16,"675944")
				_poly([-42,-10,-29,-34,-22,-76,20,-76,30,-34,42,-10],"627866")
				_poly([-36,-14,-18,-71,-5,-72,-14,-17],"9eab80")
				_oval(0,-9,43,9,"b59e63")
				_oval(0,-5,37,6,"39392d")
				draw_arc(Vector2(0,-76),10,PI,TAU,15,Color("71603e"),5)
			_: _furniture()
	if loaf:
		_oval(0,-18,13,10,"ab572b")
		_oval(0,-21,12,9,"eba842")
		_box(-5,-22,10,3,"fef2ba")
	if markers and interaction != "":
		var y: int = {"judge":-91,"bell":-99,"mesa":-54,"poste":-105,"romero":-54}.get(kind,-76)
		_oval(0,y,6,6,"493226")
		_oval(0,y,3.5,3.5,"ffe6a2")
	if markers and kind == "player":
		_poly([-8,-76,8,-76,0,-65],"183f3d")
