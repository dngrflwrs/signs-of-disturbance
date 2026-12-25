extends Node2D

const INK = Color("0b191c")
const MILK = Color("f2ebd5")
const MINT = Color("9ce3cb")
const DIM = Color("99aaa3")
const GOLD = Color("f4c283")
const SHADE = Color("081515ee")
const LINE = Color("435c56")
const LEFT = HORIZONTAL_ALIGNMENT_LEFT
const CENTER = HORIZONTAL_ALIGNMENT_CENTER
const RIGHT = HORIZONTAL_ALIGNMENT_RIGHT
var flow
var mono := SystemFont.new()
var book := SystemFont.new()

func _ready() -> void:
	book.font_names = PackedStringArray(["Baskerville","Georgia","Liberation Serif","DejaVu Serif"])
	mono.font_names = PackedStringArray(["Menlo","Liberation Mono","DejaVu Sans Mono"])

func _text(s: String, x: float, y: float, size: int, color := MILK, w := -1.0, align := LEFT, font := book) -> void:
	draw_string(font,Vector2(x,y),s,align,w,size,color)

func _small(s: String, x: float, y: float, c := DIM, w := -1.0, align := LEFT) -> void:
	_text(s,x,y,15,c,w,align,mono)

func _para(s: String, x: float, y: float, w: float, size: int, c := MILK) -> void:
	draw_multiline_string(book,Vector2(x,y),s,LEFT,w,size,-1,c)

func _line(x1: float, y1: float, x2: float, y2: float, c := LINE) -> void:
	draw_line(Vector2(x1,y1),Vector2(x2,y2),c,1,true)

func _screen(c: Color) -> void:
	draw_rect(Rect2(0,0,1280,720),c)

func _seal() -> void:
	# Curvas de nivel, como huellas o un registro de oleaje.
	var t: float = 0 if flow.still else flow.time * 0.16
	var center := Vector2(880,354)
	for i in 15:
		_line(572,74+40*i,1188,74+40*i,Color("9ce3cb11"))
		_line(600+40*i,68,600+40*i,632,Color("9ce3cb11"))
	for j in 39:
		var f := j/38.0
		var contour := PackedVector2Array()
		for k in 217:
			var a := k * TAU/216
			var r := (25+214*f)*(1+0.066*cos(3*a+3*f)+0.076*sin(5*a+t+4*f)+0.039*cos(8*a-4*f))
			var q := Vector2(cos(a)*r,sin(a)*r*1.08)
			contour.append(center+q+Vector2(36*cos(2.6*f+t),21*sin(f*4+t)))
		var c := MINT.lerp(Color("36746a"),f)
		c.a = 0.95 if j%5 == 0 else 0.55
		draw_polyline(contour,c,1.35 if j%5 == 0 else 1.0,true)
	for j in 97:
		var h := 8 if j%8 == 0 else 3
		_line(592+6*j,354-h,592+6*j,354+h,Color("eacc9455"))
	_line(565,354,1190,354,Color("eacc9488"))
	_line(880,68,880,635,Color("eacc9455"))
	var p := center+Vector2(36*cos(t),21*sin(t))
	draw_circle(p,7,GOLD)
	draw_arc(p,14,0,TAU,40,GOLD,1,true)
	_small("FIG. 01   /   RESONANCIA",590,623,MINT)
	_small("03",1153,100,GOLD)

func _frame() -> void:
	_screen(INK)
	_line(72,74,1208,74)
	for j in 3:
		_line(78,36+6*j,100,36+6*j,MINT)
	_small("S T R A T A",119,47,MINT)
	_small("S D    /    0.1.0   α",910,47,DIM,295,RIGHT)
	_line(72,652,1208,652)
	_small("↑ ↓   Elegir       ↵   Confirmar",78,686)
	_small("ESC   Volver" if flow.mode != flow.Mode.TITLE else "SISTEMA EN REPOSO",880,686,DIM,325,RIGHT)

func _region(n: int) -> Rect2:
	match flow.mode:
		flow.Mode.TITLE: return Rect2(93,394+53*n,382,51)
		flow.Mode.SELECT: return Rect2(100,233+86*n,422,81)
		flow.Mode.TALK: return Rect2(107,572+42*n,1066,40)
		flow.Mode.POEM: return Rect2(470,610,340,70)
		flow.Mode.BAG: return Rect2(358,523,560,54)
		_: return Rect2(367,328+59*n,555,55)

func pick(p: Vector2) -> int:
	for n in flow.options.size():
		if _region(n).has_point(p):
			return n
	return -1

func _list() -> void:
	for n in flow.options.size():
		var r := _region(n)
		var p := r.position
		var active: bool = n == flow.cursor
		var c := MILK if flow.allowed(n) else Color("6f817d")
		var small: bool = flow.mode == flow.Mode.TALK
		var y := p.y+r.size.y*0.5+8
		if active:
			c = GOLD if small else MINT
			draw_rect(r,Color(c,0.082))
			var m := Vector2(p.x+18, y-8)
			draw_colored_polygon(PackedVector2Array([m+Vector2(0,-6),m+Vector2(6,0),m+Vector2(0,6),m-Vector2(6,0)]),c)
		_text(flow.options[n],p.x+39,y,24 if small else 29,c)
		if active and not small:
			_small("↵",r.end.x-36,y-3,c)

func _poem() -> void:
	_screen(Color.BLACK)
	var common: PackedStringArray = flow.Hosts.COMMON.split("\n")
	for i in common.size():
		_text(common[i],0,97+32*i,25,DIM,1280,CENTER)
	_line(611,173,669,173)
	var lines: PackedStringArray = flow.Hosts.ALL[flow.profile].poem.split("\n")
	var pos_y := 382-(lines.size()-1)*21
	for line in lines:
		_text(line,0,pos_y,33,MILK,1280,CENTER)
		pos_y += 42
	_small("↵   Continuar",0,654,DIM,1280,CENTER)

func _selection() -> void:
	_frame()
	_text("Elegir identidad",101,174,59)
	_list()
	var h: Dictionary = flow.Hosts.ALL[flow.cursor]
	_line(605,227,605,538)
	_small("REGISTRO   /   0%d" % (flow.cursor+1),685,264,MINT)
	_text(h.trade,683,335,53)
	_small("%d AÑOS    ·    PASO DE LA SAL" % h.age,686,376,GOLD)
	_para(h.detail,685,445,515,26)
	_small("↵   Establecer vínculo",686,550,MINT)

func _modal(heading: String, note := "") -> void:
	if flow.world.visible:
		_screen(Color("0c1618a0"))
	else:
		_frame()
	draw_rect(Rect2(309,140,662,440),INK)
	draw_rect(Rect2(309,140,662,440),LINE,false,1.5)
	_text(heading,367,226,45)
	_para(note,367,272,550,22,DIM)
	_list()

func _dialog() -> void:
	draw_rect(Rect2(73,443,1134,234),SHADE)
	_line(73,443,1207,443,GOLD)
	_small(flow.speaker.to_upper(),112,482,GOLD)
	_para(flow.speech,112,522,1060,24)
	_list()

func _bag() -> void:
	_screen(Color("03151999"))
	draw_rect(Rect2(297,97,686,522),SHADE)
	_small("PASO DE LA SAL    /    " + flow.run.host().trade.to_upper(),354,150,GOLD)
	_text("Pertenencias",352,213,46)
	_line(355,235,916,235)
	_text(flow.run.host().tool,355,281,29)
	_para(flow.run.host().note,355,318,574,22,DIM)
	var lunch: String = flow.run.lunch
	_text("Hogaza de pan" if lunch == "" else "La comida",355,408,29)
	var hint := "Mara te espera al mediodía. Deja el pan en la mesa\ndel patio al oeste o en la del muelle al este."
	if lunch != "":
		hint = "El pan está en la mesa del %s.\nPuedes recogerlo si cambias de idea." % lunch
	_para(hint,355,446,574,22,DIM)
	_list()

func _hud() -> void:
	draw_rect(Rect2(0,656,1280,64),SHADE)
	_text("Paso de la Sal",39,697,27)
	if flow.nearby != "":
		_text("E   ·   " + flow.world.STOPS[flow.nearby][1],270,697,24,GOLD,480,CENTER)
	_small("WASD   Mover     I   Inventario     ESC   Pausa",744,695,MILK,492,RIGHT)

func _draw() -> void:
	if not flow:
		return
	match flow.mode:
		flow.Mode.TITLE:
			_frame()
			_seal()
			_text("Signs of",98,226,94)
			_text("Disturbance",95,318,94)
			_list()
		flow.Mode.SELECT: _selection()
		flow.Mode.POEM: _poem()
		flow.Mode.DARK: _screen(Color.BLACK)
		flow.Mode.TALK: _dialog()
		flow.Mode.WALK: _hud()
		flow.Mode.BAG: _bag()
		flow.Mode.REPLACE: _modal("Nueva partida","El guardado anterior se sustituirá cuando aceptes el pan de Mara. Hasta entonces puedes volver con Esc.")
		flow.Mode.PAUSE: _modal("Pausa", "Partida guardada en este equipo." if not flow.save_failed else "")
		flow.Mode.SETTINGS: _modal("Ajustes","Los cambios duran hasta que cierres el juego.")
	if flow.save_failed:
		_small("No se pudo guardar. Revisa el espacio y los permisos.",0,639,GOLD,1280,CENTER)
