extends RefCounted

const KEYS = {
	"west": [KEY_A, KEY_LEFT], "east": [KEY_D, KEY_RIGHT],
	"north": [KEY_W, KEY_UP], "south": [KEY_S, KEY_DOWN],
	"use": [KEY_E, KEY_ENTER, KEY_KP_ENTER, KEY_SPACE],
	"bag": [KEY_I], "back": [KEY_ESCAPE]
}

static func install() -> void:
	for action in KEYS:
		if InputMap.has_action(action):
			continue
		InputMap.add_action(action)
		for code in KEYS[action]:
			var key := InputEventKey.new()
			key.keycode = code
			InputMap.action_add_event(action, key)
