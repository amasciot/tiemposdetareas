// =================================================================
// NUEVAS FUNCIONES PARA CONTROLAR EL SPINNER
// =================================================================

// Función para MOSTRAR el spinner
function showSpinner() {
    const spinner = document.getElementById('spinner-container');
    if (spinner) {
        spinner.style.display = 'flex';
    }
}

// Función para OCULTAR el spinner
function hideSpinner() {
    const spinner = document.getElementById('spinner-container');
    if (spinner) {
        spinner.style.display = 'none';
    }
}

// =================================================================
// SISTEMA DE CACHÉ PARA LA BASE DE DATOS - MEJORADO
// =================================================================

// Clave para el almacenamiento local
const CACHE_KEY_NODOS = 'base_datos_nodos_cache';
const CACHE_TIMESTAMP_KEY = 'base_datos_nodos_timestamp';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 horas en milisegundos

// Función para verificar si el caché es válido
function esCacheValido() {
    try {
        const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
        if (!timestamp) return false;
        
        const ahora = new Date().getTime();
        const diferencia = ahora - parseInt(timestamp);
        return diferencia < CACHE_DURATION;
    } catch (error) {
        console.error('Error verificando caché:', error);
        return false;
    }
}

// Función para guardar en caché
function guardarEnCache(datos) {
    try {
        const datosSerializados = JSON.stringify(Array.from(datos.entries()));
        localStorage.setItem(CACHE_KEY_NODOS, datosSerializados);
        localStorage.setItem(CACHE_TIMESTAMP_KEY, new Date().getTime().toString());
        console.log('Base de datos guardada en caché correctamente. Nodos:', datos.size);
        return true;
    } catch (error) {
        console.error('Error guardando en caché:', error);
        // Verificar si es problema de espacio
        if (error.name === 'QuotaExceededError') {
            console.error('Espacio en localStorage excedido. Limpiando caché...');
            limpiarCache();
        }
        return false;
    }
}

// Función para cargar desde caché
function cargarDesdeCache() {
    try {
        const datosSerializados = localStorage.getItem(CACHE_KEY_NODOS);
        if (!datosSerializados) {
            console.log('No hay datos en caché');
            return null;
        }
        
        const datosArray = JSON.parse(datosSerializados);
        const mapCargado = new Map(datosArray);
        console.log('Caché cargado correctamente. Nodos:', mapCargado.size);
        return mapCargado;
    } catch (error) {
        console.error('Error cargando desde caché:', error);
        return null;
    }
}

// Función para limpiar el caché
function limpiarCache() {
    try {
        localStorage.removeItem(CACHE_KEY_NODOS);
        localStorage.removeItem(CACHE_TIMESTAMP_KEY);
        console.log('Caché limpiado correctamente');
        return true;
    } catch (error) {
        console.error('Error limpiando caché:', error);
        return false;
    }
}

// Función para obtener información del caché
function obtenerInfoCache() {
    try {
        const timestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY);
        const datos = localStorage.getItem(CACHE_KEY_NODOS);
        
        if (!timestamp || !datos) {
            return { existe: false, valido: false, nodos: 0, fecha: null };
        }
        
        const datosArray = JSON.parse(datos);
        const esValido = esCacheValido();
        
        return {
            existe: true,
            valido: esValido,
            nodos: datosArray ? datosArray.length : 0,
            fecha: new Date(parseInt(timestamp)).toLocaleString()
        };
    } catch (error) {
        console.error('Error obteniendo info del caché:', error);
        return { existe: false, valido: false, nodos: 0, fecha: null };
    }
}

// =================================================================
// BASE DE DATOS DE NODOS (con sistema de caché mejorado)
// =================================================================
let baseDatosNodos = new Map();

// =================================================================
// FUNCIÓN MODIFICADA PARA CARGAR DESDE JSON EN GITHUB (CORREGIDA)
// =================================================================
async function cargarDesdeJSON() {
    let nodosCargados = 0;
    let errores = 0;
    
    try {
        showSpinner();
        
        console.log('Solicitando archivo JSON desde GitHub...');
        
        const jsonUrl = 'https://raw.githubusercontent.com/amasciot/Nwrepo/refs/heads/main/ExportNodos.csv';
        
        const response = await fetch(jsonUrl);
        
        if (!response.ok) {
            throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
        }
        
        const jsonData = await response.json();
        console.log('JSON recibido. Estructura:', typeof jsonData);
        
        if (!jsonData || (typeof jsonData !== 'object')) {
            throw new Error('El archivo JSON no tiene un formato válido');
        }
        
        // EJECUTAR ANÁLISIS DETALLADO ANTES DE PROCESAR
        console.log('🔬 Iniciando análisis detallado del JSON...');
        const analisis = analizarCargaJSON(jsonData);
        
        // Limpiar el Map antes de cargar nuevos datos
        baseDatosNodos.clear();
        
        if (Array.isArray(jsonData)) {
            console.log('\n🔄 INICIANDO CARGA EN MEMORIA...');
            
            // Contador para duplicados
            let duplicadosCount = 0;
            let invalidosCount = 0;
            
            jsonData.forEach((item, index) => {
                try {
                    let claveNodo = item['Nodo Ubic.'];
                    let idFuente = item['Id fuente'];
                    let domicilio = item['Nodo Direccion'];
                    
                    if (claveNodo) {
                        const claveNormalizada = claveNodo.toUpperCase().trim();
                        
                        if (claveNormalizada === '') {
                            invalidosCount++;
                            return; // Saltar elementos inválidos
                        }
                        
                        // Verificar si ya existe
                        if (baseDatosNodos.has(claveNormalizada)) {
                            duplicadosCount++;
                            console.log(`   ⚠️ Duplicado #${duplicadosCount}: "${claveNormalizada}" (índice ${index})`);
                        }
                        
                        baseDatosNodos.set(claveNormalizada, {
                            idFuente: idFuente ? idFuente.toString() : '',
                            domicilio: domicilio || 'Domicilio no disponible'
                        });
                        nodosCargados++;
                        
                    } else {
                        invalidosCount++;
                    }
                } catch (errorItem) {
                    console.error(`Error procesando elemento ${index}:`, errorItem);
                    errores++;
                }
            });
            
            console.log('\n📦 RESULTADO FINAL DE CARGA:');
            console.log(`✅ Nodos cargados en memoria: ${nodosCargados}`);
            console.log(`🔄 Duplicados omitidos: ${duplicadosCount}`);
            console.log(`❌ Elementos inválidos: ${invalidosCount}`);
            console.log(`⚠️ Errores de procesamiento: ${errores}`);
            
        } else {
            // Procesamiento para formato objeto (clave-valor)
            console.log('Procesando JSON como objeto...');
            Object.entries(jsonData).forEach(([claveNodo, datos], index) => {
                try {
                    if (claveNodo) {
                        const idFuente = datos['Id fuente'] || datos.idFuente || '';
                        const domicilio = datos['Nodo Direccion'] || datos.domicilio || 'Domicilio no disponible';
                        
                        baseDatosNodos.set(claveNodo.toUpperCase().trim(), {
                            idFuente: idFuente.toString(),
                            domicilio: domicilio
                        });
                        nodosCargados++;
                    }
                } catch (errorItem) {
                    console.error(`Error procesando clave ${claveNodo}:`, errorItem);
                    errores++;
                }
            });
        }
        
        // VERIFICACIÓN FINAL
        console.log('\n🔍 VERIFICACIÓN FINAL:');
        console.log(`📊 Total en baseDatosNodos: ${baseDatosNodos.size}`);
        
        // Mostrar ejemplos de datos cargados
        console.log('🔢 Ejemplos de nodos cargados:');
        const primerosNodos = Array.from(baseDatosNodos.entries()).slice(0, 5);
        primerosNodos.forEach(([clave, datos], index) => {
            console.log(`  ${index + 1}. ${clave} → ID: ${datos.idFuente}, Domicilio: ${datos.domicilio.substring(0, 30)}...`);
        });
        
        if (nodosCargados === 0) {
            throw new Error('No se pudieron cargar nodos desde el JSON');
        }
        
        // Intentar guardar en caché
        const cacheGuardado = guardarEnCache(baseDatosNodos);
        
        return { 
            exito: true, 
            fuente: 'json', 
            nodos: nodosCargados, 
            nodosEnMemoria: baseDatosNodos.size,
            errores: errores,
            cacheGuardado: cacheGuardado,
            analisis: analisis
        };
        
    } catch (error) {
        console.error('❌ Error crítico cargando desde JSON:', error);
        
        const infoCache = obtenerInfoCache();
        if (infoCache.existe && infoCache.nodos > 0) {
            console.log('Intentando cargar desde caché expirado como respaldo...');
            const datosCache = cargarDesdeCache();
            if (datosCache && datosCache.size > 0) {
                baseDatosNodos = datosCache;
                console.log(`✅ Respaldo: Cargados ${baseDatosNodos.size} nodos desde caché expirado`);
                return { 
                    exito: true, 
                    fuente: 'cache_expirado', 
                    nodos: baseDatosNodos.size,
                    advertencia: 'Se usó caché expirado por error en JSON' 
                };
            }
        }
        
        return { 
            exito: false, 
            fuente: 'error', 
            error: error.message,
            nodos: 0 
        };
        
    } finally {
        hideSpinner();
    }
}

// =================================================================
// FUNCIÓN MEJORADA PARA CARGAR LA BASE DE DATOS
// =================================================================
async function cargarBaseDatosNodos() {
    console.log('=== INICIANDO CARGA DE BASE DE DATOS ===');
    
    // Verificar si hay un caché válido primero
    const infoCache = obtenerInfoCache();
    if (infoCache.existe && infoCache.valido) {
        console.log('Cargando desde caché válido...');
        const datosCache = cargarDesdeCache();
        if (datosCache && datosCache.size > 0) {
            baseDatosNodos = datosCache;
            console.log(`✅ Base de datos cargada desde caché: ${baseDatosNodos.size} nodos`);
            return { 
                exito: true, 
                fuente: 'cache', 
                nodos: baseDatosNodos.size,
                nodosEnMemoria: baseDatosNodos.size
            };
        }
    }
    
    // Si no hay caché válido, cargar desde JSON
    console.log('Cargando desde archivo JSON en GitHub...');
    return await cargarDesdeJSON();
}


// =================================================================
// FUNCIÓN MEJORADA PARA CARGAR LA BASE DE DATOS (ACTUALIZADA)
// =================================================================
async function cargarBaseDatosNodos() {
    console.log('=== INICIANDO CARGA DE BASE DE DATOS ===');
    
    // Verificar si hay un caché válido primero
    const infoCache = obtenerInfoCache();
    if (infoCache.existe && infoCache.valido) {
        console.log('Cargando desde caché válido...');
        const datosCache = cargarDesdeCache();
        if (datosCache && datosCache.size > 0) {
            baseDatosNodos = datosCache;
            console.log(`✅ Base de datos cargada desde caché: ${baseDatosNodos.size} nodos`);
            return { exito: true, fuente: 'cache', nodos: baseDatosNodos.size };
        }
    }
    
    // Si no hay caché válido, cargar desde JSON
    console.log('Cargando desde archivo JSON en GitHub...');
    return await cargarDesdeJSON();
}

// Función para buscar información del nodo
function buscarInfoNodo(claveNodo) {
    if (!claveNodo) {
        return null;
    }
    
    const claveNormalizada = claveNodo.toUpperCase().trim();
    return baseDatosNodos.get(claveNormalizada);
}

// =================================================================
// FUNCIÓN MEJORADA PARA RECARGAR (ACTUALIZADA)
// =================================================================
async function recargarBaseDatos() {
    console.log('=== SOLICITUD DE RECARGA MANUAL ===');
    
    try {
        // Mostrar confirmación
        const confirmar = confirm('¿Estás seguro de que quieres recargar la base de datos? Esto puede tomar unos segundos.');
        if (!confirmar) {
            return;
        }
        
        showSpinner();
        
        // Limpiar caché existente
        limpiarCache();
        
        // Forzar carga desde JSON
        const resultado = await cargarDesdeJSON();
        
        if (resultado.exito) {
            let mensaje = `✅ Base de datos recargada correctamente\n`;
            mensaje += `Nodos cargados: ${resultado.nodos}\n`;
            mensaje += `Fuente: ${resultado.fuente}`;
            
            if (resultado.advertencia) {
                mensaje += `\n⚠️ ${resultado.advertencia}`;
            }
            
            alert(mensaje);
            console.log('Recarga exitosa:', resultado);
            
        } else {
            throw new Error(resultado.error || 'Error desconocido al recargar');
        }
        
        // Actualizar la interfaz
        mostrarMensajeInicial();
        
    } catch (error) {
        console.error('Error en recarga manual:', error);
        alert(`❌ Error al recargar la base de datos:\n${error.message}`);
    } finally {
        hideSpinner();
    }
}

// Función para verificar el estado actual de la base de datos
function verificarEstadoBaseDatos() {
    const infoCache = obtenerInfoCache();
    const estado = {
        baseDatos: {
            nodosEnMemoria: baseDatosNodos.size,
            ejemplo: baseDatosNodos.size > 0 ? 
                Array.from(baseDatosNodos.entries()).slice(0, 2) : 
                'No hay datos'
        },
        cache: infoCache,
        localStorage: {
            disponible: typeof Storage !== 'undefined',
            espacio: 'No medible directamente'
        }
    };
    
    console.log('=== ESTADO ACTUAL DE LA BASE DE DATOS ===', estado);
    return estado;
}

// =================================================================
// NUEVA FUNCIÓN PARA EL ESTADO INICIAL (MEJORADA)
// =================================================================
function mostrarMensajeInicial() {
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    const grid = document.getElementsByName('grid-tablas')[0];

    if (contenedorTabla) {
        contenedorTabla.innerHTML = '';
        
        const mensaje = document.createElement('div');
        mensaje.style.padding = '20px';
        mensaje.style.textAlign = 'center';
        mensaje.style.backgroundColor = '#f8f9fa';
        mensaje.style.border = '1px solid #dee2e6';
        mensaje.style.borderRadius = '5px';
        
        // Obtener información detallada del estado
        const infoCache = obtenerInfoCache();
        const stats = {
            nodosEnMemoria: baseDatosNodos.size,
            cacheValido: infoCache.valido,
            cacheNodos: infoCache.nodos,
            cacheFecha: infoCache.fecha
        };
        
        let infoEstado = '';
        if (stats.nodosEnMemoria > 0) {
            infoEstado = `
                <div style="background: #d4edda; padding: 10px; border-radius: 5px; margin: 10px 0;">
                    <strong>✅ Base de datos cargada:</strong> ${stats.nodosEnMemoria} nodos en memoria
                </div>
            `;
        } else {
            infoEstado = `
                <div style="background: #f8d7da; padding: 10px; border-radius: 5px; margin: 10px 0;">
                    <strong>❌ Base de datos no disponible</strong>
                </div>
            `;
        }
        
        let infoCacheHTML = '';
        if (infoCache.existe) {
            const estadoCache = infoCache.valido ? '✅ Válido' : '⚠️ Expirado';
            infoCacheHTML = `
                <p><small>💾 Caché: ${estadoCache} (${infoCache.nodos} nodos, ${infoCache.fecha})</small></p>
            `;
        } else {
            infoCacheHTML = `<p><small>💾 Caché: No disponible</small></p>`;
        }
        
        mensaje.innerHTML = `
            <h3>Bienvenido al Validador de Consistencias</h3>
            <p>Selecciona los filtros en el menú lateral y presiona <strong>"Verificar Consistencias"</strong> para comenzar.</p>
            
            ${infoEstado}
            ${infoCacheHTML}
            
            <div style="margin-top: 15px;">
                <button onclick="recargarBaseDatos()" style="margin: 5px; padding: 8px 15px; background: #007bff; color: white; border: none; border-radius: 3px; cursor: pointer;">
                    🔄 Recargar Base de Datos
                </button>
                <button onclick="limpiarCache()" style="margin: 5px; padding: 8px 15px; background: #6c757d; color: white; border: none; border-radius: 3px; cursor: pointer;">
                    🗑️ Limpiar Caché
                </button>
                <button onclick="verificarEstadoBaseDatos()" style="margin: 5px; padding: 8px 15px; background: #17a2b8; color: white; border: none; border-radius: 3px; cursor: pointer;">
                    🔍 Ver Estado
                </button>
            </div>
            
            <div style="margin-top: 10px; font-size: 0.8em; color: #6c757d;">
                <strong>Nota:</strong> La base de datos se carga automáticamente al iniciar desde un archivo JSON en GitHub. Usa "Recargar" solo si necesitas actualizarla.
            </div>
        `;
        
        contenedorTabla.appendChild(mensaje);
    }
    
    if (grid) {
        grid.innerHTML = '';
    }
}

// =================================================================
// CÓDIGO COMPLETO MODIFICADO
// =================================================================

// Definir la fecha de hoy de forma segura
const hoy = new Date();
const fechaInicioDefault = hoy.toISOString().split('T')[0];

// Crear una nueva instancia de fecha para calcular la fecha final (hoy + 30 días)
const fechaFinObj = new Date(hoy);
fechaFinObj.setDate(hoy.getDate() + 30);
const fechaFinDefault = fechaFinObj.toISOString().split('T')[0];

console.log(`Fecha Inicio (hoy): ${fechaInicioDefault}, Fecha Fin (hoy + 30 días): ${fechaFinDefault}`);

const gruposAfinidad2 = {
    BarridoPreventivo: ['957','958'],
    Capa_FO: ['4035','4036','4085'],
    Edificios: ['402','1003', '4018', '4068'],
    Energia: [ '1004', '4001', '4072','4071','5014'],
    Energia_Preventivo: ['451'],
    FO_Programadas: ['4075', '4076', '4077', '4078', '4079', '4080'],
    GPON: ['1002', '4023', '4025', '4026', '4088', '5023'],
    Infra: ['4039', '4086', '4089', '5002', '5010','5009'],
    LII_LIH: ['4037', '4038'],
    Preventivo_Red: ['450'],
    Red: ['1001', '4009', '4015', '4017', '4019', '4050', '4055', '4069', '5001'],
    Reparaciones_con_Infra: ['1006','5006','5007'],
    VRG: ['4024'],
    CierreAdmin: ['5008']
};

// Mapeo inverso para buscar grupo por XA_Eventticket
const mapeoXA_EventticketAGrupo = {};
Object.entries(gruposAfinidad2).forEach(([grupo, XA_Eventtickets]) => {
    XA_Eventtickets.forEach(XA_Eventticket => {
        mapeoXA_EventticketAGrupo[XA_Eventticket] = grupo;
    });
});

// =================================================================
// FUNCIÓN MODIFICADA PARA CREAR MENÚ CON SELECTOR DE FECHA
// =================================================================
function crearMenuDesplegable() {
    const menuLateral = document.getElementById('sidebar');

    // Crear contenedor para los filtros
    const contenedorFiltros = document.createElement('div');
    contenedorFiltros.className = 'filtros-contenedor';
    contenedorFiltros.style.marginBottom = '20px';

    // Crear selector de fecha inicial
    const labelFechaInicio = document.createElement('label');
    labelFechaInicio.textContent = 'Fecha Inicial de Consulta:';
    labelFechaInicio.style.display = 'block';
    labelFechaInicio.style.marginBottom = '5px';
    labelFechaInicio.style.fontWeight = 'bold';

    const selectorFechaInicio = document.createElement('input');
    selectorFechaInicio.type = 'date';
    selectorFechaInicio.id = 'selectorFechaInicio';
    selectorFechaInicio.value = fechaInicioDefault;
    selectorFechaInicio.style.display = 'block';
    selectorFechaInicio.style.width = '100%';
    selectorFechaInicio.style.marginBottom = '15px';
    selectorFechaInicio.style.padding = '5px';
    selectorFechaInicio.style.border = '1px solid #ccc';
    selectorFechaInicio.style.borderRadius = '3px';

    // Información sobre el rango de fechas (ACTUALIZADO)
    const infoFechas = document.createElement('div');
    infoFechas.id = 'infoRangoFechas';
    infoFechas.style.marginBottom = '15px';
    infoFechas.style.padding = '8px';
    infoFechas.style.backgroundColor = '#e3f2fd';
    infoFechas.style.borderRadius = '3px';
    infoFechas.style.fontSize = '0.9em';
    infoFechas.innerHTML = `Se consultarán tareas desde <strong>${fechaInicioDefault}</strong> hasta <strong>${fechaFinDefault}</strong> (30 días)<br><small>Puedes seleccionar cualquier fecha, tanto pasada como futura</small>`;

    // Crear el menú desplegable de contratistas
    const labelContratistas = document.createElement('label');
    labelContratistas.textContent = 'Seleccionar Contratistas:';
    labelContratistas.style.display = 'block';
    labelContratistas.style.marginBottom = '5px';
    labelContratistas.style.fontWeight = 'bold';

    const selectorContratistas = document.createElement('select');
    selectorContratistas.setAttribute('multiple', 'multiple');
    selectorContratistas.setAttribute('id', 'selectorContratistas');
    selectorContratistas.style.display = 'block';
    selectorContratistas.style.width = '100%';
    selectorContratistas.style.marginBottom = '15px';
    selectorContratistas.style.height = '100px';

    // Agregar opciones al menú desplegable de contratistas
    const opcionesContratistas = ['USAP','INFRA','400'];
    opcionesContratistas.forEach(opcion => {
        const elementoOpcion = document.createElement('option');
        elementoOpcion.value = opcion;
        elementoOpcion.textContent = opcion;
        selectorContratistas.appendChild(elementoOpcion);
    });

    // Crear el menú desplegable de grupos de afinidad
    const labelGrupos = document.createElement('label');
    labelGrupos.textContent = 'Filtrar por Grupo de Afinidad:';
    labelGrupos.style.display = 'block';
    labelGrupos.style.marginBottom = '5px';
    labelGrupos.style.fontWeight = 'bold';

    const selectorGrupos = document.createElement('select');
    selectorGrupos.setAttribute('multiple', 'multiple');
    selectorGrupos.setAttribute('id', 'selectorGrupos');
    selectorGrupos.style.display = 'block';
    selectorGrupos.style.width = '100%';
    selectorGrupos.style.marginBottom = '15px';
    selectorGrupos.style.height = '150px';

    // Agregar opción "Todos los grupos"
    const opcionTodos = document.createElement('option');
    opcionTodos.value = 'TODOS';
    opcionTodos.textContent = 'TODOS LOS GRUPOS';
    selectorGrupos.appendChild(opcionTodos);

    // Agregar opciones al menú desplegable de grupos
    Object.keys(gruposAfinidad2).forEach(grupo => {
        const elementoOpcion = document.createElement('option');
        elementoOpcion.value = grupo;
        elementoOpcion.textContent = grupo;
        selectorGrupos.appendChild(elementoOpcion);
    });

    // Crear el botón para ejecutar la consulta
    const botonNueva = document.createElement('button');
    botonNueva.textContent = 'Verificar Consistencias';
    botonNueva.setAttribute('onclick', 'ejecutarConsulta()');
    botonNueva.setAttribute('name', 'botonNueva');
    botonNueva.style.display = 'block';
    botonNueva.style.width = '100%';
    botonNueva.style.padding = '10px';
    botonNueva.style.backgroundColor = '#007bff';
    botonNueva.style.color = 'white';
    botonNueva.style.border = 'none';
    botonNueva.style.borderRadius = '5px';
    botonNueva.style.cursor = 'pointer';
    botonNueva.style.marginTop = '10px';

    // Agregar elementos al contenedor de filtros
    contenedorFiltros.appendChild(labelFechaInicio);
    contenedorFiltros.appendChild(selectorFechaInicio);
    contenedorFiltros.appendChild(infoFechas);
    contenedorFiltros.appendChild(labelContratistas);
    contenedorFiltros.appendChild(selectorContratistas);
    contenedorFiltros.appendChild(labelGrupos);
    contenedorFiltros.appendChild(selectorGrupos);

    // Agregar elementos al sidebar
    menuLateral.appendChild(contenedorFiltros);
    menuLateral.appendChild(botonNueva);

    // Actualizar información del rango cuando cambie la fecha
   selectorFechaInicio.addEventListener('change', function() {
        const fechaInicioSeleccionada = this.value;
        const fechaInicio = new Date(fechaInicioSeleccionada);
        const fechaFin = new Date(fechaInicio);
        fechaFin.setDate(fechaInicio.getDate() + 30);
        
        const fechaFinFormato = fechaFin.toISOString().split('T')[0];
        
        infoFechas.innerHTML = `Se consultarán tareas desde <strong>${fechaInicioSeleccionada}</strong> hasta <strong>${fechaFinFormato}</strong> (30 días)<br><small>Puedes seleccionar cualquier fecha, tanto pasada como futura</small>`;
    }); 
}

// Función para determinar el grupo de afinidad basado en el XA_Eventticket o XA_WorkSubType
function determinarGrupoAfinidad(item) {
    if (item.XA_Eventticket && mapeoXA_EventticketAGrupo[item.XA_Eventticket]) {
        return mapeoXA_EventticketAGrupo[item.XA_Eventticket];
    }
    if (item.XA_WorkSubType && mapeoXA_EventticketAGrupo[item.XA_WorkSubType]) {
        return mapeoXA_EventticketAGrupo[item.XA_WorkSubType];
    }
    if (item.XA_Eventticket) {
        for (const [grupo, XA_Eventtickets] of Object.entries(gruposAfinidad2)) {
            if (XA_Eventtickets.includes(item.XA_Eventticket)) {
                return grupo;
            }
        }
    }
    return 'Sin Grupo';
}

// =================================================================
// FUNCIÓN MODIFICADA PARA EJECUTAR CONSULTA CON FECHA PERSONALIZADA
// =================================================================
function ejecutarConsulta() {
    const selectorContratistas = document.getElementById('selectorContratistas');
    const selectorGrupos = document.getElementById('selectorGrupos');
    const selectorFechaInicio = document.getElementById('selectorFechaInicio');
    
    const contratistasSeleccionados = Array.from(selectorContratistas.selectedOptions).map(opcion => opcion.value);
    const gruposSeleccionados = Array.from(selectorGrupos.selectedOptions).map(opcion => opcion.value);
    const fechaInicioSeleccionada = selectorFechaInicio.value;

    if (contratistasSeleccionados.length === 0) {
        alert('Por favor, selecciona al menos un contratista.');
        return;
    }

    if (!fechaInicioSeleccionada) {
        alert('Por favor, selecciona una fecha inicial.');
        return;
    }

    console.log('Fecha inicial seleccionada:', fechaInicioSeleccionada);
    console.log('Contratistas seleccionados:', contratistasSeleccionados);
    console.log('Grupos de afinidad seleccionados:', gruposSeleccionados);

    // Consultar todas las tareas de los contratistas seleccionados
    consultarTareas(contratistasSeleccionados.join(','), gruposSeleccionados, fechaInicioSeleccionada);
}

// =================================================================
// FUNCIÓN MODIFICADA PARA USAR FECHA PERSONALIZADA
// =================================================================
async function consultarTareas(contratistas, gruposFiltro = [], fechaInicioPersonalizada = null) {
    // ----> 1. MOSTRAMOS EL SPINNER
    showSpinner();

    try {
        let todasLasTareas = [];
        let offset = 0;
        const limit = 900;
        let hasMore = true;

        console.log(`Iniciando consulta paginada para contratistas: ${contratistas}`);
        console.log(`Filtro por grupos: ${gruposFiltro.join(', ')}`);
        console.log(`Fecha inicial personalizada: ${fechaInicioPersonalizada}`);

        // USAR FECHA PERSONALIZADA O FECHA POR DEFECTO
        const fechaHoy = new Date();
        let fechaInicioFormato, fechaFinFormato;

        if (fechaInicioPersonalizada) {
            fechaInicioFormato = fechaInicioPersonalizada;
            const fechaFinObj = new Date(fechaInicioPersonalizada);
            fechaFinObj.setDate(fechaFinObj.getDate() + 30);
            fechaFinFormato = fechaFinObj.toISOString().split('T')[0];
        } else {
            fechaInicioFormato = fechaHoy.toISOString().split('T')[0];
            const fechaFinObj = new Date(fechaHoy);
            fechaFinObj.setDate(fechaHoy.getDate() + 30);
            fechaFinFormato = fechaFinObj.toISOString().split('T')[0];
        }

        console.log(`Consultando tareas desde: ${fechaInicioFormato} hasta: ${fechaFinFormato}`);

        while (hasMore) {
            const parametrosConsulta = new URLSearchParams({
                dateFrom: fechaInicioFormato,
                dateTo: fechaFinFormato,
                resources: contratistas,
                fields: 'XA_Eventticket,XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord',
                limit: limit.toString(),
                offset: offset.toString()
            });

            const urlConsulta = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${parametrosConsulta.toString()}`;

            console.log(`Consultando offset: ${offset}, limit: ${limit}`);

            const respuesta = await fetch(urlConsulta, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
                }
            });

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status} - ${respuesta.statusText}`);
            }

            const datos = await respuesta.json();
            
            if (datos.items && datos.items.length > 0) {
                todasLasTareas = todasLasTareas.concat(datos.items);
                console.log(`Consulta exitosa. Items obtenidos: ${datos.items.length}. Total acumulado: ${todasLasTareas.length}`);
                
                if (datos.items.length < limit) {
                    hasMore = false;
                    console.log('No hay más páginas por consultar');
                } else {
                    offset += limit;
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            } else {
                hasMore = false;
                console.log('No se encontraron más items');
            }
        }

        console.log(`CONSULTA COMPLETADA. Total de tareas obtenidas: ${todasLasTareas.length}`);
        
        // Aplicar filtro por grupos de afinidad después de obtener todos los datos
        filtrarYVerificarConsistencias({ items: todasLasTareas }, gruposFiltro, fechaInicioFormato, fechaFinFormato);
        
        return todasLasTareas;

    } catch (error) {
        console.error('Error en la consulta paginada:', error);
        alert('Error en la consulta: ' + error.message);
        throw error;
    } finally {
        // ----> 2. OCULTAMOS EL SPINNER, TANTO SI HUBO ÉXITO COMO SI HUBO ERROR
        hideSpinner();
    }
}

// =================================================================
// FUNCIÓN MODIFICADA - EXTRACCIÓN INDEPENDIENTE DE ID Y VERIFICACIÓN POR NODO
// =================================================================
function extraerYVerificarDatos(xaNode, xaNotes) {
    const resultado = {
        hayInconsistencia: false,
        mensaje: '',
        idDesdeNotas: null,           // ID extraído de las notas
        idDesdeNodo: null,            // ID obtenido buscando por nodo en BD
        domicilioDesdeNodo: null,     // Domicilio obtenido por nodo
        nodoReferencia: xaNode,
        tipoCoincidencia: 'NINGUNA',
        fuenteDatos: 'NO_ENCONTRADO', // Manteneremos esta columna para el ID de las notas
        verificacionNodo: 'NO_VERIFICADO' // Nueva columna para la verificación por nodo
    };

    // ==================================================
    // 1. EXTRACCIÓN DEL ID DESDE LAS NOTAS (ORIGINAL)
    // ==================================================
    if (xaNotes) {
        const regexIdFuente = /Id fuente:\s*(\d{1,4})/gi;
        const coincidenciasId = regexIdFuente.exec(xaNotes);
        
        if (coincidenciasId && coincidenciasId[1]) {
            resultado.idDesdeNotas = coincidenciasId[1];
            resultado.fuenteDatos = coincidenciasId[1];
            resultado.mensaje += `ID en notas: ${coincidenciasId[1]}. `;
        } else {
            resultado.mensaje += 'No se encontró ID en notas. ';
        }
    } else {
        resultado.mensaje += 'Notas vacías. ';
    }

    // ==================================================
    // 2. VERIFICACIÓN POR NODO EN BASE DE DATOS (INDEPENDIENTE)
    // ==================================================
    if (xaNode && xaNode.trim() !== '') {
        const nodoNormalizado = xaNode.toUpperCase().trim();
        const infoNodo = buscarInfoNodo(nodoNormalizado);
        
        if (infoNodo) {
            resultado.idDesdeNodo = infoNodo.idFuente;
            resultado.domicilioDesdeNodo = infoNodo.domicilio;
            resultado.verificacionNodo = infoNodo.idFuente;
            resultado.mensaje += `Verificación por nodo: ID ${infoNodo.idFuente} encontrado. `;
            
            // ==================================================
            // 3. COMPARACIÓN ENTRE AMBOS ID (SOLO SI EXISTEN AMBOS)
            // ==================================================
            if (resultado.idDesdeNotas && resultado.idDesdeNodo) {
                if (resultado.idDesdeNotas === resultado.idDesdeNodo) {
                    resultado.tipoCoincidencia = 'COINCIDEN';
                    resultado.mensaje += '✅ IDs COINCIDEN. ';
                } else {
                    resultado.hayInconsistencia = true;
                    resultado.tipoCoincidencia = 'NO_COINCIDEN';
                    resultado.mensaje += `❌ ERROR: IDs NO COINCIDEN (Notas: ${resultado.idDesdeNotas} vs Nodo: ${resultado.idDesdeNodo}). `;
                }
            } else if (resultado.idDesdeNotas) {
                resultado.tipoCoincidencia = 'SOLO_NOTAS';
                resultado.mensaje += 'Solo ID en notas. ';
            } else if (resultado.idDesdeNodo) {
                resultado.tipoCoincidencia = 'SOLO_NODO';
                resultado.mensaje += 'Solo ID por nodo. ';
            }
        } else {
            resultado.verificacionNodo = 'NODO_NO_EN_BD';
            resultado.mensaje += `Nodo "${nodoNormalizado}" no encontrado en BD. `;
            
            if (resultado.idDesdeNotas) {
                resultado.tipoCoincidencia = 'NOTAS_SIN_VERIFICAR';
                resultado.mensaje += 'ID en notas sin verificar. ';
            }
        }
    } else {
        resultado.verificacionNodo = 'NODO_VACIO';
        resultado.mensaje += 'XA_Node vacío. ';
        resultado.hayInconsistencia = true;
    }

    return resultado;
}

// Función para verificar inconsistencias en los campos (MODIFICADA)
function verificarInconsistencias(item) {
    const inconsistencias = [];

    // 1. Verificar notas de actividad vacías o inconsistentes
    if (!item.XA_Activity_Notes || item.XA_Activity_Notes.trim() === '') {
        inconsistencias.push({
            tipo: 'Notas Vacías',
            mensaje: 'XA_Activity_Notes está vacío',
            severidad: 'baja'
        });
    } else if (item.XA_Activity_Notes.length < 10) {
        inconsistencias.push({
            tipo: 'Notas Cortas',
            mensaje: 'XA_Activity_Notes muy corto',
            severidad: 'baja'
        });
    }

    // 2. Verificar formato de fecha
    if (item.date) {
        const fecha = new Date(item.date);
        if (isNaN(fecha.getTime())) {
            inconsistencias.push({
                tipo: 'Fecha Inválida',
                mensaje: 'Formato de fecha inválido',
                severidad: 'alta'
            });
        }
    }

    // 3. Verificar número de cita
    if (!item.apptNumber || item.apptNumber.length < 6) {
        inconsistencias.push({
            tipo: 'Cita Inválida',
            mensaje: 'Número de cita inválido o faltante',
            severidad: 'alta'
        });
    }

    // 4. Verificar consistencia de estado con fecha (MODIFICADA para funcionar con futuro)
    if (item.status === 'pending' && item.date) {
        const fechaTarea = new Date(item.date);
        const hoy = new Date();
        const diferenciaDias = Math.floor((fechaTarea - hoy) / (1000 * 60 * 60 * 24));
        
        // Si la tarea pending está programada para más de 30 días en el futuro (valor absoluto)
        if (Math.abs(diferenciaDias) > 30) {
            inconsistencias.push({
                tipo: 'Pending Lejano',
                mensaje: `Tarea pending programada para ${diferenciaDias} días ${diferenciaDias > 0 ? 'en el futuro' : 'en el pasado'}`,
                severidad: 'media'
            });
        }
    }

    // 5. Verificación de ID vs Nodo (NUEVA LÓGICA)
    if (item.XA_Activity_Notes || item.XA_Node) {
        const datos = extraerYVerificarDatos(item.XA_Node, item.XA_Activity_Notes);
        
        // SOLO marca inconsistencia si los IDs NO coinciden
        if (datos.tipoCoincidencia === 'NO_COINCIDEN') {
            inconsistencias.push({
                tipo: 'ID-Nodo Mismatch',
                mensaje: datos.mensaje,
                severidad: 'alta'
            });
        }
        
        // También marca inconsistencia si el nodo no está en BD (para verificación)
        if (datos.verificacionNodo === 'NODO_NO_EN_BD' && item.XA_Node) {
            inconsistencias.push({
                tipo: 'Nodo no en BD',
                mensaje: `Nodo "${item.XA_Node}" no encontrado en base de datos`,
                severidad: 'media'
            });
        }
    }

    return inconsistencias;
}

// Función auxiliar para crear celdas de tabla con tooltip
function crearCeldaTablaConTooltip(texto, tooltip = '') {
    const celda = document.createElement('td');
    celda.textContent = texto;
    if (tooltip) {
        celda.title = tooltip;
        celda.style.cursor = 'help';
        celda.style.borderBottom = '1px dotted #ccc';
    }
    return celda;
}

// =================================================================
// FUNCIÓN PARA GENERAR RESUMEN POR FECHAS CORREGIDAS
// =================================================================
function generarResumenPorFechas(tareas) {
    const resumenFechas = {};
    
    tareas.forEach(item => {
        if (item.date) {
            // Extraer solo la parte de la fecha (YYYY-MM-DD) sin la hora
            let fecha = item.date.split('T')[0];
            
            // Si la fecha incluye hora, procesarla correctamente
            if (item.date.includes('T')) {
                const [fechaPart, horaPart] = item.date.split('T');
                fecha = fechaPart; // Usar solo la parte de la fecha
            }
            
            if (!resumenFechas[fecha]) {
                resumenFechas[fecha] = {
                    total: 0,
                    conInconsistencias: 0,
                    sinInconsistencias: 0,
                    porEstado: {}
                };
            }
            
            resumenFechas[fecha].total++;
            
            const inconsistencias = verificarInconsistencias(item);
            if (inconsistencias.length > 0) {
                resumenFechas[fecha].conInconsistencias++;
            } else {
                resumenFechas[fecha].sinInconsistencias++;
            }
            
            // Contar por estado
            const estado = item.status || 'Desconocido';
            if (!resumenFechas[fecha].porEstado[estado]) {
                resumenFechas[fecha].porEstado[estado] = 0;
            }
            resumenFechas[fecha].porEstado[estado]++;
        }
    });
    
    // Ordenar las fechas cronológicamente
    const fechasOrdenadas = Object.keys(resumenFechas).sort();
    const resumenOrdenado = {};
    fechasOrdenadas.forEach(fecha => {
        resumenOrdenado[fecha] = resumenFechas[fecha];
    });
    
    return resumenOrdenado;
}

// =================================================================
// FUNCIÓN PRINCIPAL MODIFICADA - AHORA MUESTRA DOS COLUMNAS SEPARADAS
// =================================================================
function filtrarYVerificarConsistencias(actividades, gruposFiltro = [], fechaInicio = null, fechaFin = null) {
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    const grid = document.getElementsByName('grid-tablas')[0];
    
    contenedorTabla.innerHTML = '';
    grid.innerHTML = '';

    // Mostrar información del total de tareas obtenidas
    const infoTotal = document.createElement('div');
    infoTotal.className = 'info-total';
    
    if (fechaInicio && fechaFin) {
        infoTotal.innerHTML = `<p><strong>Total de tareas obtenidas (desde ${fechaInicio} hasta ${fechaFin}):</strong> ${actividades.items.length}</p>`;
    } else {
        infoTotal.innerHTML = `<p><strong>Total de tareas obtenidas:</strong> ${actividades.items.length}</p>`;
    }
    
    contenedorTabla.appendChild(infoTotal);

    // Primero: Filtrar por estados requeridos (agregado 'agended' si existe ese estado)
    let tareasFiltradas = actividades.items.filter(item => 
        ['completed'].includes(item.status)
    );

    console.log(`Tareas después del filtro por estado: ${tareasFiltradas.length}`);

    // Segundo: Aplicar filtro por grupos de afinidad si se seleccionaron
    if (gruposFiltro.length > 0 && !gruposFiltro.includes('TODOS')) {
        tareasFiltradas = tareasFiltradas.filter(item => {
            const grupoItem = determinarGrupoAfinidad(item);
            return gruposFiltro.includes(grupoItem);
        });
        console.log(`Tareas después del filtro por grupos: ${tareasFiltradas.length}`);
    }

    if (tareasFiltradas.length === 0) {
        contenedorTabla.innerHTML += '<p>No se encontraron tareas que coincidan con los criterios de filtro.</p>';
        return;
    }

    // Crear tabla de resultados
    const tablaResultados = document.createElement('table');
    tablaResultados.className = 'tabla-consistencias';
    tablaResultados.style.width = '100%';
    tablaResultados.style.borderCollapse = 'collapse';
    
    const filaEncabezado = document.createElement('tr');
    filaEncabezado.style.backgroundColor = '#f8f9fa';
    
    // COLUMNAS ACTUALIZADAS CON DOS COLUMNAS SEPARADAS
    [
        'Grupo Afinidad', 'XA_Eventticket', 'WorkSubType', 'Contratista', 'Estado', 
        'Número Cita', 'XA_Node', 
        'ID desde Notas',       // Columna para ID extraído de notas
        'Verificación por Nodo', // Columna para ID obtenido por nodo en BD
        'Domicilio', 
        'Inicio',
        'Cierre',
        'Coincidencia', 
        'XA_Activity_Notes', 'Fecha', 'Inconsistencias', 'Tipo Inconsistencia'
    ].forEach(texto => {
        const th = document.createElement('th');
        th.textContent = texto;
        th.style.padding = '10px';
        th.style.border = '1px solid #ddd';
        th.style.textAlign = 'left';
        filaEncabezado.appendChild(th);
    });
    
    tablaResultados.appendChild(filaEncabezado);

    // Analizar cada tarea - AHORA MOSTRAMOS TODAS, NO SOLO LAS INCONSISTENTES
    let tareasConInconsistencias = 0;
    let tareasConIdDesdeNotas = 0;
    let tareasConIdDesdeNodo = 0;
    let tareasConCoincidencia = 0;
    
    tareasFiltradas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const datos = extraerYVerificarDatos(item.XA_Node || '', item.XA_Activity_Notes || '');
        const grupoAfinidad = determinarGrupoAfinidad(item);
        
        if (datos.idDesdeNotas) {
            tareasConIdDesdeNotas++;
        }
        if (datos.idDesdeNodo) {
            tareasConIdDesdeNodo++;
        }
        if (datos.tipoCoincidencia === 'COINCIDEN') {
            tareasConCoincidencia++;
        }
        
        if (inconsistencias.length > 0) {
            tareasConInconsistencias++;
        }
        
        // CREAMOS UNA FILA PARA CADA TAREA, SIN FILTRAR POR INCONSISTENCIAS
        const fila = document.createElement('tr');
        
        // Aplicar estilo según la severidad de las inconsistencias (solo si hay inconsistencias)
        if (inconsistencias.length > 0) {
            if (inconsistencias.some(inc => inc.severidad === 'alta')) {
                fila.style.backgroundColor = '#ffcccc'; // Rojo claro para alta severidad
            } else if (inconsistencias.some(inc => inc.severidad === 'media')) {
                fila.style.backgroundColor = '#fff3cd'; // Amarillo claro para media severidad
            } else if (inconsistencias.some(inc => inc.severidad === 'baja')) {
                fila.style.backgroundColor = '#d1ecf1'; // Azul claro para baja severidad
            }
        } else {
            // Tareas sin inconsistencias - verde claro
            fila.style.backgroundColor = '#d4edda';
        }

        // Agregar celdas con los datos
        fila.appendChild(crearCeldaTabla(grupoAfinidad));
        fila.appendChild(crearCeldaTabla(item.XA_Eventticket || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_WorkSubType || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_contract_activity || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.status || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.apptNumber || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_Node || 'N/A'));
        
        // NUEVAS CELDAS SEPARADAS:
        fila.appendChild(crearCeldaTabla(datos.idDesdeNotas || 'No encontrado'));
        fila.appendChild(crearCeldaTabla(datos.verificacionNodo));
        fila.appendChild(crearCeldaTabla(datos.domicilioDesdeNodo || 'N/A'));
    // Inicio y Cierre (intentar extraer múltiples posibles campos)
    const inicioValor = obtenerFechaHoraInicio(item);
    const cierreValor = obtenerFechaHoraCierre(item);
    fila.appendChild(crearCeldaTabla(inicioValor || 'N/A'));
    fila.appendChild(crearCeldaTabla(cierreValor || 'N/A'));
        
        // Celda de Coincidencia con color según tipo
        const celdaCoincidencia = document.createElement('td');
        let textoCoincidencia = '';
        let colorCoincidencia = 'black';
        
        if (datos.tipoCoincidencia === 'COINCIDEN') {
            textoCoincidencia = '✅ COINCIDEN';
            colorCoincidencia = 'green';
        } else if (datos.tipoCoincidencia === 'NO_COINCIDEN') {
            textoCoincidencia = '❌ NO COINCIDEN';
            colorCoincidencia = 'red';
        } else if (datos.tipoCoincidencia === 'SOLO_NOTAS') {
            textoCoincidencia = '📝 SOLO NOTAS';
            colorCoincidencia = 'blue';
        } else if (datos.tipoCoincidencia === 'SOLO_NODO') {
            textoCoincidencia = '🔍 SOLO NODO';
            colorCoincidencia = 'orange';
        } else if (datos.tipoCoincidencia === 'NOTAS_SIN_VERIFICAR') {
            textoCoincidencia = '⚠️ SIN VERIFICAR';
            colorCoincidencia = 'gray';
        } else {
            textoCoincidencia = datos.tipoCoincidencia;
            colorCoincidencia = 'black';
        }
        
        celdaCoincidencia.textContent = textoCoincidencia;
        celdaCoincidencia.style.color = colorCoincidencia;
        celdaCoincidencia.style.fontWeight = 'bold';
        celdaCoincidencia.title = datos.mensaje;
        fila.appendChild(celdaCoincidencia);
        
        fila.appendChild(crearCeldaTablaConTooltip(
            (item.XA_Activity_Notes || 'N/A').substring(0, 50) + '...',
            item.XA_Activity_Notes || 'N/A'
        ));
        
        // Celda de fecha corregida
        const celdaFecha = document.createElement('td');
        if (item.date) {
            const fechaCorregida = formatearFechaCorregida(item.date);
            celdaFecha.textContent = fechaCorregida;
            celdaFecha.title = `Fecha original: ${item.date}`;
        } else {
            celdaFecha.textContent = 'N/A';
        }
        fila.appendChild(celdaFecha);
        
        // Celda de inconsistencias
        const celdaInconsistencias = document.createElement('td');
        if (inconsistencias.length > 0) {
            celdaInconsistencias.innerHTML = inconsistencias.map(inc => 
                `<span style="color: ${inc.severidad === 'alta' ? 'red' : inc.severidad === 'media' ? 'orange' : 'blue'}">• ${inc.mensaje}</span>`
            ).join('<br>');
        } else {
            celdaInconsistencias.textContent = 'Sin inconsistencias';
            celdaInconsistencias.style.color = 'green';
            celdaInconsistencias.style.fontWeight = 'bold';
        }
        fila.appendChild(celdaInconsistencias);
        
        // Celda de tipo de inconsistencia
        const celdaTipo = document.createElement('td');
        celdaTipo.textContent = inconsistencias.length > 0 ? inconsistencias.map(inc => inc.tipo).join(', ') : 'OK';
        fila.appendChild(celdaTipo);
        
        tablaResultados.appendChild(fila);
    });

    // Resumen de inconsistencias
    const resumen = generarResumenInconsistencias(tareasFiltradas);
    const resumenFechas = generarResumenPorFechas(tareasFiltradas);
    
    mostrarResumen(resumen, resumenFechas, contenedorTabla, gruposFiltro, fechaInicio, fechaFin);

    // Información adicional
    const infoFiltro = document.createElement('div');
    infoFiltro.className = 'info-filtro';
    infoFiltro.style.margin = '20px 0';
    infoFiltro.style.padding = '15px';
    infoFiltro.style.backgroundColor = '#f8f9fa';
    infoFiltro.style.borderRadius = '5px';
    
    let infoFiltroHTML = `
        <h4>Resumen del Filtro Aplicado:</h4>
        <p><strong>Tareas obtenidas:</strong> ${actividades.items.length}</p>
        <p><strong>Tareas después de filtro por estado (assigned, pending, enroute, started, agended):</strong> ${actividades.items.filter(item => 
            ['pending', 'enroute', 'started', 'assigned', 'agended'].includes(item.status)).length}</p>
        <p><strong>Tareas analizadas (después de todos los filtros):</strong> ${tareasFiltradas.length}</p>
        <p><strong>Tareas con inconsistencias:</strong> ${tareasConInconsistencias}</p>
        <p><strong>Tareas sin inconsistencias:</strong> ${tareasFiltradas.length - tareasConInconsistencias}</p>
        <p><strong>Tareas con ID desde notas:</strong> ${tareasConIdDesdeNotas}</p>
        <p><strong>Tareas con ID desde nodo:</strong> ${tareasConIdDesdeNodo}</p>
        <p><strong>Tareas con IDs coincidentes:</strong> ${tareasConCoincidencia}</p>
        <p><strong>Grupos de afinidad filtrados:</strong> ${gruposFiltro.length > 0 ? gruposFiltro.join(', ') : 'TODOS'}</p>
    `;
    
    if (fechaInicio && fechaFin) {
        infoFiltroHTML += `<p><strong>Rango de fechas consultado:</strong> Desde ${fechaInicio} hasta ${fechaFin}</p>`;
    }
    
    infoFiltro.innerHTML = infoFiltroHTML;
    contenedorTabla.appendChild(infoFiltro);

    contenedorTabla.appendChild(tablaResultados);

    // Botones de exportación
    crearBotonesExportacion(tareasFiltradas, contenedorTabla);
}

// Función para generar resumen de inconsistencias
function generarResumenInconsistencias(tareas) {
    const resumen = {
        totalTareas: tareas.length,
        tareasConInconsistencias: 0,
        tareasSinInconsistencias: 0,
        tareasConIdDesdeNotas: 0,
        tareasConIdDesdeNodo: 0,
        tareasConCoincidencia: 0,
        porTipo: {},
        porSeveridad: { alta: 0, media: 0, baja: 0 },
        porContratista: {},
        porGrupoAfinidad: {},
        porEstado: {},
        porCoincidencia: {}
    };

    tareas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const grupoAfinidad = determinarGrupoAfinidad(item);
        const estado = item.status || 'Desconocido';
        const datos = extraerYVerificarDatos(item.XA_Node || '', item.XA_Activity_Notes || '');
        
        if (datos.idDesdeNotas) {
            resumen.tareasConIdDesdeNotas++;
        }
        if (datos.idDesdeNodo) {
            resumen.tareasConIdDesdeNodo++;
        }
        if (datos.tipoCoincidencia === 'COINCIDEN') {
            resumen.tareasConCoincidencia++;
        }
        
        // Contar por tipo de coincidencia
        resumen.porCoincidencia[datos.tipoCoincidencia] = (resumen.porCoincidencia[datos.tipoCoincidencia] || 0) + 1;
        
        if (inconsistencias.length > 0) {
            resumen.tareasConInconsistencias++;
            
            inconsistencias.forEach(inc => {
                resumen.porTipo[inc.tipo] = (resumen.porTipo[inc.tipo] || 0) + 1;
                resumen.porSeveridad[inc.severidad]++;
            });
        } else {
            resumen.tareasSinInconsistencias++;
        }
        
        const contratista = item.XA_contract_activity || 'Desconocido';
        resumen.porContratista[contratista] = (resumen.porContratista[contratista] || 0) + 1;
        resumen.porGrupoAfinidad[grupoAfinidad] = (resumen.porGrupoAfinidad[grupoAfinidad] || 0) + 1;
        resumen.porEstado[estado] = (resumen.porEstado[estado] || 0) + 1;
    });

    return resumen;
}

// =================================================================
// FUNCIÓN PARA FORMATEAR FECHAS CORREGIDAS SIN DESFASE
// =================================================================
function formatearFechaCorregida(fechaISO) {
    if (!fechaISO) return 'Fecha no disponible';
    
    try {
        // Extraer solo la parte de la fecha (YYYY-MM-DD) sin la hora
        const [año, mes, dia] = fechaISO.split('T')[0].split('-');
        
        // Crear fecha sin componente horario
        const fecha = new Date(
            parseInt(año),
            parseInt(mes) - 1, // Los meses en JS son 0-11
            parseInt(dia)
        );
        
        // Verificar que la fecha es válida
        if (isNaN(fecha.getTime())) {
            return fechaISO; // Devolver original si no es válida
        }
        
        // Nombres en español
        const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
        const meses = [
            'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
            'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
        ];
        
        const nombreDia = dias[fecha.getDay()];
        const nombreMes = meses[fecha.getMonth()];
        
        return `${nombreDia}, ${parseInt(dia)} de ${nombreMes} de ${año}`;
    } catch (error) {
        console.error('Error formateando fecha:', fechaISO, error);
        return fechaISO;
    }
}

// =================================================================
// FUNCIÓN MODIFICADA PARA MOSTRAR RESUMEN CON NUEVOS DATOS
// =================================================================
function mostrarResumen(resumen, resumenFechas, contenedor, gruposFiltro, fechaInicio = null, fechaFin = null) {
    const cardResumen = document.createElement('div');
    cardResumen.className = 'card';
    cardResumen.style.padding = '20px';
    cardResumen.style.margin = '20px 0';
    cardResumen.style.backgroundColor = 'white';
    cardResumen.style.borderRadius = '8px';
    cardResumen.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
    
    let rangoFechasInfo = '';
    if (fechaInicio && fechaFin) {
        rangoFechasInfo = `<p><strong>Rango consultado:</strong> ${fechaInicio} hasta ${fechaFin}</p>`;
    }
    
    let contenidoFechas = '';
    if (Object.keys(resumenFechas).length > 0) {
        contenidoFechas = `
            <h4>📅 Distribución por Fechas:</h4>
            <div style="max-height: 300px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; border-radius: 5px;">
        `;
        
        Object.entries(resumenFechas).forEach(([fecha, datos]) => {
            const porcentajeInconsistencias = datos.total > 0 ? ((datos.conInconsistencias / datos.total) * 100).toFixed(1) : 0;
            const estados = Object.entries(datos.porEstado).map(([estado, count]) => 
                `${estado}: ${count}`
            ).join(', ');
            
            // Usar la función corregida para formatear la fecha
            const fechaFormateada = formatearFechaCorregida(fecha);
            
            contenidoFechas += `
                <div style="margin-bottom: 10px; padding: 8px; background: #f8f9fa; border-radius: 4px;">
                    <strong>${fechaFormateada}</strong><br>
                    <span style="font-size: 0.9em;">
                        📊 Total: ${datos.total} tareas | 
                        ✅ Consistentes: ${datos.sinInconsistencias} | 
                        ⚠️ Inconsistentes: ${datos.conInconsistencias} (${porcentajeInconsistencias}%)<br>
                        🏷️ Estados: ${estados}
                    </span>
                </div>
            `;
        });
        
        contenidoFechas += `</div>`;
    }
    
    cardResumen.innerHTML = `
        <h3>Resumen de Verificación de Consistencias</h3>
        ${rangoFechasInfo}
        <p><strong>Filtro aplicado:</strong> ${gruposFiltro.length > 0 ? gruposFiltro.join(', ') : 'TODOS LOS GRUPOS'}</p>
        <p><strong>Total de tareas analizadas:</strong> ${resumen.totalTareas}</p>
        <p><strong>Tareas con inconsistencias:</strong> ${resumen.tareasConInconsistencias}</p>
        <p><strong>Tareas sin inconsistencias:</strong> ${resumen.tareasSinInconsistencias}</p>
        <p><strong>Porcentaje de inconsistencias:</strong> ${((resumen.tareasConInconsistencias / resumen.totalTareas) * 100).toFixed(2)}%</p>
        
        <h4>📊 Extracción de IDs:</h4>
        <ul>
            <li>Desde notas: ${resumen.tareasConIdDesdeNotas} tareas (${((resumen.tareasConIdDesdeNotas / resumen.totalTareas) * 100).toFixed(1)}%)</li>
            <li>Desde nodo (BD): ${resumen.tareasConIdDesdeNodo} tareas (${((resumen.tareasConIdDesdeNodo / resumen.totalTareas) * 100).toFixed(1)}%)</li>
            <li>Coinciden: ${resumen.tareasConCoincidencia} tareas (${((resumen.tareasConCoincidencia / resumen.totalTareas) * 100).toFixed(1)}%)</li>
        </ul>
        
        <h4>📈 Distribución por Estados:</h4>
        <ul>
            ${Object.entries(resumen.porEstado).map(([estado, count]) => 
                `<li>${estado}: ${count} tareas (${((count / resumen.totalTareas) * 100).toFixed(1)}%)</li>`
            ).join('')}
        </ul>
        
        ${contenidoFechas}
        
        <h4>⚠️ Inconsistencias por tipo:</h4>
        <ul>
            ${Object.entries(resumen.porTipo).map(([tipo, count]) => 
                `<li>${tipo}: ${count}</li>`
            ).join('')}
        </ul>
        
        <h4>🔄 Coincidencia de IDs:</h4>
        <ul>
            ${Object.entries(resumen.porCoincidencia).map(([tipo, count]) => 
                `<li>${tipo}: ${count} tareas</li>`
            ).join('')}
        </ul>
        
        <h4>🚨 Inconsistencias por severidad:</h4>
        <ul>
            <li>Alta: ${resumen.porSeveridad.alta}</li>
            <li>Media: ${resumen.porSeveridad.media}</li>
            <li>Baja: ${resumen.porSeveridad.baja}</li>
        </ul>
        
        <h4>👥 Distribución por grupo de afinidad:</h4>
        <ul>
            ${Object.entries(resumen.porGrupoAfinidad).map(([grupo, count]) => 
                `<li>${grupo}: ${count} tareas (${((count / resumen.totalTareas) * 100).toFixed(1)}%)</li>`
            ).join('')}
        </ul>
        
        <div style="background: #e3f2fd; padding: 10px; border-radius: 5px; margin-top: 15px;">
            <small>💡 <strong>Nota:</strong> Se verifican IDs desde notas y mediante consulta a la base de datos de nodos de forma independiente.</small>
        </div>
    `;

    contenedor.appendChild(cardResumen);
}

// Función para crear botones de exportación
function crearBotonesExportacion(tareas, contenedor) {
    const contenedorBotones = document.createElement('div');
    contenedorBotones.style.margin = '20px 0';
    contenedorBotones.style.display = 'flex';
    contenedorBotones.style.gap = '10px';

    const botonExportarDetalle = document.createElement('button');
    botonExportarDetalle.textContent = 'Exportar Detalle a CSV';
    botonExportarDetalle.onclick = () => exportarCSV(tareas, 'detalle_consistencias');
    botonExportarDetalle.style.padding = '10px 15px';
    botonExportarDetalle.style.backgroundColor = '#28a745';
    botonExportarDetalle.style.color = 'white';
    botonExportarDetalle.style.border = 'none';
    botonExportarDetalle.style.borderRadius = '5px';
    botonExportarDetalle.style.cursor = 'pointer';

    const botonExportarResumen = document.createElement('button');
    botonExportarResumen.textContent = 'Exportar Resumen a CSV';
    botonExportarResumen.onclick = () => exportarResumenCSV(tareas);
    botonExportarResumen.style.padding = '10px 15px';
    botonExportarResumen.style.backgroundColor = '#17a2b8';
    botonExportarResumen.style.color = 'white';
    botonExportarResumen.style.border = 'none';
    botonExportarResumen.style.borderRadius = '5px';
    botonExportarResumen.style.cursor = 'pointer';

    contenedorBotones.appendChild(botonExportarDetalle);
    contenedorBotones.appendChild(botonExportarResumen);
    contenedor.appendChild(contenedorBotones);
}

// Función para exportar a CSV (MODIFICADA CON NUEVOS CAMPOS)
function exportarCSV(tareas, nombreArchivo) {
    const headers = [
        'Grupo_Afinidad', 'XA_Eventticket', 'WorkSubType', 'Contratista', 'Estado', 
        'Número_Cita', 'XA_Node', 'ID_desde_Notas', 'Verificacion_por_Nodo', 'Domicilio',
        'Inicio', 'Cierre',
        'Coincidencia', 'XA_Activity_Notes', 'Fecha', 'Inconsistencias'
    ];

    let csvContent = headers.join(',') + '\n';

    tareas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const datos = extraerYVerificarDatos(item.XA_Node || '', item.XA_Activity_Notes || '');
        const grupoAfinidad = determinarGrupoAfinidad(item);
        
        const row = [
            grupoAfinidad,
            item.XA_Eventticket || '',
            item.XA_WorkSubType || '',
            item.XA_contract_activity || '',
            item.status || '',
            item.apptNumber || '',
            item.XA_Node || '',
            datos.idDesdeNotas || '',
            datos.verificacionNodo,
            `"${(datos.domicilioDesdeNodo || '').replace(/"/g, '""')}"`,
            obtenerFechaHoraInicio(item) || '',
            obtenerFechaHoraCierre(item) || '',
            datos.tipoCoincidencia,
            `"${(item.XA_Activity_Notes || '').replace(/"/g, '""')}"`,
            item.date ? item.date.split('T')[0] : '',
            `"${inconsistencias.map(inc => inc.mensaje).join('; ')}"`
        ];
        csvContent += row.join(',') + '\n';
    });

    descargarArchivo(csvContent, `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`);
}

// Función para exportar resumen a CSV (MODIFICADA)
function exportarResumenCSV(tareas) {
    const resumen = generarResumenInconsistencias(tareas);
    const resumenFechas = generarResumenPorFechas(tareas);
    
    let csvContent = 'Tipo,Count\n';
    csvContent += 'Total Tareas,' + resumen.totalTareas + '\n';
    csvContent += 'Tareas con Inconsistencias,' + resumen.tareasConInconsistencias + '\n';
    csvContent += 'Tareas sin Inconsistencias,' + resumen.tareasSinInconsistencias + '\n';
    csvContent += 'Tareas con ID desde notas,' + resumen.tareasConIdDesdeNotas + '\n';
    csvContent += 'Tareas con ID desde nodo,' + resumen.tareasConIdDesdeNodo + '\n';
    csvContent += 'Tareas con IDs coincidentes,' + resumen.tareasConCoincidencia + '\n';
    
    csvContent += '\nPor Coincidencia:\n';
    Object.entries(resumen.porCoincidencia).forEach(([tipo, count]) => {
        csvContent += `${tipo},${count}\n`;
    });
    
    csvContent += '\nPor Estado:\n';
    Object.entries(resumen.porEstado).forEach(([estado, count]) => {
        csvContent += `${estado},${count}\n`;
    });
    
    csvContent += '\nPor Fecha:\n';
    csvContent += 'Fecha,Total,Con Inconsistencias,Sin Inconsistencias\n';
    Object.entries(resumenFechas).forEach(([fecha, datos]) => {
        csvContent += `${fecha},${datos.total},${datos.conInconsistencias},${datos.sinInconsistencias}\n`;
    });
    
    csvContent += '\nPor Tipo de Inconsistencia:\n';
    Object.entries(resumen.porTipo).forEach(([tipo, count]) => {
        csvContent += `${tipo},${count}\n`;
    });

    csvContent += '\nPor Grupo Afinidad:\n';
    Object.entries(resumen.porGrupoAfinidad).forEach(([grupo, count]) => {
        csvContent += `${grupo},${count}\n`;
    });

    descargarArchivo(csvContent, `resumen_consistencias_${new Date().toISOString().split('T')[0]}.csv`);
}

// Función auxiliar para descargar archivos
function descargarArchivo(contenido, nombreArchivo) {
    const blob = new Blob([contenido], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = nombreArchivo;
    link.click();
    window.URL.revokeObjectURL(url);
}

// Función auxiliar para crear celdas de tabla
function crearCeldaTabla(texto) {
    const celda = document.createElement('td');
    celda.textContent = texto;
    celda.style.padding = '8px';
    celda.style.border = '1px solid #ddd';
    return celda;
}

// =================================================================
// INICIALIZACIÓN AL CARGAR LA PÁGINA (MODIFICADA)
// =================================================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== INICIANDO APLICACIÓN ===');
    
    mostrarMensajeInicial();
    crearMenuDesplegable();
    
    // Cargar base de datos al iniciar con mejor manejo de errores
    cargarBaseDatosNodos().then(resultado => {
        if (resultado.exito) {
            console.log('✅ Inicialización completada exitosamente');
            console.log(`   - Fuente: ${resultado.fuente}`);
            console.log(`   - Nodos cargados: ${resultado.nodos}`);
            
            if (resultado.advertencia) {
                console.warn('   - Advertencia:', resultado.advertencia);
            }
            
            // Actualizar la interfaz
            mostrarMensajeInicial();
            
        } else {
            console.error('❌ Error en inicialización:', resultado.error);
            alert(`Error al cargar la base de datos: ${resultado.error}\n\nLa aplicación puede no funcionar correctamente.`);
        }
    }).catch(error => {
        console.error('❌ Error inesperado en inicialización:', error);
        alert(`Error inesperado: ${error.message}`);
    });
});

// Función de utilidad para debug
function debugBaseDatos() {
    console.log('=== DEBUG BASE DE DATOS ===');
    console.log('Nodos en memoria:', baseDatosNodos.size);
    
    if (baseDatosNodos.size > 0) {
        console.log('Primeros 3 nodos:', Array.from(baseDatosNodos.entries()).slice(0, 3));
    }
    
    const infoCache = obtenerInfoCache();
    console.log('Información del caché:', infoCache);
    
    // Verificar localStorage
    console.log('LocalStorage disponible:', typeof Storage !== 'undefined');
    
    return {
        memoria: baseDatosNodos.size,
        cache: infoCache
    };
}

// =================================================================
// FUNCIÓN DE DIAGNÓSTICO PARA ANALIZAR LA CARGA
// =================================================================
function analizarCargaJSON(jsonData) {
    console.log('=== ANÁLISIS DETALLADO DE CARGA ===');
    
    const clavesUnicas = new Set();
    const clavesProcesadas = [];
    const duplicados = [];
    const invalidos = [];
    const valoresUnicos = new Map();
    
    jsonData.forEach((item, index) => {
        const claveOriginal = item['Nodo Ubic.'];
        const claveNormalizada = claveOriginal ? claveOriginal.toUpperCase().trim() : null;
        const idFuente = item['Id fuente'];
        const domicilio = item['Nodo Direccion'];
        
        const itemProcesado = {
            index: index,
            original: claveOriginal,
            normalizada: claveNormalizada,
            idFuente: idFuente,
            domicilio: domicilio,
            valida: !!claveNormalizada && claveNormalizada !== ''
        };
        
        clavesProcesadas.push(itemProcesado);
        
        if (!claveNormalizada || claveNormalizada === '') {
            invalidos.push({ 
                index, 
                clave: claveOriginal,
                idFuente: idFuente,
                domicilio: domicilio 
            });
        } else if (clavesUnicas.has(claveNormalizada)) {
            // Encontrar el primer elemento con esta clave
            const primerElemento = clavesProcesadas.find(p => p.normalizada === claveNormalizada);
            duplicados.push({ 
                index, 
                clave: claveOriginal,
                claveNormalizada: claveNormalizada,
                idFuenteActual: idFuente,
                idFuentePrimero: primerElemento.idFuente,
                domicilioActual: domicilio,
                primerIndex: primerElemento.index
            });
        } else {
            clavesUnicas.add(claveNormalizada);
            valoresUnicos.set(claveNormalizada, {
                idFuente: idFuente,
                domicilio: domicilio,
                index: index
            });
        }
    });
    
    console.log('📊 RESULTADOS DEL ANÁLISIS:');
    console.log(`📁 Total elementos en JSON: ${jsonData.length}`);
    console.log(`✅ Claves únicas válidas: ${clavesUnicas.size}`);
    console.log(`❌ Elementos inválidos (sin clave): ${invalidos.length}`);
    console.log(`🔄 Duplicados detectados: ${duplicados.length}`);
    console.log(`📈 Diferencia: ${jsonData.length} - ${invalidos.length} - ${duplicados.length} = ${jsonData.length - invalidos.length - duplicados.length}`);
    
    // Análisis de duplicados
    if (duplicados.length > 0) {
        console.log('\n🔍 ANÁLISIS DE DUPLICADOS:');
        const duplicadosAgrupados = {};
        duplicados.forEach(dup => {
            if (!duplicadosAgrupados[dup.claveNormalizada]) {
                duplicadosAgrupados[dup.claveNormalizada] = [];
            }
            duplicadosAgrupados[dup.claveNormalizada].push(dup);
        });
        
        console.log(`Claves con duplicados: ${Object.keys(duplicadosAgrupados).length}`);
        
        // Mostrar los 5 duplicados más frecuentes
        const duplicadosTop = Object.entries(duplicadosAgrupados)
            .sort((a, b) => b[1].length - a[1].length)
            .slice(0, 5);
        
        duplicadosTop.forEach(([clave, dups]) => {
            console.log(`  "${clave}": ${dups.length + 1} ocurrencias`);
            // Verificar si los IDs fuente coinciden
            const idsUnicos = new Set(dups.map(d => d.idFuenteActual));
            idsUnicos.add(valoresUnicos.get(clave).idFuente);
            
            if (idsUnicos.size > 1) {
                console.log(`    ⚠️ IDs diferentes: ${Array.from(idsUnicos).join(', ')}`);
            }
        });
    }
    
    // Análisis de inválidos
    if (invalidos.length > 0) {
        console.log('\n❌ ELEMENTOS INVÁLIDOS (primeros 5):');
        invalidos.slice(0, 5).forEach(inv => {
            console.log(`  Índice ${inv.index}:`, inv);
        });
    }
    
    // Verificar normalización
    const problemasNormalizacion = [];
    clavesProcesadas.forEach(item => {
        if (item.valida && item.original !== item.normalizada) {
            problemasNormalizacion.push({
                original: `"${item.original}"`,
                normalizada: `"${item.normalizada}"`,
                index: item.index
            });
        }
    });
    
    if (problemasNormalizacion.length > 0) {
        console.log('\n🔧 PROBLEMAS DE NORMALIZACIÓN:');
        console.log(`Elementos con diferencias de formato: ${problemasNormalizacion.length}`);
        problemasNormalizacion.slice(0, 5).forEach(prob => {
            console.log(`  Índice ${prob.index}: ${prob.original} → ${prob.normalizada}`);
        });
    }
    
    // Distribución por tipo de nodo
    const distribucionIniciales = {};
    clavesProcesadas.forEach(item => {
        if (item.valida) {
            const inicial = item.normalizada.charAt(0);
            distribucionIniciales[inicial] = (distribucionIniciales[inicial] || 0) + 1;
        }
    });
    
    console.log('\n📋 DISTRIBUCIÓN POR LETRA INICIAL:');
    Object.entries(distribucionIniciales)
        .sort((a, b) => b[1] - a[1])
        .forEach(([inicial, count]) => {
            console.log(`  ${inicial}: ${count} nodos`);
        });
    
    return {
        totalJSON: jsonData.length,
        clavesUnicas: clavesUnicas.size,
        invalidos: invalidos.length,
        duplicados: duplicados.length,
        problemasNormalizacion: problemasNormalizacion.length,
        distribucionIniciales: distribucionIniciales
    };
}
function verificarEstadoDetallado() {
    console.log('=== ESTADO DETALLADO DE LA BASE DE DATOS ===');
    
    const infoCache = obtenerInfoCache();
    const estado = {
        baseDatos: {
            nodosEnMemoria: baseDatosNodos.size,
            ejemplo: baseDatosNodos.size > 0 ? 
                Array.from(baseDatosNodos.entries()).slice(0, 3) : 
                'No hay datos'
        },
        cache: infoCache
    };
    
    // Análisis de distribución
    const distribucion = {};
    baseDatosNodos.forEach((value, key) => {
        const inicial = key.charAt(0);
        distribucion[inicial] = (distribucion[inicial] || 0) + 1;
    });
    
    console.log('Estado:', estado);
    console.log('Distribución actual en memoria:', distribucion);
    
    return estado;
}

// Actualizar la función mostrarMensajeInicial para mostrar más info
function mostrarMensajeInicial() {
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    const grid = document.getElementsByName('grid-tablas')[0];

    if (contenedorTabla) {
        contenedorTabla.innerHTML = '';
        
        const mensaje = document.createElement('div');
        mensaje.style.padding = '20px';
        mensaje.style.textAlign = 'center';
        mensaje.style.backgroundColor = '#f8f9fa';
        mensaje.style.border = '1px solid #dee2e6';
        mensaje.style.borderRadius = '5px';
        
        const infoCache = obtenerInfoCache();
        const stats = {
            nodosEnMemoria: baseDatosNodos.size,
            cacheValido: infoCache.valido,
            cacheNodos: infoCache.nodos,
            cacheFecha: infoCache.fecha
        };
        
        let infoEstado = '';
        if (stats.nodosEnMemoria > 0) {
            infoEstado = `
                <div style="background: #d4edda; padding: 10px; border-radius: 5px; margin: 10px 0;">
                    <strong>✅ Base de datos cargada:</strong> ${stats.nodosEnMemoria} nodos en memoria
                </div>
            `;
        } else {
            infoEstado = `
                <div style="background: #f8d7da; padding: 10px; border-radius: 5px; margin: 10px 0;">
                    <strong>❌ Base de datos no disponible</strong>
                </div>
            `;
        }
        
        let infoCacheHTML = '';
        if (infoCache.existe) {
            const estadoCache = infoCache.valido ? '✅ Válido' : '⚠️ Expirado';
            infoCacheHTML = `
                <p><small>💾 Caché: ${estadoCache} (${infoCache.nodos} nodos, ${infoCache.fecha})</small></p>
            `;
        } else {
            infoCacheHTML = `<p><small>💾 Caché: No disponible</small></p>`;
        }
        
      
        ;
        
        contenedorTabla.appendChild(mensaje);
    }
    
    if (grid) {
        grid.innerHTML = '';
    }
}

// Formatea fecha y hora ISO a cadena legible (fecha y hora)
function formatearFechaHora(fechaISO) {
    if (!fechaISO) return null;
    try {
        // Algunos valores pueden venir ya sin la T (solo fecha), otros con ISO completo
        const fecha = new Date(fechaISO);
        if (isNaN(fecha.getTime())) return fechaISO;

        // Usar formato local en español con fecha y hora corta
        try {
            return fecha.toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' });
        } catch (e) {
            // Fallback genérico
            return fecha.toLocaleString();
        }
    } catch (error) {
        console.error('Error formateando fechaHora:', fechaISO, error);
        return fechaISO;
    }
}

// Intenta encontrar el campo de fecha/hora de inicio en el objeto item
function obtenerFechaHoraInicio(item) {
    if (!item || typeof item !== 'object') return null;
    const candidatos = [
        'actualStartDate', 'actualStart', 'startDate', 'start_date', 'start', 'startTime', 'start_time',
        'plannedStart', 'plannedStartDate', 'scheduledStart', 'date' // 'date' puede representar la fecha principal
    ];

    for (const key of candidatos) {
        if (item[key]) {
            return formatearFechaHora(item[key]);
        }
    }

    // Algunos objetos anidados pueden contener start dentro de nested fields
    if (item.activityStart) return formatearFechaHora(item.activityStart);
    return null;
}

// Intenta encontrar el campo de fecha/hora de cierre en el objeto item
function obtenerFechaHoraCierre(item) {
    if (!item || typeof item !== 'object') return null;
    const candidatos = [
        'completionDate', 'completion_date', 'actualEndDate', 'actualEnd', 'endDate', 'end_date', 'finishDate',
        'completedDate', 'completed_date', 'endTime', 'end_time', 'finish_time', 'closedDate'
    ];

    for (const key of candidatos) {
        if (item[key]) {
            return formatearFechaHora(item[key]);
        }
    }

    if (item.completion) return formatearFechaHora(item.completion);
    return null;
}