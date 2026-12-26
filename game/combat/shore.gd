extends Node2D

# Fondo estático. El dibujo se conserva en la lista de comandos del lienzo.
var rng := RandomNumberGenerator.new()

func rect(x:float,y:float,w:float,h:float,c:Color):
	draw_rect(Rect2(x,y,w,h),c)

func stone(x:float,y:float,w:float,h:float,c:Color):
	rect(x,y,w,h,c)
	rect(x,y,w*0.23,h,c.lightened(0.125))
	rect(x-4,y-5,w+8,7,c.darkened(0.17))
	for k in 8:
		rect(x,y+h*k/8,w,1.5,c.darkened(0.28))

func _draw():
	rng.seed=235
	for i in 380:
		rect(0,i,920,1.2,Color("525e62").lerp(Color("f2c483"),float(i)/380))
	draw_circle(Vector2(303,176),89,Color("fff0b119"))
	draw_circle(Vector2(303,176),70,Color("ffdf9990"))
	draw_circle(Vector2(303,176),61,Color("ffebae"))
	for i in 150:
		rect(rng.randf_range(-85,880),rng.randf_range(35,324),rng.randf_range(19,175),rng.randf_range(1,6),"ebd39d2e")
	for i in 90:
		var h := 26+sin(i*0.13)*17+rng.randf_range(-6,11)
		rect(i*11,345-h,12,h,"8d8070")
	for i in 22:
		var x := rng.randi_range(600,885)
		var h := rng.randi_range(35,110)
		rect(x,345-h,24,h,"746f64")
		if i%4==0:
			draw_colored_polygon(PackedVector2Array([Vector2(x-1,345-h),Vector2(x+12,281-h),Vector2(x+25,345-h)]),Color("625f57"))
	rect(0,344,920,292,"547274")
	for i in 1150:
		var x := rng.randf_range(0,915)
		var y := rng.randf_range(345,560)
		var c := Color("cfcb9b83") if absf(x-295)<rng.randf()*91 else Color("28464958")
		rect(x,y,rng.randf_range(3,48),rng.randf_range(1,3),c)
	for i in 7:
		stone(75+i*36,220+i*21,21-i*1.6,202-i*13,"625b4f")
	draw_arc(Vector2(460,264),358,PI,TAU,96,Color("313432"),36,true)
	draw_arc(Vector2(460,264),335,PI,TAU,96,Color("796750"),5,true)
	for side in [-1,1]:
		var x: float = 460+side*358
		stone(x-26,12,52,452,"373935")
		stone(x-43,371,87,105,"393935")
		stone(x-37,65,74,51,"45453e")
		stone(x+side*52-25,-20,58,524,"292f2e")
		for j in 9:
			var a: float = x+side*10+rng.randf_range(-31,28)
			draw_line(Vector2(a,0),Vector2(a+19,rng.randf_range(113,278)),Color("2e3331"),rng.randf_range(2,5))
	for i in 9:
		var y := 426+i*26
		for j in 13:
			var x := -65+j*86+(i%2)*43
			rect(x,y,87,28,"303738")
			rect(x,y,83,24,Color("514f44").lerp(Color("1b2728"),i*0.115).lightened(rng.randf_range(-0.04,0.045)))
			rect(x,y,83,1.7,"e7bf7855")
	for i in 190:
		var p := Vector2(rng.randf_range(0,890),rng.randf_range(425,633))
		rect(p.x,p.y,rng.randf_range(4,55),rng.randf_range(1,4),"8a9b885e")
	for i in 6500:
		rect(rng.randf_range(0,916),rng.randf_range(0,635),rng.randf_range(1,2.8),1.5,"150f1327" if i%2 else "fff0b423")
	for i in 120:
		rect(0,515+i,920,1,Color(0.04,0.09,0.10,i/180.0))
