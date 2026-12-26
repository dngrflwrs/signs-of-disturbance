extends AudioStreamPlayer

# Transitorios breves sin muestras externas.
var bank := {}

func sound(effect:String):
	if not bank.has(effect):
		var clip := AudioStreamWAV.new()
		clip.mix_rate = 22050
		clip.format = AudioStreamWAV.FORMAT_16_BITS
		var data := PackedByteArray()
		var samples := 52920 if effect=="bell" else 11025
		data.resize(2*samples)
		var rng := RandomNumberGenerator.new()
		rng.seed=83
		var low := 0.0
		for i in samples:
			var t:=i/22050.0
			var noise:=rng.randf_range(-1,1)
			low=lerpf(low,noise,0.21)
			var sample := (sin(TAU*(96-105*t)*t)+low*1.7)*exp(-17*t)
			match effect:
				"bell":
					sample=sin(t*1300)*exp(-1.8*t)+sin(t*2560)*exp(-2.2*t)+0.7*sin(t*3920)*exp(-3.5*t)+noise*exp(-80*t)
					if t>1.16: sample+=0.35*sin((t-1.16)*1820)*exp(-3.8*(t-1.16))
				"miss": sample=low*1.7*exp(-145*(t-0.13)*(t-0.13))
				"steel": sample=(sin(7210*t)+sin(10102*t)*0.4+noise*exp(-55*t))*exp(-9*t)
				"block": sample=sample+sin(1610*t)*exp(-19*t)
				"cut": sample=sample+noise*exp(-23*t)
			data.encode_s16(i*2,int(sample*6500))
		clip.data=data
		bank[effect]=clip
	stream=bank[effect]
	volume_db=-6
	play()
