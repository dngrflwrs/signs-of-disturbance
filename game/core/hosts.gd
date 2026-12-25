extends RefCounted

# Habitantes de Paso de la Sal. Los sujetos de STRATA son otras personas.
const COMMON = "Provenimos de la misma materia\ny nos dirigimos al mismo vacío."
const ALL = [
	{
		"id": "medico", "trade": "Médico", "age": 43, "coat": "395867",
		"detail": "Sirvió como cirujano en la frontera.\nHoy hace sus visitas a pie.",
		"poem": "He abierto suficientes cuerpos\npara saber lo que hay dentro.\n\nSé dónde comienza una arteria,\ndónde termina un nervio.\n\nJamás encontré el lugar\ndonde le dolía ser él.",
		"tool": "Estuche de sutura", "note": "La aguja más fina tiene un hilo azul.\nEl mismo azul del remiendo de tu manga.",
		"opening": "…y ya puedo doblar el dedo, ¿ves? ¿Cuánto te debo por la cura?",
		"reply": "Ya me pagaste en invierno.",
		"answer": "¿Todavía te acuerdas de aquel guiso? ¡Pero si se me quemó!",
		"herb": "Romero. En la enfermería se quemaban ramas para disimular el olor.",
		"post": "Las últimas tres marcas están a la altura de tu pecho."
	},
	{
		"id": "topografo", "trade": "Topógrafo", "age": 29, "coat": "8f4230",
		"detail": "Mide los lindes del puerto.\nCada año vuelve a dibujar la costa.",
		"poem": "Mi padre me pidió\nque dibujara la costa.\n\nLe pregunté a qué hora.\n\nDesde entonces trazo líneas\nsobre cosas que se mueven.\n\nEsta mañana intenté dibujarme.",
		"tool": "Carta del estuario", "note": "Hay cinco costas dibujadas una sobre otra.\nUna mano pequeña añadió un pez en el margen.",
		"opening": "…y si el mar se lleva otro pedazo de huerto, ¿a quién le cobro la renta?",
		"reply": "Al mismo que el año pasado.",
		"answer": "¡Pues dile a tu padre que esta vez me pague en pescado!",
		"herb": "Un arbusto al pie del muro. Señala el límite del antiguo huerto.",
		"post": "Tres pleamares con la misma cota. Entre la primera y la segunda hay seis horas. Entre las otras dos, once."
	},
	{
		"id": "boticaria", "trade": "Boticaria", "age": 34, "coat": "416449",
		"detail": "Cuida el huerto de la botica.\nIntercambia esquejes por especias.",
		"poem": "Mi madre me dio un esqueje\ndel romero que crecía en su patio.\n\nHace años que no queda patio.\nHace años que no queda madre.\n\nCuando me preguntan qué edad tiene la planta,\nnunca sé desde cuándo contar.",
		"tool": "Tijeras de poda", "note": "El mango de madera lleva dos iniciales.\nUna está casi borrada por el pulgar.",
		"opening": "…y mira lo que creció junto al muro. ¿Le habrá gustado la sal?",
		"reply": "Es igualito al del patio.",
		"answer": "Tu madre decía que había que hablarle. Yo le cuento los chismes.",
		"herb": "Romero rastrero. Al separar las ramas encuentras el hilo con que sujetaste el primer esqueje.",
		"post": "Los percebes más pequeños ya cubren la última marca."
	}
]
