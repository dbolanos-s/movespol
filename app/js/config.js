/* Configuración del campus Gustavo Galindo — MoveSpol
 * Paradas según el Informe integral (28-11-2026). Coordenadas y vías: OpenStreetMap.
 * Flota: placas GEA observadas en campo (17, 18 y 24-11-2026).
 */
window.MS = window.MS || {};
(function (MS) {
  const config = {
    verificado: false,
    fuente: 'OpenStreetMap · paradas del Informe integral · aceras de abordaje por confirmar en campo',
    centro: [-2.1478, -79.9617],
    zoom: 16,
    limites: [[-2.1580, -79.9728], [-2.1390, -79.9492]],

    paradas: [
      { id: 'garita', nombre: 'Garita', ll: [-2.152736, -79.954242], camara: true, subida: true, bajada: true, nota: 'Fila única · revisión del Académico' },
      { id: 'fcv', nombre: 'FCV', ll: [-2.151880, -79.957490], subida: true, bajada: true, aprox: true, nota: 'FCV · COPOL' },
      { id: 'rectorado', nombre: 'Rectorado', ll: [-2.148622, -79.964834], subida: false, bajada: true, aprox: true, nota: 'Abordaje pendiente de confirmación de SG' },
      { id: 'fcsh', nombre: 'FCSH', ll: [-2.147960, -79.968010], camara: false, subida: true, bajada: true, nota: 'Parada frente al Bloque 8C' },
      { id: 'fcnm', nombre: 'FCNM', ll: [-2.146681, -79.968552], subida: true, bajada: true, nota: 'Subida y bajada' },
      { id: 'fiec', nombre: 'Gimnasio Bienestar', ll: [-2.143809, -79.967855], subida: true, bajada: true, nota: 'Frente a FIEC · giro de la Ruta Exprés' },
      { id: 'terminal', nombre: 'Terminal', ll: [-2.144836, -79.965174], camara: true, subida: true, bajada: true, nota: 'Reemplaza a FIMCP como parada' },
      { id: 'fadcom', nombre: 'FADCOM', ll: [-2.143824, -79.961786], subida: true, bajada: true, aprox: true, nota: 'Solo Ruta Completa' },
      { id: 'upc', nombre: 'UPC', ll: [-2.151977, -79.952426], subida: false, bajada: false, base: true, nota: 'Base operativa · buses estacionados' },
    ],

    rutas: {
      completa: {
        id: 'completa', nombre: 'Ruta Completa', corto: 'Completa', color: '#005CA9',
        paradas: ['garita', 'fcv', 'rectorado', 'fcsh', 'fcnm', 'fiec', 'terminal', 'fadcom'],
        coords: [[-2.152736,-79.954242],[-2.153235,-79.955482],[-2.153254,-79.955707],[-2.15321,-79.955939],[-2.153078,-79.956199],[-2.151899,-79.957461],[-2.151154,-79.958181],[-2.150535,-79.958884],[-2.150423,-79.959063],[-2.150293,-79.95944],[-2.150254,-79.959958],[-2.150691,-79.961493],[-2.150728,-79.961916],[-2.150607,-79.962192],[-2.14962,-79.963285],[-2.149395,-79.963583],[-2.148187,-79.965302],[-2.148298,-79.965357],[-2.148622,-79.964834],[-2.149106,-79.964165],[-2.14903,-79.964103],[-2.148187,-79.965302],[-2.147959,-79.965916],[-2.147884,-79.966647],[-2.147956,-79.967545],[-2.147886,-79.967826],[-2.147702,-79.968062],[-2.147382,-79.968243],[-2.147072,-79.968363],[-2.146682,-79.968443],[-2.146681,-79.968552],[-2.146682,-79.968443],[-2.146286,-79.968456],[-2.144543,-79.968098],[-2.144022,-79.967867],[-2.143757,-79.967666],[-2.143572,-79.967449],[-2.143476,-79.96728],[-2.143317,-79.966839],[-2.14331,-79.966521],[-2.143368,-79.96627],[-2.143453,-79.966117],[-2.143836,-79.965735],[-2.144177,-79.965448],[-2.144392,-79.965464],[-2.144671,-79.965363],[-2.144779,-79.965279],[-2.144836,-79.965174],[-2.144835,-79.965069],[-2.144757,-79.96492],[-2.145148,-79.964666],[-2.145336,-79.964447],[-2.145427,-79.964147],[-2.145401,-79.963808],[-2.145263,-79.963519],[-2.145053,-79.96323],[-2.143824,-79.961786],[-2.14371,-79.961623],[-2.143669,-79.961417],[-2.143773,-79.961225],[-2.143952,-79.96108],[-2.144745,-79.96048],[-2.144994,-79.96034],[-2.145306,-79.960297],[-2.145954,-79.9603],[-2.146185,-79.960229],[-2.146374,-79.960092],[-2.147231,-79.959019],[-2.147568,-79.958794],[-2.147813,-79.958721],[-2.148287,-79.958825],[-2.149715,-79.959247],[-2.150146,-79.959757],[-2.1503,-79.960121],[-2.1504,-79.960079],[-2.150386,-79.959707],[-2.150419,-79.959436],[-2.150633,-79.958979],[-2.15167,-79.957851],[-2.153155,-79.956269],[-2.153311,-79.955958],[-2.153359,-79.955746],[-2.153313,-79.955441],[-2.152238,-79.952728],[-2.152131,-79.952776],[-2.152736,-79.954242]],
      },
      expres: {
        id: 'expres', nombre: 'Ruta Exprés', corto: 'Exprés', color: '#D62828',
        paradas: ['garita', 'fcsh', 'fcnm', 'fiec'],
        coords: [[-2.152736,-79.954242],[-2.153235,-79.955482],[-2.153254,-79.955707],[-2.15321,-79.955939],[-2.153078,-79.956199],[-2.151899,-79.957461],[-2.151154,-79.958181],[-2.150535,-79.958884],[-2.150423,-79.959063],[-2.150293,-79.95944],[-2.150254,-79.959958],[-2.150691,-79.961493],[-2.150734,-79.961758],[-2.150684,-79.962048],[-2.150607,-79.962192],[-2.14962,-79.963285],[-2.148187,-79.965302],[-2.148013,-79.96573],[-2.147911,-79.966181],[-2.147884,-79.966647],[-2.147956,-79.967545],[-2.147842,-79.967916],[-2.147702,-79.968062],[-2.147502,-79.968181],[-2.147072,-79.968363],[-2.146938,-79.968405],[-2.146286,-79.968456],[-2.144543,-79.968098],[-2.144022,-79.967867],[-2.143757,-79.967666],[-2.14368,-79.967743],[-2.143809,-79.967855],[-2.144131,-79.968067],[-2.144488,-79.968196],[-2.14625,-79.968544],[-2.14665,-79.968556],[-2.147088,-79.968484],[-2.14743,-79.968359],[-2.147721,-79.968196],[-2.147929,-79.967995],[-2.148059,-79.967675],[-2.148082,-79.967472],[-2.14798,-79.966656],[-2.148002,-79.96625],[-2.148032,-79.966022],[-2.148238,-79.965478],[-2.148546,-79.964945],[-2.14937,-79.963793],[-2.149939,-79.963077],[-2.150734,-79.962191],[-2.150841,-79.961935],[-2.150842,-79.961565],[-2.1504,-79.960079],[-2.150386,-79.959707],[-2.150419,-79.959436],[-2.150505,-79.959207],[-2.150633,-79.958979],[-2.1508,-79.958782],[-2.153155,-79.956269],[-2.153311,-79.955958],[-2.153359,-79.955746],[-2.153313,-79.955441],[-2.152238,-79.952728],[-2.152131,-79.952776],[-2.152736,-79.954242]],
      },
    },

    /* clase: urbano | coach | buseta. ref: origen del cupo mostrado. */
    unidades: [
      { id: '5093', placa: 'GEA-5093', clase: 'urbano', puertas: 1, capacidad: 81, ref: 'carga máxima observada 17/11', verif: 'Tipología sin verificar', nota: 'Puertas reportadas sin funcionar el 18/11 (8:20)' },
      { id: '5568', placa: 'GEA-5568', clase: 'urbano', puertas: 1, capacidad: 80, ref: 'carga máxima observada 17/11', verif: 'Tipología sin verificar' },
      { id: '5569', placa: 'GEA-5569', clase: 'urbano', puertas: 1, capacidad: 85, ref: 'carga máxima observada 17/11', verif: 'Tipología sin verificar' },
      { id: '5096', placa: 'GEA-5096', clase: 'urbano', puertas: 2, capacidad: 83, ref: 'carga máxima observada 17/11', verif: 'Foto 18/11 · número 29', nota: 'Dos puertas reportadas en funcionamiento (18/11)' },
      { id: '5097', placa: 'GEA-5097', clase: 'coach', puertas: 1, capacidad: 80, ref: 'carga máxima observada 17/11', verif: 'Foto 18/11 · placa por confirmar' },
      { id: '5092', placa: 'GEA-5092', clase: 'urbano', puertas: 1, capacidad: 70, ref: 'valor de demostración', verif: 'Foto 18/11 · bus grande' },
      { id: '5095', placa: 'GEA-5095', clase: 'urbano', puertas: 1, capacidad: 70, ref: 'valor de demostración', verif: 'Foto 18/11 · insignia Chevrolet / FTR' },
      { id: '5091', placa: 'GEA-5091', clase: 'coach', puertas: 1, capacidad: 50, ref: 'valor de demostración', verif: 'Foto 18/11 · número 36' },
      { id: '5071', placa: 'GEA-5071', clase: 'urbano', puertas: 1, capacidad: 60, ref: 'valor de demostración', verif: 'Modelo no determinado' },
      { id: 'ROSA', placa: 'Por asociar', clase: 'buseta', puertas: 1, capacidad: 25, ref: 'valor de demostración', verif: 'Buseta tipo Rosa · placa por asociar' },
    ],

    /* Conductores de demostración (nombres ficticios). estado base: disponible | descanso.
       "En turno" se calcula cuando el conductor está a cargo de una unidad en servicio. */
    conductores: [
      { id: 'c1', nombre: 'Carlos Mendoza', estado: 'disponible' },
      { id: 'c2', nombre: 'Luis Andrade', estado: 'disponible' },
      { id: 'c3', nombre: 'Jorge Villacís', estado: 'disponible' },
      { id: 'c4', nombre: 'Marco Salazar', estado: 'disponible' },
      { id: 'c5', nombre: 'Pedro Cedeño', estado: 'disponible' },
      { id: 'c6', nombre: 'Diego Zambrano', estado: 'disponible' },
      { id: 'c7', nombre: 'Andrés Polo', estado: 'descanso' },
      { id: 'c8', nombre: 'Ricardo Vera', estado: 'disponible' },
    ],

    bicipol: [
      { id: 'b1', nombre: 'Estación Garita', ll: [-2.15185, -79.95344], total: 15 },
      { id: 'b2', nombre: 'Estación Rectorado', ll: [-2.14876, -79.96403], total: 15 },
    ],

    parametros: {
      velocidadKmh: 20,
      tiempoPuertasS: 8,
      ascensoPorPersonaS: { 1: 2.4, 2: 1.7 },
      descensoPorPersonaS: { 1: 1.6, 2: 1.1 },
      revisionAbiertoS: 1,
      revisionAbrirS: 3,
      pctAbierto: 0.7,
      esperaParadaEstimadaS: 25,
      salidaMaxEsperaMin: 8,
      expresInicio: 6 * 3600 + 45 * 60,
      expresFin: 9 * 3600 + 15 * 60,
      coberturaMinCompleta: 2,
      umbrales: { moderada: 10, alta: 25, aglomeracion: 40 },
      radioValidacionM: 80,
      esperaMaxMin: 30,
      factorDemanda: 1,
      reservaBiciMin: 5,
      prestamoBiciMin: 15,
    },
  };
  MS.config = config;
})(window.MS);
