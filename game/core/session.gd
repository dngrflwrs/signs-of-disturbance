extends RefCounted

const Hosts = preload("res://core/hosts.gd")
const SPAWN = Vector2(571, 344)
const SITES = ["patio", "muelle"]
var index := 0
var pos := SPAWN
var lunch := ""
var started := false
var path := "user://paso_v1.json"

func host() -> Dictionary:
	return Hosts.ALL[index]

func begin(choice: int) -> void:
	index = choice
	pos = SPAWN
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
	pos = Vector2(data.x, data.y)
	lunch = data.lunch
	started = true
	return true

func save() -> bool:
	if not started:
		return false
	var file := FileAccess.open(path + ".tmp", FileAccess.WRITE)
	if not file:
		return false
	file.store_string(JSON.stringify({"version": 1, "host": host().id, "lunch": lunch, "x": pos.x, "y": pos.y}))
	file.flush()
	var written := file.get_error() == OK
	file.close()
	return written and DirAccess.rename_absolute(path + ".tmp", path) == OK
