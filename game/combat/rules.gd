extends RefCounted

# Resolución del duelo, independiente del dibujo, los mensajes y el reloj del motor.
const Condition = preload("res://core/condition.gd")
const NAMES = ["Cabeza","Torso","Brazo derecho","Brazo izquierdo","Pierna derecha","Pierna izquierda"]
const HIT = [5,48,82,82,84,84]
const DAMAGE = [13,24,24,24,23,23]
const PARRY := 0.225
var rng := RandomNumberGenerator.new()
var hero := Condition.new()
var hp := [18,185,40,40,36,36]
var cuts := [0,0,0,0,0,0]
var turn := 1
var charge := 0
var lane := 1
var open := false
var spoke := false
var outcome := ""
var intent := ""
var zones: Array = []
var damage := 0
var guard := 0
var duration := 0.0
var action := ""
var armed := true
var report := ""
var reaction := ""
var lost := ""
var hit := false
var used_power := false
var aim := 0
var new_wound := -1
var new_cut := -1

func has_axe() -> bool:
	return hp[2] > 0 and hp[3] > 0

func chance(i: int) -> int:
	if hp[i] <= 0: return 0
	var legs := int(hp[4]==0)+int(hp[5]==0)
	if i==0:
		return 70+10*legs if open else 5+22*legs
	if i==1:
		return 48+16*(int(hp[2]==0)+int(hp[3]==0))
	return HIT[i]

func step_time() -> float:
	return 0.16 if hero.present[4] and hero.present[5] else 0.30

func movable() -> bool:
	return hero.present[4] or hero.present[5]

func harm(i: int, amount: int) -> void:
	if not hp[i]: return
	hp[i] = maxi(0,hp[i]-amount)
	if hp[i]>0: return
	cuts[i] = 0
	if i<2:
		outcome = "fallen"
		lost = "El Verdugo cae."
	elif hp.slice(2).max()==0:
		outcome = "still"
		lost = "El Verdugo queda inmovilizado."
	elif i>=4:
		lost = "Pierde una pierna. La cabeza queda más expuesta."
	elif not hp[2] and not hp[3]:
		lost = "Sin brazos, el Verdugo recurre al placaje."
	else:
		lost = "El Verdugo no puede sostener su hacha. Usará el puño."

func begin_turn() -> void:
	new_wound = -1
	new_cut = -1
	report = ""
	lost = ""
	reaction = ""
	action = ""
	hit = false
	used_power = false

func attack(i: int) -> void:
	if not hp[i] or outcome!="": return
	begin_turn()
	hit = rng.randf()*100 < chance(i)
	open = false
	if not hit:
		report = "Protege la cabeza." if i==0 else "El golpe falla."
		return
	used_power = charge==3
	if used_power: charge = 0
	var base: int = DAMAGE[i] if hero.present[2] else (12 if hero.present[3] else 7)
	harm(i,base*(2 if used_power else 1))
	report = "Impacto doble" if used_power else "Impacto"
	report += " · " + NAMES[i].to_lower()
	if hp[i] and hero.present[2] and rng.randf()<0.60:
		if cuts[i]==0: new_cut=i
		cuts[i]=3
		report += " · sangrado"

func support(item: String) -> bool:
	if outcome!="": return false
	if item=="talk":
		if spoke: return false
		spoke=true
		begin_turn()
		if not has_axe() and hp[1]*2<=185:
			outcome="truce"
			report="El Verdugo acepta la tregua."
		else:
			report="Rechaza la tregua."
	elif hero.use(item):
		begin_turn()
		report="Detienes el sangrado." if item=="bandage" else "Recuperas fuerzas."
	else:
		return false
	open=false
	return true

func plan() -> void:
	armed=has_axe()
	duration=1.9*(1.0-0.10*mini(3,floori((turn-1)/3.0)))
	aim=lane
	zones=[lane]
	if armed:
		damage=40
		guard=14+mini(4,floori((turn-1)/3.0))
		match turn%3:
			1: intent="Hachazo vertical"
			2:
				var left := rng.randf()<0.5
				intent="Siega izquierda" if left else "Siega derecha"
				zones=[0,1] if left else [1,2]
			0:
				intent="Barrido total"
				zones=[0,1,2]
	elif hp[2] or hp[3]:
		intent="Puño derecho" if hp[2] else "Puño izquierdo"
		damage=12
		guard=3
	else:
		intent="Placaje"
		duration+=0.18
		damage=7
		guard=1

func defend(command: String, remaining: float) -> void:
	if action!="" or remaining<=0: return
	if command=="block": action="block"
	elif command=="parry" and hero.present[2]:
		action="parry" if remaining<=PARRY else "early"

func injure(roll: float) -> void:
	if roll>=0.62: return
	var candidates := []
	for i in range(2,6):
		if hero.present[i]: candidates.append(i)
	var part := 1
	if not candidates.is_empty() and (roll<0.42 or rng.randf()>=0.25):
		part=candidates[rng.randi_range(0,candidates.size()-1)]
	if roll<0.42 and part!=1:
		hero.present[part]=false
		hero.wounds[part]=0
		if part==2: charge=0
		var cost := "Paso más lento." if movable() else "No puedes esquivar."
		if part==2: cost="No puedes desviar."
		if part==3: cost="Pierdes el escudo."
		report="Pierdes "+("la " if part>=4 else "el ")+Condition.PARTS[part]+". "+cost
	else:
		if not hero.wounds[part]: new_wound=part
		hero.wounds[part]=3
		report="Sangrado · "+Condition.PARTS[part]

func resolve(step_finished: bool) -> void:
	report=""
	lost=""
	if lane not in zones and step_finished:
		reaction="Esquiva"
		if armed and zones.size()==1:
			open=true
			report="El hacha se clava. Cabeza expuesta un turno."
	elif action=="parry":
		charge=mini(charge+1,3)
		reaction="Desvío"
		if charge==3: report="Espada cargada. El siguiente acierto hará daño doble."
	elif action=="block":
		reaction="Bloqueo"
		hero.life-=guard if hero.present[3] else ceili(damage*0.60)
	else:
		reaction="Recibes el golpe"
		hero.life-=damage
		if hero.life>0 and armed: injure(rng.randf())
	if hero.life>0:
		for i in 6:
			if cuts[i] and i!=new_cut:
				cuts[i]-=1
				harm(i,4)
			if hero.wounds[i] and i!=new_wound:
				hero.wounds[i]-=1
				hero.life-=4
	if hero.life<=0:
		hero.life=0
		outcome="defeat"
	if outcome=="": turn+=1
