extends RefCounted

const Condition = preload("res://core/condition.gd")
var body := Condition.new()
var result := ""
var bell := false
const Hosts = preload("res://core/hosts.gd")
var spawn := Vector2.ZERO
const SITES = ["patio", "muelle"]
var index := 0
var pos := spawn
var lunch := ""
var started := false
var resonance := 1
var path := "user://paso_v1.json"

func host() -> Dictionary:
	return Hosts.ALL[index]

func begin(choice: int) -> void:
	body = Condition.new()
	result = ""
	bell = false
	index = choice
	pos = spawn
	lunch = ""
	started = false

func read_slot() -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var data = JSON.parse_string(FileAccess.get_file_as_string(path))
	if typeof(data) != TYPE_DICTIONARY or data.get("version") != 1:
		return {}
	if data.get("lunch") not in ["", "muelle", "patio"]:
		return {}
	for key in ["x", "y"]:
		if typeof(data.get(key)) not in [TYPE_FLOAT, TYPE_INT] or not is_finite(data[key]):
			return {}
	for profile in Hosts.ALL:
		if profile.id == data.get("host"):
			return data
	return {}

func resume() -> bool:
	var data := read_slot()
	if data.is_empty():
		return false
	for i in Hosts.ALL.size():
		if Hosts.ALL[i].id == data.host:
			index = i
	body = Condition.new()
	if typeof(data.get("body")) == TYPE_DICTIONARY:
		body.restore(data.body)
	result = data.get("result","") if data.get("result","") in ["","still","fallen","truce"] else ""
	bell = data.get("bell",false)==true
	pos = Vector2(data.x, data.y) if data.get("map") == "costa" else spawn
	resonance = 3 if data.get("resonance") == 3 else 2
	lunch = data.lunch
	started = true
	return true

func save() -> bool:
	if not started:
		return false
	var file := FileAccess.open(path + ".tmp", FileAccess.WRITE)
	if not file:
		return false
	file.store_string(JSON.stringify({"version": 1, "body": body.snapshot(), "result":result, "bell":bell, "map": "costa", "resonance": resonance, "host": host().id, "lunch": lunch, "x": pos.x, "y": pos.y}))
	file.flush()
	var written := file.get_error() == OK
	file.close()
	return written and DirAccess.rename_absolute(path + ".tmp", path) == OK
