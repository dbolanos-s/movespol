// Propuestas surgidas de la reunión (contenido estático, no son datos en vivo).
export const PROP=[
 ["Consola web de Servicios Generales","Es la aplicación para quien coordina: ver dónde están los buses, la concentración en todo momento, configurar alertas y revisar estadísticas.","gerencia","Fase 1","Servidor + app estudiante + consola"],
 ["Decisión de despacho desde la consola","La decisión de despachar es de Servicios Generales: autoriza la salida, amplía la espera o refuerza una parada a partir de las alertas del mapa.","gerencia","Fase 1","Alerta → coordinador → despacho"],
 ["Consola propia para GTSI","GTSI gestiona dispositivos, usuarios, integraciones, privacidad y respaldos desde su propia interfaz, separada de la de Servicios Generales.","sensores","Fase 1","Plataforma · GTSI"],
 ["Alerta: mucha gente en una parada","El mapa de concentración avisa al coordinador para que despache un bus de refuerzo a esa parada y descongestione.","gerencia","Fase 1","Mapa de concentración"],
 ["Alerta: se acabaron las bicicletas","Aviso configurable (por ejemplo, cuando queden 5 o 7) para reponer o mover bicicletas a tiempo.","gerencia","Fase 1","Disponibilidad de bicis"],
 ["Parámetros configurables","Umbrales de concentración, bicicletas y ocupación; tiempo de espera antes de salir (3 a 5 minutos fuera de hora pico).","gerencia","Fase 1","Reglas de alerta"],
 ["Estadísticas para decidir capacidad","Vueltas, buses, tiempos, atrasos, cuánta gente se movió y a qué hora. Sirve para decidir frecuencia y si aumentar la capacidad.","gerencia","Fase 1","No es una votación de rutas"],
 ["Disponibilidad de bicicletas en la app","El estudiante ve desde el aula si hay bicicletas, sin ir hasta la parada a averiguarlo. En Fase 2 también en el tótem.","estudiante","Fase 1","App estudiante"],
 ["Bicicletas en ambos sentidos","Garita → Rectorado y también Rectorado → Garita, con inicio y fin de viaje registrados en cada estación.","estudiante","Fase 1","BiciPOL"],
 ["Aviso «no llegarás a tu clase»","Alerta preventiva cruzando el horario del estudiante con las salidas, sin bloquearle el curso. Útil para novatos.","estudiante","Fase 2","Integración de horarios · GTSI"],
 ["Apoyo con bicicleta para quien solo alcanza Express","Sugerir ruta en bicicleta desde Rectorado cuando la ruta Express no llega a su facultad.","estudiante","Fase 2","Rutas + BiciPOL"],
 ["Mapa de concentración con cámaras de parada","Las cámaras que ya tiene la universidad cuentan a los que esperan en paradas clave. Solo Servicios Generales ve el mapa; el estudiante no envía su ubicación ni ve estos datos.","sensores","Fase 1","Cámaras existentes · GTSI"],
 ["La app del estudiante solo muestra bus y tiempo de llegada","Sin conteos, sin ocupación del bus y sin mapa de concentración: el estudiante ve dónde está el bus y cuánto falta. Los conteos son para Servicios Generales.","estudiante","Fase 1","Alcance de la app"],
 ["QR en el bus para ver su estado","Con un QR el estudiante consulta el estado de la unidad sin necesidad de tótem.","estudiante","Fase 1","Alternativa económica"],
 ["Contar a todos los que suben","La capacidad debe contar sentados y de pie, y variar según el tipo de bus (por ejemplo, unas 40 a 60 personas).","sensores","Fase 1","Capacidad por unidad"],
 ["Sensor de puerta que activa el conteo","El conteo solo funciona con la puerta abierta, para evitar falsos positivos.","sensores","Fase 1","Sensores en bus"],
 ["Tótem en la segunda fase","Primera versión sin tótem o con uno solo: el celular ya muestra el tiempo de llegada. Los tótems se piden cuando el piloto demuestre que funciona.","sensores","Fase 2","Costo referencial ≈ US$ 4.000 c/u"],
 ["Sensores en bicicletas: evaluar costo","La inversión se vio alta. Revisar alternativas más económicas (sensores de peso en la estación) antes de decidir.","sensores","Fase 2","Análisis de costos"],
 ["Material para la presentación","Video del simulador, un slide para el mapa de concentración también en buses y dejar claras las dos alertas (se acabaron las bicicletas / hay mucha gente).","gerencia","Pendiente","Presentación"]
];
