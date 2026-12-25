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
const Portrait = preload("res://ui/portrait.gd")
const Contours = preload("res://ui/contours.gd")
var relief := Contours.new()
var transcript := RichTextLabel.new()
var title_font := SystemFont.new()
var flow
var mono := SystemFont.new()
var book := SystemFont.new()

func _ready() -> void:
	book.font_names = PackedStringArray(["Georgia","Charter","Liberation Serif","DejaVu Serif"])
	title_font.font_names = PackedStringArray(["Baskerville","Palatino","Liberation Serif","DejaVu Serif"])
	mono.font_names = PackedStringArray(["Menlo","Liberation Mono","DejaVu Sans Mono"])

	transcript.position = Vector2(846,218)
	transcript.size = Vector2(407,295)
	transcript.scroll_following = true
	transcript.visible = false
	transcript.add_theme_font_override("normal_font",book)
	transcript.add_theme_font_size_override("normal_font_size",22)
	transcript.add_theme_constant_override("line_separation",4)
	add_child(transcript)

func sync_history() -> void:
	transcript.clear()
	for i in flow.history.size():
		var entry: Dictionary = flow.history[i]
		var current: bool = i == flow.history.size()-1
		transcript.push_font(mono,14)
		transcript.push_color(GOLD if current else MINT)
		transcript.add_text(entry.who.to_upper()+"\n")
		transcript.pop()
		transcript.pop()
		transcript.push_color(MILK if current else DIM)
		transcript.add_text(entry.line)
		transcript.pop()
		if not current:
			transcript.add_text("\n\n")
	transcript.call_deferred("scroll_to_line",maxi(0,transcript.get_line_count()-1))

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
	var t: float = 0 if flow.still else flow.time*0.55
	var center := Vector2(885,355)
	for i in 15:
		_line(590,74+40*i,1188,74+40*i,Color("9ce3cb11"))
		_line(605+40*i,74,605+40*i,634,Color("9ce3cb11"))
	draw_set_transform(center,0.025*sin(t),Vector2.ONE*(0.914+0.013*cos(t)))
	for j in relief.LEVELS:
		var c := MINT.lerp(Color("478375"),j/35.0)
		c.a = 0.99 if j%5 == 0 else 0.60
		if relief.lines[j].size() >= 2:
			draw_multiline(relief.lines[j],c,1.45 if j%5 == 0 else 1.0,true)
	draw_set_transform(Vector2.ZERO)
	for j in 97:
		var h := 8 if j%8 == 0 else 3
		_line(598+6*j,355-h,598+6*j,355+h,Color("eacc9455"))
	_line(585,355,1190,355,Color("eacc9488"))
	_line(885,74,885,635,Color("eacc9455"))
	for i in 3:
		var p: Vector2 = center+relief.CENTERS[i].rotated(0.025*sin(t))*(0.914+0.013*cos(t))
		draw_circle(p,12,INK)
		var live: bool = i < flow.run.resonance
		draw_circle(p,5 if live else 3,GOLD if live else DIM)
		draw_arc(p,13+sin(t*3-i) if live else 10,0,TAU,40,GOLD if live else LINE,1,true)
	_small("FIG. 01   /   RESONANCIA",590,626,MINT)
	_small("0%d / 03" % flow.run.resonance,1114,100,GOLD)

func _frame() -> void:
	_screen(INK)
	_line(72,74,1208,74)
	for j in 3:
		_line(78,36+6*j,100,36+6*j,MINT)
	_small("S T R A T A",119,47,MINT)
	_small("S D    /    0.1.1   α",910,47,DIM,295,RIGHT)
	_line(72,652,1208,652)
	_small("↑ ↓   Elegir       ↵   Confirmar",78,686)
	_small("ESC   Volver" if flow.mode != flow.Mode.TITLE else "SISTEMA EN REPOSO",880,686,DIM,325,RIGHT)

func _region(n: int) -> Rect2:
	match flow.mode:
		flow.Mode.TITLE: return Rect2(93,394+53*n,382,51)
		flow.Mode.SELECT: return Rect2(100,233+86*n,422,81)
		flow.Mode.TALK: return Rect2(836,545+55*n,418,52)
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
			if small:
				draw_rect(Rect2(p.x,p.y,2,52),GOLD)
			var m := Vector2(p.x+18, y-8)
			if not small:
				draw_colored_polygon(PackedVector2Array([m+Vector2(0,-6),m+Vector2(6,0),m+Vector2(0,6),m-Vector2(6,0)]),c)
		if small:
			_small("%d." % (n+1),p.x+12,y-1,c)
			var fontsize := 22
			while fontsize > 17 and book.get_string_size(flow.options[n],LEFT,-1,fontsize).x > r.size.x-52:
				fontsize -= 1
			_text(flow.options[n],p.x+42,y,fontsize,c)
		else:
			_text(flow.options[n],p.x+39,y,28,c)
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
	_text("Elegir identidad",101,174,56,MILK,-1,LEFT,title_font)
	_list()
	var h: Dictionary = flow.Hosts.ALL[flow.cursor]
	_line(605,227,605,538)
	_small("REGISTRO   /   0%d" % (flow.cursor+1),685,264,MINT)
	_text(h.trade,683,335,53,MILK,-1,LEFT,title_font)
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
	_text(heading,367,226,45,MILK,-1,LEFT,title_font)
	_para(note,367,272,550,22,DIM)
	_list()

func _dialog() -> void:
	draw_rect(Rect2(810,0,470,720),INK)
	_line(811,0,811,720,GOLD)
	Portrait.paint(self,Vector2(913,108),flow.speaker)
	var subtitle: String = {"Mara":"PANADERA","Silvio":"PESCADOR"}.get(flow.speaker,"PASO DE LA SAL")
	_small(subtitle,1008,90,GOLD)
	_text(flow.speaker,1006,134,31 if flow.speaker.length()<14 else 25,MILK,-1,LEFT,title_font)
	_line(846,197,1243,197)
	_line(846,529,1243,529)
	_list()
	_small("↑ ↓  Elegir      ↵  Confirmar",845,692,DIM)

func _bag() -> void:
	_screen(Color("03151999"))
	draw_rect(Rect2(297,97,686,522),SHADE)
	_small("PASO DE LA SAL    /    " + flow.run.host().trade.to_upper(),354,150,GOLD)
	_text("Pertenencias",352,213,46,MILK,-1,LEFT,title_font)
	_line(355,235,916,235)
	_text(flow.run.host().tool,355,281,29)
	_para(flow.run.host().note,355,318,574,22,DIM)
	var lunch: String = flow.run.lunch
	_text("Hogaza de pan" if lunch == "" else "La comida",355,408,29)
	var hint := "El patio está al oeste. Para llegar al muelle, baja\nentre las torres y camina a la derecha."
	if lunch != "":
		hint = "El pan está en la mesa del %s.\nPuedes recogerlo si cambias de idea." % lunch
	_para(hint,355,446,574,22,DIM)
	_list()

func _hud() -> void:
	draw_rect(Rect2(0,656,1280,64),SHADE)
	_text(flow.world.district(),39,697,27)
	if flow.nearby != "":
		_text("E   ·   " + flow.world.LABELS[flow.nearby],270,697,24,GOLD,480,CENTER)
	_small("WASD   Mover     I   Inventario     ESC   Pausa",744,695,MILK,492,RIGHT)

func _draw() -> void:
	if not flow:
		return
	match flow.mode:
		flow.Mode.TITLE:
			_frame()
			_seal()
			_text("Signs of",98,218,86,MILK,-1,LEFT,title_font)
			var size := 92
			while size>60 and title_font.get_string_size("Disturbance",LEFT,-1,size).x > 475:
				size -= 1
			_text("Disturbance",95,310,size,MILK,-1,LEFT,title_font)
			_line(102,356,490,356,LINE)
			_line(102,356,163,356,GOLD)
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
		_small("No se pudo guardar. Revisa el espacio y los permisos.",0,639,GOLD,800,CENTER)
