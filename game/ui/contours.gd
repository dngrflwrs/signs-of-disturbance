extends RefCounted

# Muestrear el relieve una vez. Cada nivel interpola los cruces de la retícula.
const CENTERS = [Vector2(-81,24), Vector2(18,-88), Vector2(75,65)]
const GRID := 5
const LEVELS := 35
const GAP := 5.65
var lines: Array[PackedVector2Array] = []

func _depth(p: Vector2) -> float:
	var field := 0.0
	for center in CENTERS:
		field += exp(-p.distance_to(center)/35.0)
	var d := -35.0*log(field)
	return d + 9*sin(0.032*p.x)*cos(0.027*p.y) + 5*cos(p.y*0.052 + p.x*0.019) + 7*sin(0.031*p.y-0.021*p.x)

func _init():
	for n in LEVELS:
		lines.append(PackedVector2Array())
	var row := PackedFloat32Array()
	for y in range(-320,321,GRID):
		var next := PackedFloat32Array()
		var i := 0
		for x in range(-320,321,GRID):
			var p := Vector2(x,y)
			var depth := _depth(p)
			next.append(depth)
			if i > 0 and not row.is_empty():
				var v := [row[i-1],row[i],depth,next[i-1]]
				var start := maxi(0,ceili(v.min()/GAP))
				var last := mini(LEVELS-1,floori(v.max()/GAP))
				if last >= start:
					var square := [p-Vector2(GRID,GRID),p-Vector2(0,GRID),p,p-Vector2(GRID,0)]
					for n in range(start,last+1):
						var h := n*GAP
						for j in 4:
							var k := (j+1)%4
							if (v[j] < h) != (v[k] < h):
								lines[n].append(square[j].lerp(square[k],inverse_lerp(v[j],v[k],h)))
			i += 1
		row = next
