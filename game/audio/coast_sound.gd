extends Node

# Una sola toma continua para el mar, llamadas independientes para las aves.
var surf := AudioStreamPlayer.new()
var birds := AudioStreamPlayer.new()
var calls: Array[AudioStreamOggVorbis] = []
var rng := RandomNumberGenerator.new()
var enabled := true
var next_call := 3.0
var last_call := -1
var strength := 0.0
var distance_mix := 0.0
var call_db := -16.0

func recording(name: String) -> AudioStreamOggVorbis:
	var path := "res://audio/%s.ogg" % name
	# También permite ejecutar las pruebas antes de la primera importación del editor.
	if FileAccess.file_exists(path):
		return AudioStreamOggVorbis.load_from_file(path)
	return load(path) as AudioStreamOggVorbis

func _ready() -> void:
	add_child(surf)
	add_child(birds)
	var sea := recording("orilla")
	sea.loop = true
	surf.stream = sea
	for i in range(1,4):
		calls.append(recording("aves_%d" % i))
	surf.volume_db = -80
	birds.volume_db = -80

func silence() -> void:
	surf.stop()
	birds.stop()
	strength = 0.0
	next_call = 3.0

func coast_mix(p: Vector2) -> float:
	# El muelle y la ribera quedan más cerca del agua que la plaza.
	return maxf(smoothstep(445.0,920.0,p.y),0.8*smoothstep(920.0,1290.0,p.x))

func update(dt: float, pos: Vector2, active: bool, quiet: bool) -> void:
	if not enabled:
		silence()
		return
	if active and not surf.playing:
		distance_mix = coast_mix(pos)
		surf.play(rng.randf_range(0.0,surf.stream.get_length()*0.9))
	strength = move_toward(strength,1.0 if active else 0.0,dt*(0.54 if active else 2.1))
	if strength == 0.0:
		if surf.playing or birds.playing:
			silence()
		return
	distance_mix = lerpf(distance_mix,coast_mix(pos),1.0-exp(-dt*2.4))
	var gain := linear_to_db(maxf(strength,0.0001))
	surf.volume_db = gain + lerpf(-10.0,-1.0,distance_mix)
	if active and not quiet and not birds.playing:
		next_call -= dt
		if next_call <= 0.0:
			last_call = (last_call+rng.randi_range(1,calls.size()-1))%calls.size() if last_call >= 0 else rng.randi_range(0,calls.size()-1)
			birds.stream = calls[last_call]
			birds.pitch_scale = rng.randf_range(0.96,1.04)
			call_db = rng.randf_range(-18.0,-15.0)
			next_call = rng.randf_range(8.0,21.0)
			birds.play()
	birds.volume_db = gain + call_db + distance_mix*2.0
