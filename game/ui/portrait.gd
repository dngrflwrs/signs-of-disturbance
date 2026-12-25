extends RefCounted

# Medallones provisionales, sin archivos de imagen.
static func polygon(canvas: CanvasItem, points: Array, tint: Color):
	var p := PackedVector2Array()
	for i in range(0,points.size(),2):
		p.append(Vector2(points[i],points[i+1]))
	canvas.draw_colored_polygon(p,tint)

static func paint(c: Node2D, p: Vector2, who: String):
	c.draw_set_transform(p)
	c.draw_circle(Vector2.ZERO,61,Color("25413f"))
	c.draw_arc(Vector2.ZERO,65,0,TAU,100,Color("a58960"),1.1,true)
	var woman := who == "Mara"
	if not woman and who != "Silvio":
		c.draw_circle(Vector2(0,-9),21,Color("efc98c"))
		for i in range(-1,2):
			for j in range(3):
				var x := j*22-33
				c.draw_line(Vector2(x,18+8*i),Vector2(x+21,12+8*i),Color("eac488"),2,true)
		c.draw_set_transform(Vector2.ZERO)
		return
	var skin := Color("deb17c") if woman else Color("c48a5e")
	var shadow := Color("ad714e") if woman else Color("94583a")
	var hair := Color("f4d69c") if woman else Color("59352c")
	var fabric := Color("ab4e35") if woman else Color("49766c")
	polygon(c,[-19,6,17,1,24,34,-20,38],shadow)
	polygon(c,[-46,46,-32,30,-14,23,1,32,19,20,37,31,46,46,23,58,-20,58],fabric)
	polygon(c,[-18,24,-6,35,22,19,28,27,1,45,-26,29],"edcd8c")
	polygon(c,[-24,-28,-4,-43,19,-35,26,-13,19,8,4,21,-16,14,-19,6,-26,4,-23,-2,-31,-4,-23,-14],skin)
	polygon(c,[3,-41,24,-27,25,-13,18,10,4,21,-4,19,6,2,6,-15],shadow)
	polygon(c,[-27,-25,-20,-43,0,-51,20,-43,34,-23,29,9,17,19,12,-12,-4,-30,-25,-19],hair)
	if woman:
		c.draw_circle(Vector2(29,-28),15,hair)
		polygon(c,[6,-43,22,-33,28,-16,13,-23],"c59867")
		c.draw_circle(Vector2(15,1),3,Color("ffd273"))
	else:
		polygon(c,[-22,6,-9,8,7,0,11,-15,22,-18,22,11,3,29,-14,22],hair)
		polygon(c,[-34,-24,-16,-48,17,-49,30,-32,22,-21,-18,-26],"a16b3f")
		polygon(c,[-37,-23,-32,-30,32,-29,35,-22,-12,-22],"66402b")
	polygon(c,[-22,-16,-8,-18,-5,-15,-20,-14],"4f3229")
	polygon(c,[-20,-11,-10,-11,-16,-8],"382d29")
	polygon(c,[-23,3,-12,3,-18,5],"844331")
	c.draw_set_transform(Vector2.ZERO)
