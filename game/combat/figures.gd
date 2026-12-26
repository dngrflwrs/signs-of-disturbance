extends RefCounted

const SOURCE = ["40_Cabeza","30_Torso","60_Brazo_D","70_Brazo_I","10_Pierna_D","20_Pierna_I","50_Hacha"]
const PINS = [Vector2(759,154),Vector2(790,417),Vector2(476,506),Vector2(849,656),Vector2(516,1133),Vector2(930,1114)]
const ORIGIN := Vector2(209,40)
const SIZE := 0.311
const LANES = [222.0,457.0,692.0]
var layers: Array[Texture2D] = []

func _init():
	for file in SOURCE:
		var path: String = "res://combat/art/"+file+".png"
		if FileAccess.file_exists(path):
			var img:=Image.new()
			img.load_png_from_buffer(FileAccess.get_file_as_bytes(path))
			img.generate_mipmaps()
			layers.append(ImageTexture.create_from_image(img))
		else:
			layers.append(load(path))

func anchor(i:int) -> Vector2:
	return ORIGIN+PINS[i]*SIZE

func pick(p:Vector2,m) -> int:
	var best := 30.0
	var result := -1
	for i in 6:
		var d := p.distance_to(anchor(i))
		if m.hp[i] and d < best:
			result = i
			best = d
	if result>=0: return result
	var uv := (p-ORIGIN)/SIZE
	if not Rect2(0,0,1200,1400).has_point(uv): return -1
	for i in [3,2,0,1,5,4]:
		if m.hp[i] and layers[i].is_pixel_opaque(int(uv.x),int(uv.y)):
			if i==1 and uv.y<730:
				if uv.x<615 and m.hp[2]: return 2
				if uv.x>926 and m.hp[3]: return 3
			return i
	return -1

func enemy(c: Node2D,m,pose:int):
	# Las mangas forman parte del torso. Los guantes acompañan al mango.
	var strike := pose==2
	var lean := 0.0
	var drop := Vector2.ZERO
	if strike:
		lean = (m.aim-1)*0.10 if m.zones.size()==1 else -0.09
		drop = Vector2((m.aim-1)*27,19)
	elif pose==1:
		lean=0.035
	elif m.open:
		lean=-0.07
		drop.y=9
	var root := ORIGIN+drop
	var body := Transform2D(lean,Vector2.ZERO).scaled(Vector2.ONE*SIZE)
	var pivot := Vector2(750,1040)
	body.origin = root+pivot*SIZE-body.basis_xform(pivot)
	for i in [4,5,1,0,6,2,3]:
		if i==6 and not m.has_axe(): continue
		if i!=6 and not m.hp[i]: continue
		var t := body
		if i in [4,5]:
			t = Transform2D(0,ORIGIN).scaled_local(Vector2.ONE*SIZE)
		elif i in [6,2,3]:
			var delta := Vector2.ZERO
			var angle := 0.0
			if m.has_axe():
				if pose==1:
					angle=0.23 if m.zones.size()==1 else -0.21
					delta=Vector2(8,-34)
				elif strike:
					angle=-0.82 if m.zones.size()==1 else -0.45
					delta=Vector2(-32,90)
			elif pose!=0:
				delta=Vector2(-50,-105) if strike else Vector2(18,28)
			var joint := Vector2(645,608)
			t=body*Transform2D(angle,joint+delta-joint.rotated(angle))
		if i in [2,3] and pose!=0:
			c.draw_set_transform(Vector2.ZERO)
			var elbow := Vector2(494,454) if i==2 else Vector2(954,579)
			var wrist := Vector2(488,501) if i==2 else Vector2(897,641)
			var a := body*elbow
			var b := t*wrist
			c.draw_line(a,b,Color("1d292d"),23,true)
			c.draw_line(a+Vector2(3,0),b+Vector2(3,0),Color("384449"),9,true)
		c.draw_set_transform_matrix(t)
		c.draw_texture(layers[i],Vector2.ZERO)
	c.draw_set_transform(Vector2.ZERO)

func poly(c:Node2D,coords:Array,color:Color):
	var arr:=PackedVector2Array()
	for i in range(0,coords.size(),2):
		arr.append(Vector2(coords[i],coords[i+1]))
	c.draw_colored_polygon(arr,color)

func hero(c:Node2D,m,x:float,coat:Color,pose:int):
	# Cámara a la espalda. Negro de la capa, hombreras y acero en planos separados.
	var attack := pose==1
	var shielding: bool = m.action=="block" and pose==0 and c.phase==c.Phase.DEFEND
	var ready: bool = m.charge==3 or (m.used_power and attack)
	c.draw_set_transform(Vector2(x,609),0,Vector2(1,0.21))
	c.draw_circle(Vector2.ZERO,67,Color("03111495"))
	c.draw_set_transform(Vector2(x,608-(26 if attack else 0)))
	for side in [-1,1]:
		if m.hero.present[4 if side>0 else 5]:
			c.draw_line(Vector2(12*side,-54),Vector2(side*22,0),Color("13191c"),18)
			c.draw_line(Vector2(20*side,-25),Vector2(side*23,-6),Color("5e6054"),11)
	var dark := coat.darkened(0.43)
	poly(c,[-25,-119,24,-119,38,-99,24,-73,37,-25,8,-33,-6,-20,-41,-28,-25,-74,-38,-95],dark)
	poly(c,[-16,-105,8,-109,16,-81,5,-41,-20,-28,-13,-77],coat)
	poly(c,[-30,-104,0,-125,32,-101,23,-88,-12,-80],coat.lightened(0.11))
	poly(c,[-25,-73,24,-78,25,-68,-25,-63],"8e6b48")
	for side in [-1,1]:
		if not m.hero.present[2 if side>0 else 3]: continue
		poly(c,[side*20,-114,side*38,-110,side*45,-92,side*27,-92],"889187")
		c.draw_line(Vector2(side*35,-95),Vector2(side*45,-72),Color("263236"),14)
	if m.hero.present[3]:
		var y := -106 if shielding else -69
		c.draw_set_transform(Vector2(x-46,608+y),0,Vector2(0.71,1))
		for pair in [[34,"b4a17d"],[31,"22383b"],[24,"445252"],[10,"ac9265"]]:
			c.draw_circle(Vector2.ZERO,pair[0],Color(pair[1]))
		c.draw_set_transform(Vector2(x,608-(26 if attack else 0)))
	if m.hero.present[2]:
		var h := Vector2(46,-76)
		var tip := Vector2(87,-160)
		if attack: tip=Vector2(15,-186)
		if m.action=="parry" and c.phase==c.Phase.DEFEND: tip=Vector2(-35,-133)
		var tint := Color("ffd07a") if ready else Color("e1dbbf")
		var d := (tip-h).normalized()
		var edge := d.orthogonal()
		if ready: c.draw_line(h,tip,Color("ffc05955"),16,true)
		c.draw_line(h-d*12,h+d*13,Color("865038"),6)
		c.draw_line(h+d*13,tip,tint,6,true)
		c.draw_line(h+d*13+edge*2,tip,Color("ffffff"),1.7,true)
		c.draw_line(h+d*13-edge*13,h+d*13+edge*13,Color("d7a65c"),5)
	c.draw_circle(Vector2(0,-131),19,Color("131b1e"))
	poly(c,[-18,-143,-8,-152,9,-151,18,-139,18,-117,8,-111,-17,-117],"374442")
	poly(c,[-18,-143,-8,-152,6,-151,-8,-139,-8,-117,-17,-117],"657269")
	poly(c,[-21,-119,-6,-123,21,-120,27,-109,3,-101,-28,-111],"a4744b")
	c.draw_set_transform(Vector2.ZERO)
