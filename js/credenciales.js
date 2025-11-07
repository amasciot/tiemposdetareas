//Estas credenciales son limitadas y solo para realizar consultas, 
//no permiten editar ni crear
const usernameConsultas = 'rq_consultas@telecentro';
const passwordConsultas = '18f924ad558dfeaccb98ef45f8b0cdde7a1e113c2c3e261fabfd7b43172f';

/////////////////////////////////////////
////////Botonera del menu derecho////////
/////////////////////////////////////////

const boton_aside = ['Nodos_Repetidos',
                    'Consulta_Ruta_Actual',
                    
                    'cypCheck',
                    'vffCheck',
                    'Nueva',
                    
                   
                    'Perdidascheck', 
                                    
                    ];

////Registro de consulta////❌No esta en uso
const consultas = {}

////Registro de tipo de recurso////❌No esta en uso
const tipoRecurso = {
  1: 'Red',
  2: 'Dual',
  3: 'Edificios',
  4: 'Fibra',
  11: 'Infr',
  20: 'Preventivo'
};
/////////////////////////////////////////////////
///////////////grupos de Afinidad//////////////////
////////////////////////////////////////////////



/////////////////////////////////////////////////
///////////////grupos de Relacion//////////////////
////////////////////////////////////////////////
const gruposRelacion = {
    "26": ["Mail CNOC"],
    "27": ['Caida Parcial'],
    "41": ['Backlog'],
    "53": ['Atencion Turno Noche'],
    "84": ['Escalamiento de Red'],
    "40": ['Atencion Turno Tarde'],
    //"33": ['Escalamiento de Red'],
    // Agrega más grupos si es necesario
};


////////Contratistas//////////////////////////////
////Datos de contratistas para incio de script////
//////////////////////////////////////////////////

const contratistasCorrectivo = [
    {"Nombre" : "Epica Nero","Zona": "CABA","Idexterno" : "1000-1015","SubZona":"RED C-SUB02",},
    {"Nombre":"Pebcom","Zona": "CABA","Idexterno":"1000-1010","SubZona":"RED C-SUB03",},
    {"Nombre":"Sur Red","Zona": "CABA","Idexterno":"1000-1014","SubZona":"RED C-SUB05",},
    {"Nombre":"RD Construcciones","Zona": "CABA","Idexterno":"1000-100","SubZona":"RED C-SUB04",},
    {"Nombre":"Epica Nero","Zona": "Oeste","Idexterno":"1000-1016","SubZona":"RED O-SUB02",},
    {"Nombre":"Pebcom","Zona": "Oeste","Idexterno":"1000-1011","SubZona":"RED O-SUB04",},
    {"Nombre":"RD Construcciones","Zona": "Oeste","Idexterno":"1000-101","SubZona":"RED O-SUB05",},
    {"Nombre":"SBC","Zona": "Oeste","Idexterno":"1000-1017","SubZona":"RED O-SUB03",},
    {"Nombre":"SICE","Zona": "Oeste","Idexterno":"309-041","SubZona":"RED O-SUB07",},
    {"Nombre":"JMC","Zona": "Norte","Idexterno":"309-012","SubZona":"RED N-SUB03",},
    {"Nombre":"Pebcom","Zona": "Norte","Idexterno":"1000-1012","SubZona":"RED N-SUB04",},
    {"Nombre":"Telecaf","Zona": "Norte","Idexterno":"1001-0001","SubZona":"RED N-SUB01",},
    {"Nombre":"ICS","Zona": "Sur","Idexterno":"1001-123","SubZona":"RED S-SUB03A",},
    {"Nombre":"Insertel","Zona": "Sur","Idexterno":"309-020","SubZona":"RED S-SUB01",},
    {"Nombre":"Sandernet","Zona": "Sur","Idexterno":"1001-0005","SubZona":"RED S-SUB04",},
    {"Nombre":"SICE","Zona": "Sur","Idexterno":"309-040","SubZona":"RED S-SUB02",},
    {"Nombre":"Sur Red","Zona": "Sur","Idexterno":"1000-1013","SubZona":"RED S-SUB05",},
    ];

const contratistasMIC = [
  {"Nombre": "Epica Nero","Zona": "CABA","Idexterno": "1000-1019/01","SubZona": "RED C-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "CABA","Idexterno": "1000-1020/01","SubZona": "RED C-SUB03",},
  {"Nombre": "Sur Red",  "Zona": "CABA","Idexterno": "1000-1022/01","SubZona": "RED C-SUB05",},
  {"Nombre": "RD Construcciones",  "Zona": "CABA","Idexterno": "1000-1021/01","SubZona": "RED C-SUB04",},
  {"Nombre": "Epica Nero",  "Zona": "Oeste","Idexterno": "1000-1023/01","SubZona": "RED O-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "Oeste","Idexterno": "1000-1025/01","SubZona": "RED O-SUB04",},
  {"Nombre": "RD Construcciones",  "Zona": "Oeste","Idexterno": "1000-1018/01","SubZona": "RED O-SUB05",},
  {"Nombre": "SBC",  "Zona": "Oeste","Idexterno": "1000-1018/01","SubZona": "RED O-SUB03",},
  {"Nombre": "SICE",  "Zona": "Oeste","Idexterno": "1000-1049/01","SubZona": "RED O-SUB07",},
  {"Nombre": "JMC",  "Zona": "Norte","Idexterno": "1000-1027/01","SubZona": "RED N-SUB03",},
  {"Nombre": "Pebcom",  "Zona": "Norte","Idexterno": "1000-1028/01","SubZona": "RED N-SUB04",},
  {"Nombre": "Telecaf",  "Zona": "Norte","Idexterno": "1000-1030/01","SubZona": "RED N-SUB01",},
  {"Nombre": "ICS",  "Zona": "Sur","Idexterno": "1000-1031/01","SubZona": "RED S-SUB03A",},
  {"Nombre": "Insertel",  "Zona": "Sur","Idexterno": "1000-1032/01","SubZona": "RED S-SUB01",},
  {"Nombre": "Sandernet",  "Zona": "Sur","Idexterno": "1001-0005","SubZona": "RED S-SUB04",},
  {"Nombre": "SICE",  "Zona": "Sur","Idexterno": "1000-1034/01","SubZona": "RED S-SUB02",},
  {"Nombre": "Sur Red",  "Zona": "Sur","Idexterno": "1000-1035/01","SubZona": "RED S-SUB05",},
];

const contratistasPreventivo = [
  {"Nombre": "Epica Nero","Zona": "CABA","Idexterno": "1000-1019","SubZona": "PRE C-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "CABA","Idexterno": "1000-1025","SubZona": "PRE C-SUB03",},
  {"Nombre": "Sur Red",  "Zona": "CABA","Idexterno": "1000-1022","SubZona": "PRE C-SUB05",},
  {"Nombre": "RD Construcciones",  "Zona": "CABA","Idexterno": " 1000-1021","SubZona": "PRE C-SUB04",},
  {"Nombre": "Epica Nero",  "Zona": "Oeste","Idexterno": "1000-1023","SubZona": "PRE O-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "Oeste","Idexterno": "1000-1025","SubZona": "PRE O-SUB04",},
  {"Nombre": "RD Construcciones",  "Zona": "Oeste","Idexterno": "1000-1018","SubZona": "PRE O-SUB05",},
  {"Nombre": "SBC",  "Zona": "Oeste","Idexterno": "1000-1026","SubZona": "PRE O-SUB03",},
  {"Nombre": "SICE",  "Zona": "Oeste","Idexterno": "1000-1049","SubZona": "PRE O-SUB07",},
  {"Nombre": "JMC",  "Zona": "Norte","Idexterno": "1000-1027","SubZona": "PRE N-SUB03",},
  {"Nombre": "Pebcom",  "Zona": "Norte","Idexterno": "1000-1028","SubZona": "PRE N-SUB04",},
  {"Nombre": "Telecaf",  "Zona": "Norte","Idexterno": "1000-1030","SubZona": "PRE N-SUB01",},
  {"Nombre": "ICS",  "Zona": "Sur","Idexterno": "1000-1031","SubZona": "PRE S-SUB03A",},
  {"Nombre": "Insertel",  "Zona": "Sur","Idexterno": "1000-1032","SubZona": "PRE S-SUB01",},
  {"Nombre": "SICE",  "Zona": "Sur","Idexterno": "1000-1034","SubZona": "PRE S-SUB02",},
  {"Nombre": "Sur Red",  "Zona": "Sur","Idexterno": "1000-1035","SubZona": "PRE S-SUB05",},
];

const contratistasInfra = [
  {"Nombre": "Epica Nero","Zona": "CABA","Idexterno": "1001-100","SubZona": "PRE C-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "CABA","Idexterno": "1001-101","SubZona": "PRE C-SUB03",},
  {"Nombre": "Sur Red",  "Zona": "CABA","Idexterno": "1001-99","SubZona": "PRE C-SUB05",},
  {"Nombre": "RD Construcciones",  "Zona": "CABA","Idexterno": " 1001-102","SubZona": "PRE C-SUB04",},
  {"Nombre": "Epica Nero",  "Zona": "Oeste","Idexterno": "1001-106","SubZona": "PRE O-SUB02",},
  {"Nombre": "Pebcom",  "Zona": "Oeste","Idexterno": "1001-104","SubZona": "PRE O-SUB04",},
  {"Nombre": "RD Construcciones",  "Zona": "Oeste","Idexterno": "1001-107","SubZona": "PRE O-SUB05",},
  {"Nombre": "SBC",  "Zona": "Oeste","Idexterno": "1001-105","SubZona": "PRE O-SUB03",},
  {"Nombre": "SICE",  "Zona": "Oeste","Idexterno": "309-042","SubZona": "PRE O-SUB07",},
  {"Nombre": "JMC",  "Zona": "Norte","Idexterno": "1001-112","SubZona": "PRE N-SUB03",},
  {"Nombre": "Pebcom",  "Zona": "Norte","Idexterno": "1001-114","SubZona": "PRE N-SUB04",},
  {"Nombre": "Telecaf",  "Zona": "Norte","Idexterno": "1001-113","SubZona": "PRE N-SUB01",},
  {"Nombre": "ICS",  "Zona": "Sur","Idexterno": "1001-111","SubZona": "PRE S-SUB03A",},
  {"Nombre": "Insertel",  "Zona": "Sur","Idexterno": "1001-108","SubZona": "PRE S-SUB01",},
  {"Nombre": "SICE",  "Zona": "Sur","Idexterno": "1001-110","SubZona": "PRE S-SUB02",},
  {"Nombre": "Sur Red",  "Zona": "Sur","Idexterno": "1001-109","SubZona": "PRE S-SUB05",},
  {"Nombre": "Sandernet",  "Zona": "Sur","Idexterno": "1001-222","SubZona": "PRE S-SUB04",},
];

const gestionesPendientes = [
  {"Nombre": "Gestiones Pendientes",  "Zona": "Gestiones Pendientes","Idexterno": "4000-2012","SubZona": "Gestiones Pendientes",
  }]

////////////////////////////////////
////////Capas de RED////////////////
////////////////////////////////////

////Edificios
let edificios = []
let tipificacionesEdificio = [
    {id: '402', Tipificacion: 'Verificacion de falla de edificio'},
    {id: '1003',Tipificacion: 'Solicitud de reparacion de Edificio'},
    {id: '4018',Tipificacion: 'Limpieza de Ingress en Edificio'},
    {id: '400',Tipificacion: 'Traspaso de edificio de Red'},
    {id: '4022',Tipificacion: 'Solicitud de reparacion GPON Edificio'},
    {id: '5023',Tipificacion: 'Solicitud de reparacion GPON Edificio'}
];

let capas = [
  {
      capa: 'Edificios',
      tipificaciones: [
          { id: '4018', Tipificacion: 'Limpieza de ingress en Edificio',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '402', Tipificacion: 'Verificación de Falla de Edificio',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '1003', Tipificacion: 'Solicitud de reparacion de Edificio',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'Energía',
      tipificaciones: [
          { id: '4001', Tipificacion: 'Reposicion de Baterias',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '1004', Tipificacion: 'Verificación de Falla de Fuente',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'Red',
      tipificaciones: [
          { id: '4017', Tipificacion: 'Verificación de Falla Masiva de RED',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4050', Tipificacion: 'Solicitud de Reparacion de RED',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4015', Tipificacion: 'Limpieza de Ingress',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4037', Tipificacion: 'Limpieza de Ingress Intermitente',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4038', Tipificacion: 'Limpieza de Ingress en franja Horaria',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4055', Tipificacion: 'Solicitud de reparación de RED de Alta Prioridad',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '1001', Tipificacion: 'Normalizado de RED de Alta Prioridad',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4019', Tipificacion: 'Verificación de Falla General de RED',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4009', Tipificacion: 'Verificación de Falla de Access Point',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5001', Tipificacion: 'Normalizado de RED',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4068', Tipificacion: 'Repitencia en Afectacion a Edificios',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4072', Tipificacion: 'Repitencia en Afectacion a Fuentes',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4069', Tipificacion: 'Repitencia en Afectacion a Nodos',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'FO',
      tipificaciones: [
          { id: '4085', Tipificacion: 'Verificación de punto de corte',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4035', Tipificacion: 'Verificacion Alarma Onmsi',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4036', Tipificacion: 'Verificación de punto de Atenuación',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'GPON',
      tipificaciones: [
          { id: '4026', Tipificacion: 'Verificacion Gpon Corporativo',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4088', Tipificacion: 'Solicitud de Reparacion de Red GPON',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5023', Tipificacion: 'Solicitud de reparación Gpon Edificio',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4023', Tipificacion: 'Falla de Edificio Gpon',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4025', Tipificacion: 'Falla Masiva Gpon',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '1002', Tipificacion: 'Normalizado de Red Gpon',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'Infra',
      tipificaciones: [
          { id: '4089', Tipificacion: 'Aplomado de Columna/Poste',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4086', Tipificacion: 'Corrección del tendido de RED',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5001', Tipificacion: 'Normalizado de RED c/Infraestructura',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5007', Tipificacion: 'Reparacion de Infraestructura Prioritaria',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5002', Tipificacion: 'Reemplazo de Columna/Poste',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4058', Tipificacion: 'Reparación de camaras',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4059', Tipificacion: 'Reparación de tapa de cámara',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '1034', Tipificacion: 'Reconectorizado de Pasivos',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4059', Tipificacion: 'Reparacion Tapa de Camara',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5014', Tipificacion: 'Traspaso de Fuente',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '5010', Tipificacion: 'Traspaso de Optico',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'VRG',
      tipificaciones: [
          { id: '4024', Tipificacion: 'Verificacion de Red Gpon',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'FO Programado',
      tipificaciones: [
          { id: '4075', Tipificacion: 'Relevamiento/Corrección de FO',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4079', Tipificacion: 'Completar fusiones en CE',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4080', Tipificacion: 'Conexión de FO en Red Activa',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4077', Tipificacion: 'Tareas en MINIHUB',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4078', Tipificacion: 'Tareas en RO',Cantidad:0, backlog:[{b1:0,Detalle:[]}, {b2:0,Detalle:[]}, {b3:0,Detalle:[]}, {backlog:0,Detalle:[]}] },
          { id: '4076', Tipificacion: 'Relevamiento/Corrección en HUB',Cantidad:0 }
      ],Cantidad:0
  },
  {
      capa: 'Otros',
      tipificaciones: [],
      Cantidad:0
  }
];
const gruposClientesVIP = {
    
    "4600193" : 'Mirtha Gladys Godoy_RLandaluce',
    "2219948" : 'Stella Maris Locukjewski_ARPierri',
    "6848144" : 'Daniel Alejandro Camara_FHerrera', 
    
};