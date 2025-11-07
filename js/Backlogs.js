// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'Backlogs "USAC"';
    button.setAttribute('onclick', 'Backlogs("USAC")');
    button.setAttribute('name', 'Backlogs');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para realizar la consulta y listar las tareas
async function Backlogs(ID) {
    try {
        const queryParamsRecursos = new URLSearchParams({
            dateFrom: hoy,
            dateTo: fechaFutura,
            resources: ID,
            fields: 'XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord'
        });

        const urlRecurso = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${queryParamsRecursos.toString()}`;

        const response = await fetch(urlRecurso, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
            }
        });

        const data = await response.json();

        console.log("NUEVA CONSULTA EXITOSA " + ID);
        console.log(data);

        BacklogstableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

function BacklogstableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    // Crear la tabla resumen
    const tableResumen = document.createElement('table');
    const headerRowResumen = document.createElement('tr');
    ["Grupo de Actividad", "Total de Tareas"].forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        headerRowResumen.appendChild(th);
    });
    tableResumen.appendChild(headerRowResumen);

    // Obtener la fecha de hoy en formato local
    const fechaHoy = new Date();



    // Objeto para almacenar las actividades agrupadas
    const actividadesAgrupadas = {};

    // Variables para almacenar los totales
    let totalTareas = 0; // Total general
    const totalesPorGrupo = {}; // Totales por grupo de afinidad

    // Recorrer las actividades y agruparlas por tipo de tarea y contratista
    actividades.items.forEach(item => {
        if (['pending', 'enroute', 'started', 'suspended'].includes(item.status) && item.XA_contract_activity && item.apptNumber) {
            const fechaCreacion = extraerFechaCreacion(item.apptNumber);
            const diferenciaDias = calcularDiferenciaDias(fechaCreacion, fechaHoy);

            if (diferenciaDias >= 3) {
                // Determinar el grupo de afinidad
                let grupo = 'Otros'; // Grupo por defecto
                let esPoste = false;
                // Buscar por ID en gruposAfinidad2
                for (const key in gruposAfinidad2) {
                    if (gruposAfinidad2[key].includes(item.XA_WorkSubType)) {
                        grupo = key;
                        break;
                    }
                }
                // Si no está en ningún grupo, buscar por coincidencia de texto en la tipificación
                if (grupo === 'Otros' && item.Tipificacion) {
                    const tipif = item.Tipificacion.toLowerCase();
                    if (tipif.includes('poste') || tipif.includes('columna')) {
                        grupo = 'Infra';
                        esPoste = true;
                    }
                }
                // Agrupar por tipo de tarea y contratista
                if (!actividadesAgrupadas[grupo]) {
                    actividadesAgrupadas[grupo] = {};
                    totalesPorGrupo[grupo] = 0; // Inicializar el contador del grupo
                }
                if (!actividadesAgrupadas[grupo][item.XA_contract_activity]) {
                    actividadesAgrupadas[grupo][item.XA_contract_activity] = [];
                }

                actividadesAgrupadas[grupo][item.XA_contract_activity].push({ ...item, diferenciaDias, grupo, esPoste });
                totalTareas++; // Incrementar el contador de tareas
                totalesPorGrupo[grupo]++; // Incrementar el contador del grupo
            }
        }
    });

    // Llenar la tabla resumen con los totales por grupo
    for (const grupo in totalesPorGrupo) {
        const row = document.createElement('tr');
        row.appendChild(createTableCell(grupo)); // Grupo de actividad
        row.appendChild(createTableCell(totalesPorGrupo[grupo])); // Total de tareas
        tableResumen.appendChild(row);
    }

    // Añadir fila con el total general
    const totalRow = document.createElement('tr');
    totalRow.appendChild(createTableCell('Total General'));
    totalRow.appendChild(createTableCell(totalTareas));
    tableResumen.appendChild(totalRow);

    // Agregar la tabla resumen al contenedor
    contenedorTabla.appendChild(tableResumen);

    // Crear la tabla detallada de tareas
    const tableBacklogs = document.createElement('table');
    const headerRow = document.createElement('tr');
    ["Tipo de Tarea", "Contratista", "Estado", "Número de cita", "Días de Diferencia", "Grupo de Afinidad"].forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        headerRow.appendChild(th);
    });
    tableBacklogs.appendChild(headerRow);

    // Recorrer los grupos de afinidad y contratistas para crear la tabla detallada
    for (const grupo in actividadesAgrupadas) {
        // Añadir fila de encabezado para el grupo de afinidad
        const grupoHeaderRow = document.createElement('tr');
        const grupoHeaderCell = document.createElement('th');
        grupoHeaderCell.colSpan = 6; // Actualizado para 6 columnas
        grupoHeaderCell.textContent = `Grupo de Afinidad: ${grupo}`;
        grupoHeaderRow.appendChild(grupoHeaderCell);
        tableBacklogs.appendChild(grupoHeaderRow);

        // Recorrer los contratistas dentro del grupo
        for (const contratista in actividadesAgrupadas[grupo]) {
            // Añadir fila de encabezado para el contratista
            const contratistaHeaderRow = document.createElement('tr');
            const contratistaHeaderCell = document.createElement('th');
            contratistaHeaderCell.colSpan = 6; // Actualizado para 6 columnas
            contratistaHeaderCell.textContent = `Contratista: ${contratista}`;
            contratistaHeaderRow.appendChild(contratistaHeaderCell);
            tableBacklogs.appendChild(contratistaHeaderRow);

            // Añadir filas para cada tarea del contratista
            actividadesAgrupadas[grupo][contratista].forEach(item => {
                const tr = document.createElement('tr');
                // Resaltado especial para poste/columna
                if (item.esPoste) {
                    tr.classList.add('resaltado-poste');
                }
                // Columnas deseadas, ahora con la columna del grupo de afinidad
                tr.appendChild(createTableCell(item.XA_Node)); // Tipo de tarea
                tr.appendChild(createTableCell(item.XA_contract_activity)); // Contratista
                // Badge de estado
                const tdEstado = document.createElement('td');
                const badge = document.createElement('span');
                badge.className = 'badge badge-' + item.status;
                badge.textContent = item.status;
                tdEstado.appendChild(badge);
                tr.appendChild(tdEstado);
                tr.appendChild(createTableCell(item.apptNumber)); // Número de cita
                tr.appendChild(createTableCell(item.diferenciaDias)); // Días de diferencia
                tr.appendChild(createTableCell(item.grupo)); // Grupo de afinidad
                tableBacklogs.appendChild(tr);
            });
        }
    }

    if (tableBacklogs.children.length === 1) { // Solo el header
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6; // Actualizado para 6 columnas
        td.textContent = 'No hay tareas pendientes con 3 o más días';
        tr.appendChild(td);
        tableBacklogs.appendChild(tr);
    }

    // Agregar la tabla detallada al contenedor
    contenedorTabla.appendChild(tableBacklogs);

    // Crear y agregar botón para descargar el archivo CSV
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Descargar CSV';
    downloadButton.addEventListener('click', () => {
        const csvData = convertToCSVBacklogs(actividadesAgrupadas); // Función renombrada
        downloadCSVBacklogs(csvData, 'backlogs_por_grupo_y_contratista.csv'); // Función renombrada
    });
    grid.appendChild(downloadButton);
}

// Función auxiliar para crear celdas de tabla
function createTableCell(text) {
    const td = document.createElement('td');
    td.textContent = text;
    return td;
}

// Función auxiliar para extraer la fecha de creación
function extraerFechaCreacion(apptNumber) {
    if (!apptNumber || apptNumber.length < 6) {
        console.warn('Cita con formato inválido:', apptNumber);
        return null; // Devolvemos null si el formato es incorrecto
    }

    const fechaString = apptNumber.substring(0, 6); // Extraemos los primeros 6 dígitos
    const año = "20" + fechaString.substring(0, 2); // Año (sumamos 2000 al valor)
    const mes = parseInt(fechaString.substring(2, 4), 10) - 1; // Mes (restamos 1 ya que los meses en JS comienzan en 0)
    const dia = parseInt(fechaString.substring(4, 6), 10); // Día (directamente el valor sin cambios)

    // Verificamos que la fecha sea válida
    const fecha = new Date(año, mes, dia);

    // Verificar si la fecha es válida
    if (isNaN(fecha.getTime())) {
        console.warn('Fecha inválida extraída de:', apptNumber);
        return null; // Devolvemos null si la fecha es inválida
    }

    return fecha; // Retorna el objeto Date de la fecha de creación
}

// Función auxiliar para calcular la diferencia de días
function calcularDiferenciaDias(fechaCreacion, fechaHoy) {
    if (!fechaCreacion || isNaN(fechaCreacion)) {
        return 'Fecha no válida'; // Retornamos un mensaje si la fecha de creación no es válida
    }

    const fechaCreacionObj = new Date(fechaCreacion); // Aseguramos que sea un objeto Date
    const diferenciaMs = fechaHoy - fechaCreacionObj; // Diferencia en milisegundos
    const diferenciaDias = Math.floor(diferenciaMs / (1000 * 60 * 60 * 24)); // Convertimos a días (entero)

    return diferenciaDias; // Retorna la diferencia en días como número entero
}

// Función auxiliar para convertir a CSV (renombrada)
function convertToCSVBacklogs(actividadesAgrupadas) {
    let csvContent = "Grupo de Afinidad,Contratista,Estado,Número de cita,Días de Diferencia,Grupo de Afinidad\n";

    for (const grupo in actividadesAgrupadas) {
        for (const contratista in actividadesAgrupadas[grupo]) {
            actividadesAgrupadas[grupo][contratista].forEach(item => {
                csvContent += `${grupo},${item.XA_contract_activity},${item.status},${item.apptNumber},${item.diferenciaDias},${item.grupo}\n`;
            });
        }
    }

    return csvContent;
}

// Función auxiliar para descargar el CSV (renombrada)
function downloadCSVBacklogs(csvData, filename) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}