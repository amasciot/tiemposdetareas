// =================================================================
// NUEVAS FUNCIONES PARA CONTROLAR EL SPINNER
// =================================================================

// Función para MOSTRAR el spinner
function showSpinner() {
    const spinner = document.getElementById('spinner-container');
    if (spinner) {
        spinner.style.display = 'flex'; // Usamos flex porque así está definido en el CSS
    }
}

// Función para OCULTAR el spinner
function hideSpinner() {
    const spinner = document.getElementById('spinner-container');
    if (spinner) {
        spinner.style.display = 'none';
    }
}

// NUEVA FUNCIÓN PARA EL ESTADO INICIAL
function mostrarMensajeInicial() {
    // Busca los contenedores donde irían los resultados
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    const grid = document.getElementsByName('grid-tablas')[0];

    if (contenedorTabla) {
        // Limpiamos cualquier contenido previo
        contenedorTabla.innerHTML = '';
        
        // Creamos y añadimos el mensaje de bienvenida
        const mensaje = document.createElement('div');
        mensaje.style.padding = '20px';
        mensaje.style.textAlign = 'center';
        mensaje.style.backgroundColor = '#f8f9fa';
        mensaje.style.border = '1px solid #dee2e6';
        mensaje.style.borderRadius = '5px';
        mensaje.innerHTML = '<h3>Bienvenido</h3><p>Por favor, selecciona los filtros en el menú lateral y presiona <strong>"Verificar Consistencias"</strong> para comenzar.</p>';
        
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
    Energia: ['451'],
    FO_Programadas: ['4075', '4079', '4080', '4077', '4078', '4076'],
    Capa_FO: ['4085', '4035', '4036'],
    GPON: ['4026', '4088', '5023', '4023', '4025', '1002'],
    Infra: ['4039','4086','4089','5010','5002'],
    LII_LIH: ['4037','4038'],    
    //BarridoPreventivo: ['958', '957'],
    Preventivo_Red: ['450']
};

// Mapeo inverso para buscar grupo por activityId
const mapeoActivityIdAGrupo = {};
Object.entries(gruposAfinidad2).forEach(([grupo, activityIds]) => {
    activityIds.forEach(activityId => {
        mapeoActivityIdAGrupo[activityId] = grupo;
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

    // Información sobre el rango de fechas
    const infoFechas = document.createElement('div');
    infoFechas.id = 'infoRangoFechas';
    infoFechas.style.marginBottom = '15px';
    infoFechas.style.padding = '8px';
    infoFechas.style.backgroundColor = '#e3f2fd';
    infoFechas.style.borderRadius = '3px';
    infoFechas.style.fontSize = '0.9em';
    infoFechas.innerHTML = `Se consultarán tareas desde <strong>${fechaInicioDefault}</strong> hasta <strong>${fechaFinDefault}</strong> (30 días)`;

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
    const opcionesContratistas = ['USAP', 'INFRA','USAC','Planeamiento','400'];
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
        
        infoFechas.innerHTML = `Se consultarán tareas desde <strong>${fechaInicioSeleccionada}</strong> hasta <strong>${fechaFinFormato}</strong> (30 días)`;
    });
}

crearMenuDesplegable();
mostrarMensajeInicial(); 

// Función para determinar el grupo de afinidad basado en el activityId o XA_WorkSubType
function determinarGrupoAfinidad(item) {
    if (item.activityId && mapeoActivityIdAGrupo[item.activityId]) {
        return mapeoActivityIdAGrupo[item.activityId];
    }
    if (item.XA_WorkSubType && mapeoActivityIdAGrupo[item.XA_WorkSubType]) {
        return mapeoActivityIdAGrupo[item.XA_WorkSubType];
    }
    if (item.activityId) {
        for (const [grupo, activityIds] of Object.entries(gruposAfinidad2)) {
            if (activityIds.includes(item.activityId)) {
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

    // Validar que la fecha no sea futura
    const fechaInicio = new Date(fechaInicioSeleccionada);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Resetear hora para comparar solo fechas

    if (fechaInicio > hoy) {
        alert('La fecha inicial no puede ser futura. Por favor, selecciona una fecha igual o anterior a hoy.');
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
                fields: 'XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord',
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

// Función para extraer secuencia de nodo de texto usando regex
function extraerSecuenciaNodo(texto) {
    if (!texto) return null;
    
    const regex = /[A-Z]{2}\d{2,3}[A-Z]{1,4}/gi;
    const coincidencias = texto.match(regex);
    
    if (coincidencias && coincidencias.length > 0) {
        return coincidencias[0].toUpperCase();
    }
    
    return null;
}

// =================================================================
// FUNCIÓN MODIFICADA - COMPARACIÓN FLEXIBLE (PRIMEROS 6 CARACTERES)
// =================================================================
function compararSecuenciaNodoConNotas(xaNode, xaNotes) {
    const secuenciaEnNotas = extraerSecuenciaNodo(xaNotes);
    const resultado = {
        hayInconsistencia: false,
        mensaje: '',
        secuenciaEncontrada: secuenciaEnNotas,
        nodoReferencia: xaNode,
        tipoCoincidencia: 'NINGUNA'
    };

    if (!secuenciaEnNotas) {
        resultado.mensaje = 'No se encontró secuencia de nodo en las notas';
        resultado.tipoCoincidencia = 'NO_ENCONTRADA';
        return resultado;
    }

    if (!xaNode) {
        resultado.hayInconsistencia = true;
        resultado.mensaje = `Secuencia '${secuenciaEnNotas}' encontrada pero XA_Node está vacío`;
        resultado.tipoCoincidencia = 'NODO_VACIO';
        return resultado;
    }

    const nodoNormalizado = xaNode.toUpperCase().trim();
    const secuenciaNormalizada = secuenciaEnNotas.toUpperCase().trim();

    // 1. PRIMERO VERIFICAMOS COINCIDENCIA EXACTA
    if (nodoNormalizado === secuenciaNormalizada) {
        resultado.mensaje = `Coincidencia EXACTA: '${secuenciaEnNotas}' con '${xaNode}'`;
        resultado.tipoCoincidencia = 'EXACTA';
        return resultado;
    }

    // 2. VERIFICAMOS COINCIDENCIA DE PRIMEROS 6 CARACTERES
    const primeros6Nodo = nodoNormalizado.substring(0, 6);
    const primeros6Secuencia = secuenciaNormalizada.substring(0, 6);
    
    if (primeros6Nodo === primeros6Secuencia && primeros6Nodo.length >= 6) {
        resultado.mensaje = `Coincidencia PARCIAL (primeros 6 caracteres): '${primeros6Secuencia}' con '${primeros6Nodo}'`;
        resultado.tipoCoincidencia = 'PARCIAL_6';
        return resultado;
    }

    // 3. VERIFICAMOS SI UNO CONTIENE AL OTRO
    if (nodoNormalizado.includes(secuenciaNormalizada)) {
        resultado.mensaje = `XA_Node '${xaNode}' CONTIENE la secuencia '${secuenciaEnNotas}'`;
        resultado.tipoCoincidencia = 'NODO_CONTINUE_SECUENCIA';
        return resultado;
    }

    if (secuenciaNormalizada.includes(nodoNormalizado)) {
        resultado.mensaje = `Secuencia '${secuenciaEnNotas}' CONTIENE XA_Node '${xaNode}'`;
        resultado.tipoCoincidencia = 'SECUENCIA_CONTINUE_NODO';
        return resultado;
    }

    // 4. SI NO HAY NINGUNA COINCIDENCIA, MARCADO COMO INCONSISTENCIA
    resultado.hayInconsistencia = true;
    resultado.mensaje = `NO COINCIDE: '${secuenciaEnNotas}' con '${xaNode}'`;
    resultado.tipoCoincidencia = 'NO_COINCIDE';
    return resultado;
}

// Función para verificar inconsistencias en los campos (MODIFICADA)
function verificarInconsistencias(item) {
    const inconsistencias = [];

    // NOTA: Se ELIMINÓ la verificación "Node-Contract Mismatch" que comparaba XA_Node con XA_contract_activity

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

    // 4. Verificar consistencia de estado con fecha (MODIFICADA para futuro)
    if (item.status === 'pending' && item.date) {
        const fechaTarea = new Date(item.date);
        const hoy = new Date();
        const diferenciaDias = Math.floor((fechaTarea - hoy) / (1000 * 60 * 60 * 24));
        
        // Si la tarea pending está programada para más de 30 días en el futuro
        if (diferenciaDias > 30) {
            inconsistencias.push({
                tipo: 'Pending Lejano',
                mensaje: `Tarea pending programada para ${diferenciaDias} días en el futuro`,
                severidad: 'media'
            });
        }
    }

    // 5. Verificación de secuencia en notas vs XA_Node (MODIFICADA - COMPARACIÓN FLEXIBLE)
    if (item.XA_Activity_Notes) {
        const resultadoComparacion = compararSecuenciaNodoConNotas(item.XA_Node, item.XA_Activity_Notes);
        // SOLO marca inconsistencia si NO hay coincidencia de ningún tipo
        if (resultadoComparacion.tipoCoincidencia === 'NO_COINCIDE' || resultadoComparacion.tipoCoincidencia === 'NODO_VACIO') {
            inconsistencias.push({
                tipo: 'Node-Notes Mismatch',
                mensaje: resultadoComparacion.mensaje,
                severidad: 'alta'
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
// FUNCIÓN PRINCIPAL MODIFICADA - AHORA MUESTRA TODAS LAS TAREAS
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
        ['pending', 'enroute', 'started', 'assigned', 'agended'].includes(item.status)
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
    
    // Columnas actualizadas (agregada columna de Tipo Coincidencia)
    [
        'Grupo Afinidad', 'ActivityId', 'WorkSubType', 'Contratista', 'Estado', 
        'Número Cita', 'XA_Node', 'Secuencia en Notas', 'Coincidencia', 'Tipo Coincidencia',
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
    let tareasConSecuenciaEncontrada = 0;
    
    // MODIFICACIÓN PRINCIPAL: Iteramos sobre TODAS las tareas filtradas
    tareasFiltradas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const comparacionNotasNode = compararSecuenciaNodoConNotas(item.XA_Node || '', item.XA_Activity_Notes || '');
        const grupoAfinidad = determinarGrupoAfinidad(item);
        
        if (comparacionNotasNode.secuenciaEncontrada) {
            tareasConSecuenciaEncontrada++;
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
        fila.appendChild(crearCeldaTabla(item.activityId || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_WorkSubType || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_contract_activity || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.status || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.apptNumber || 'N/A'));
        fila.appendChild(crearCeldaTabla(item.XA_Node || 'N/A'));
        fila.appendChild(crearCeldaTabla(comparacionNotasNode.secuenciaEncontrada || 'No encontrada'));
        
        // Celda de Coincidencia con color según tipo
        const celdaCoincidencia = document.createElement('td');
        let textoCoincidencia = '';
        let colorCoincidencia = 'black';
        
        switch(comparacionNotasNode.tipoCoincidencia) {
            case 'EXACTA':
                textoCoincidencia = 'COINCIDE';
                colorCoincidencia = 'green';
                break;
            case 'PARCIAL_6':
                textoCoincidencia = 'COINCIDE (6 chars)';
                colorCoincidencia = 'darkgreen';
                break;
            case 'NODO_CONTINUE_SECUENCIA':
            case 'SECUENCIA_CONTINUE_NODO':
                textoCoincidencia = 'COINCIDE (parcial)';
                colorCoincidencia = 'orange';
                break;
            case 'NO_COINCIDE':
                textoCoincidencia = 'NO COINCIDE';
                colorCoincidencia = 'red';
                break;
            case 'NODO_VACIO':
                textoCoincidencia = 'NODO VACÍO';
                colorCoincidencia = 'darkred';
                break;
            case 'NO_ENCONTRADA':
                textoCoincidencia = 'NO ENCONTRADA';
                colorCoincidencia = 'gray';
                break;
            default:
                textoCoincidencia = 'NO COINCIDE';
                colorCoincidencia = 'red';
        }
        
        celdaCoincidencia.textContent = textoCoincidencia;
        celdaCoincidencia.style.color = colorCoincidencia;
        celdaCoincidencia.style.fontWeight = 'bold';
        celdaCoincidencia.title = comparacionNotasNode.mensaje;
        fila.appendChild(celdaCoincidencia);
        
        // Nueva celda para Tipo de Coincidencia
        const celdaTipoCoincidencia = document.createElement('td');
        celdaTipoCoincidencia.textContent = comparacionNotasNode.tipoCoincidencia;
        celdaTipoCoincidencia.title = comparacionNotasNode.mensaje;
        fila.appendChild(celdaTipoCoincidencia);
        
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
        porTipo: {},
        porSeveridad: { alta: 0, media: 0, baja: 0 },
        porContratista: {},
        porGrupoAfinidad: {},
        porEstado: {}
    };

    tareas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const grupoAfinidad = determinarGrupoAfinidad(item);
        const estado = item.status || 'Desconocido';
        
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
// FUNCIÓN MODIFICADA PARA MOSTRAR RESUMEN CON FECHAS CORREGIDAS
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
            <small>💡 <strong>Nota:</strong> Las fechas se muestran corregidas para evitar desfases horarios.</small>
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

// Función para exportar a CSV
function exportarCSV(tareas, nombreArchivo) {
    const headers = [
        'Grupo_Afinidad', 'ActivityId', 'WorkSubType', 'Contratista', 'Estado', 
        'Número_Cita', 'XA_Node', 'Secuencia_Encontrada', 'Coincidencia', 'Tipo_Coincidencia',
        'XA_Activity_Notes', 'Fecha', 'Inconsistencias'
    ];

    let csvContent = headers.join(',') + '\n';

    tareas.forEach(item => {
        const inconsistencias = verificarInconsistencias(item);
        const comparacionNotasNode = compararSecuenciaNodoConNotas(item.XA_Node || '', item.XA_Activity_Notes || '');
        const grupoAfinidad = determinarGrupoAfinidad(item);
        
        const row = [
            grupoAfinidad,
            item.activityId || '',
            item.XA_WorkSubType || '',
            item.XA_contract_activity || '',
            item.status || '',
            item.apptNumber || '',
            item.XA_Node || '',
            comparacionNotasNode.secuenciaEncontrada || 'No encontrada',
            comparacionNotasNode.hayInconsistencia ? 'NO COINCIDE' : 'COINCIDE',
            comparacionNotasNode.tipoCoincidencia,
            `"${(item.XA_Activity_Notes || '').replace(/"/g, '""')}"`,
            item.date ? item.date.split('T')[0] : '', // Solo la parte de la fecha
            `"${inconsistencias.map(inc => inc.mensaje).join('; ')}"`
        ];
        csvContent += row.join(',') + '\n';
    });

    descargarArchivo(csvContent, `${nombreArchivo}_${new Date().toISOString().split('T')[0]}.csv`);
}

// Función para exportar resumen a CSV
function exportarResumenCSV(tareas) {
    const resumen = generarResumenInconsistencias(tareas);
    const resumenFechas = generarResumenPorFechas(tareas);
    
    let csvContent = 'Tipo,Count\n';
    csvContent += 'Total Tareas,' + resumen.totalTareas + '\n';
    csvContent += 'Tareas con Inconsistencias,' + resumen.tareasConInconsistencias + '\n';
    csvContent += 'Tareas sin Inconsistencias,' + resumen.tareasSinInconsistencias + '\n';
    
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