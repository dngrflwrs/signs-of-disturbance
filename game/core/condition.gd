extends RefCounted

const PARTS = ["cabeza","torso","brazo derecho","brazo izquierdo","pierna derecha","pierna izquierda"]
var life := 100
var present := [true,true,true,true,true,true]
var wounds := [0,0,0,0,0,0]
var bandages := 2
var tonics := 1

func snapshot() -> Dictionary:
	return {"life":life, "present":present.duplicate(), "wounds":wounds.duplicate(),
		"bandages":bandages,"tonics":tonics}

func restore(data: Dictionary) -> void:
	for key in ["life","bandages","tonics"]:
		if typeof(data.get(key)) not in [TYPE_FLOAT,TYPE_INT]:
			return
	for key in ["present","wounds"]:
		if typeof(data.get(key))!=TYPE_ARRAY or data[key].size()!=6:
			return
	for i in 6:
		if typeof(data.present[i])!=TYPE_BOOL or typeof(data.wounds[i]) not in [TYPE_FLOAT,TYPE_INT]:
			return
	life = clampi(int(data.life),1,100)
	bandages = clampi(int(data.bandages),0,2)
	tonics = clampi(int(data.tonics),0,1)
	for i in 6:
		present[i] = i < 2 or data.present[i]
		wounds[i] = clampi(int(data.wounds[i]),0,3) if present[i] else 0

func status() -> String:
	if life <= 0: return "Sin fuerzas"
	if life <= 25: return "En estado crítico"
	if life <= 50: return "Malherido"
	if life < 100: return "Herido"
	return "Estable"

func details() -> Array[String]:
	var result: Array[String] = []
	for i in 6:
		if not present[i]:
			result.append("Sin " + PARTS[i])
		elif wounds[i]:
			result.append("Sangrado · " + PARTS[i])
	return result

func can_use(item: String) -> bool:
	if item == "bandage":
		return bandages > 0 and wounds.max() > 0
	return item == "tonic" and tonics > 0 and life < 100

func use(item: String) -> bool:
	if not can_use(item): return false
	if item == "bandage":
		wounds.fill(0)
		bandages -= 1
	else:
		life = mini(100,life+28)
		tonics -= 1
	return true
