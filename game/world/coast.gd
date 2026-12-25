@tool
extends Node2D

# La costa usa la misma escala que las piezas de village.tscn.
var rng := RandomNumberGenerator.new()

func box(x:float,y:float,w:float,h:float,c:Color):
	draw_rect(Rect2(x,y,w,h),c)

func oval(x:float,y:float,w:float,h:float,c:Color):
	draw_set_transform(Vector2(x,y),0,Vector2(1,h/w))
	draw_circle(Vector2.ZERO,w,c)
	draw_set_transform(Vector2.ZERO)

func pennants(a: Vector2, b: Vector2, sag: float):
	var p := a
	for i in range(1,21):
		var q := a.lerp(b,i*0.05) + Vector2(0,sin(i*PI/20)*sag)
		draw_line(p,q,Color("744336"),1.6,true)
		var tint: Color = [Color("cc6649"),Color("fbe7a8"),Color("38665b")][i%3]
		draw_colored_polygon(PackedVector2Array([p,q-Vector2(4,0),(p+q)*0.5+Vector2(2,19)]),tint)
		p = q

func boat(p: Vector2, scale_factor: float):
	draw_set_transform(p,0,Vector2.ONE*scale_factor)
	draw_colored_polygon(PackedVector2Array([Vector2(-67,-21),Vector2(59,-21),Vector2(35,2),Vector2(-43,2)]),Color("674231"))
	box(-3,-128,5,109,"784c2f")
	draw_colored_polygon(PackedVector2Array([Vector2(-7,-121),Vector2(-68,-35),Vector2(-7,-32)]),Color("f7db98"))
	draw_colored_polygon(PackedVector2Array([Vector2(6,-98),Vector2(49,-39),Vector2(6,-33)]),Color("d9814c"))
	draw_set_transform(Vector2.ZERO)

func _draw():
	rng.seed = 52
	box(-300,-200,2720,1600,"367f81")
	for j in 3:
		var coast := PackedVector2Array([Vector2(0,0)])
		for i in 79:
			coast.append(Vector2(1275+49*(2-j)+17*sin(i*0.17)+7*sin(i*0.37),10*i))
		for i in 125:
			coast.append(Vector2(1240-10*i,831+50*(2-j)+12*sin(i*0.17)))
		draw_colored_polygon(coast,[Color("42928e"),Color("58a69b"),Color("80bea6")][j])
	for i in 820:
		var x := rng.randi_range(0,2000)
		var y := rng.randi_range(0,1140)
		if x > 1230 or y > 739:
			box(x,y,rng.randf_range(3,35),2,"bee0bf70")
	# El lecho conserva restos de antiguos pilares.
	for i in 6:
		var p := Vector2(1340+i*62,693-i*24)
		oval(p.x,p.y,29,12,"bde5c2")
		oval(p.x,p.y,24,10,"67968b")
		box(p.x-12,p.y-27,24,28,"766f54")
		oval(p.x,p.y-27,12,7,"c1b883")
	boat(Vector2(1528,384),0.94)
	boat(Vector2(1777,233),0.57)
	boat(Vector2(1454,1060),0.74)
	# Estratos de roca al pie del pueblo alto.
	for i in 30:
		var x := i*43
		var d := rng.randi_range(92,147)
		oval(x,695+d,48,18,"e2e9c1")
		oval(x,689+d,48,20,"91c2a1")
		box(x-28,694,65,d,Color("916949").lightened(rng.randf_range(-0.16,0.15)))
		box(x-28,710,19,d-29,"64453580")
		box(x-23,710,5,d-42,"d3a06790")
		oval(x,698,45,22,"c18956")
	for i in 20:
		oval(1219,35*i,44,56,"c59962")
		oval(1215,35*i,29,40,"f8dd9e")
	box(-120,-90,1350,790,"a3ae63")
	for p in [Vector2(303,414),Vector2(665,407),Vector2(925,419),Vector2(833,615),Vector2(407,243)]:
		for k in 40:
			oval(p.x+rng.randf_range(-110,110),p.y+rng.randf_range(-60,60),rng.randf_range(100,220),rng.randf_range(75,137),"e4c48b")
	# El descansillo y los escalones conectan ambas orillas.
	for i in 16:
		box(467+i*57,1003,14,49,"624b35")
		oval(474+i*57,1053,12,3,"a8d7bf")
	box(458,842,884,187,"765a46")
	box(458,842,884,176,"dab477")
	for i in 16:
		box(751,697+10*i,168,10,"825e48")
		box(751,697+10*i,168,6,"edcf9a")
	for x in [740,908]:
		box(x,687,22,179,"967256")
		box(x+1,687,20,161,"dac08a")
		for i in 4:
			box(x-3,676+48*i,28,14,"775942")
			box(x-3,670+48*i,28,9,"ffe1a7")
	for i in 2350:
		var x := rng.randf_range(0,1223)
		var y := rng.randf_range(40,690)
		if i%6 == 0:
			x = rng.randf_range(467,1315)
			y = rng.randf_range(861,1008)
		oval(x,y,rng.randf_range(2,9),rng.randf_range(1,3),"fff5c659" if i%4 else "76573138")
	# Dos líneas de adoquines señalan el camino hacia la puerta.
	for i in 20:
		for x in [789,868]:
			box(x+rng.randi_range(-4,4),407+i*14,rng.randi_range(22,32),11,"ad795337")
	for side in [0,1]:
		var x := 35 if side == 0 else 1200
		for j in 14:
			box(x,155+j*38,26,42,"a07b58")
			box(x,148+j*38,26,38,"edd1a0")
	for i in 23:
		var x := 1318+i*18
		box(x,863,18,140,"684931")
		box(x,863,17,127,"c58a50" if i%3 else "b57c4e")
		box(x,863,2,127,"e9b56b")
		if i%4 == 1:
			for y in [860,988]:
				box(x-4,y,14,18,"62402c")
				oval(x+3,y,7,5,"f3d395")
	pennants(Vector2(180,99),Vector2(591,101),92)
	pennants(Vector2(591,101),Vector2(1074,144),83)
