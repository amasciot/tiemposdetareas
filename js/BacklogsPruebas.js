// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'Backlogs fuera de Fecha "USAC"';
    button.setAttribute('onclick', 'BacklogsPruebas("USAC")');
    button.setAttribute('name', 'BacklogsPruebas');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para realizar la consulta y listar las tareas
async function BacklogsPruebas(ID) {
    try {
        const queryParamsRecursos = new URLSearchParams({
            dateFrom: hoy,
            dateTo: fechaFutura,
            resources: ID,
            fields: 'XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord,operation_time'
        });

        const urlRecurso = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${queryParamsRecursos.toString()}`;

        const response = await fetch(urlRecurso, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`)
            }
        });

        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            throw new Error(`Error en la consulta: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        // Verificar si la respuesta tiene la estructura esperada
        if (!data || !data.items || !Array.isArray(data.items)) {
            throw new Error("La respuesta de la API no tiene la estructura esperada.");
        }

        console.log("NUEVA CONSULTA EXITOSA " + ID);
        console.log(data);

        BacklogsPruebastableFilter(data);
        return data;
    } catch (error) {
        alert(error.message); // Mostrar el mensaje de error en un alert
        console.error(error); // Registrar el error en la consola
        throw error;
    }
}

function BacklogsPruebastableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const tableBacklogsPruebas = document.createElement('table');
    const headerRow = document.createElement('tr');
    // Columnas deseadas
    ["Contratista", "Estado", "Número de cita", "Días de Diferencia", "date", "XA_Node"].forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        headerRow.appendChild(th);
    });
    tableBacklogsPruebas.appendChild(headerRow);

    // Obtener la fecha de hoy en formato local
    const fechaHoy = new Date();
    const fechaManana = new Date();
    fechaManana.setDate(fechaHoy.getDate() + 1); // Fecha de mañana

    // Agrupar actividades por contratista
    const actividadesPorContratista = {};

    // Validar que actividades.items existe y es un array
    if (actividades.items && Array.isArray(actividades.items)) {
        actividades.items.forEach(item => {
            if (['pending', 'enroute', 'started','suspended'].includes(item.status) && item.XA_contract_activity && item.apptNumber) {
                const fechaCreacion = extraerFechaCreacion(item.apptNumber);
                const diferenciaDias = calcularDiferenciaDias(fechaCreacion, fechaHoy);
                const fechaTarea = new Date(item.date); // Convertir la fecha de la tarea a objeto Date

                // Filtrar tareas con más de 3 días de diferencia y fecha de mañana en adelante
                if (diferenciaDias >= 3 && fechaTarea >= fechaManana) {
                    const contratista = item.XA_contract_activity;

                    if (!actividadesPorContratista[contratista]) {
                        actividadesPorContratista[contratista] = [];
                    }

                    actividadesPorContratista[contratista].push({ ...item, diferenciaDias });
                }
            }
        });

        // Ordenar las actividades por días de antigüedad (de mayor a menor)
        Object.keys(actividadesPorContratista).forEach(contratista => {
            actividadesPorContratista[contratista].sort((a, b) => b.diferenciaDias - a.diferenciaDias);
        });

        // Crear filas agrupadas por contratista
        Object.keys(actividadesPorContratista).forEach(contratista => {
            // Añadir fila de encabezado para el contratista
            const contratistaHeaderRow = document.createElement('tr');
            const contratistaHeaderCell = document.createElement('th');
            contratistaHeaderCell.colSpan = 6; // Actualizado para 6 columnas
            contratistaHeaderCell.textContent = `Contratista: ${contratista}`;
            contratistaHeaderRow.appendChild(contratistaHeaderCell);
            tableBacklogsPruebas.appendChild(contratistaHeaderRow);

            // Añadir filas para cada tarea del contratista
            actividadesPorContratista[contratista].forEach(item => {
                const tr = document.createElement('tr');

                // Columnas deseadas
                tr.appendChild(createTableCell(item.XA_contract_activity));
                tr.appendChild(createTableCell(item.status));
                tr.appendChild(createTableCell(item.apptNumber));
                tr.appendChild(createTableCell(item.diferenciaDias));
                tr.appendChild(createTableCell(item.date || 'N/A')); // Nueva columna para date
                tr.appendChild(createTableCell(item.XA_Node || 'N/A')); // Nueva columna para XA_Node

                tableBacklogsPruebas.appendChild(tr);
            });
        });

        if (tableBacklogsPruebas.children.length === 1) { // Solo el header
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 6; // Actualizado para 6 columnas
            td.textContent = 'No hay tareas pendientes con 3 o más días y fecha de mañana en adelante';
            tr.appendChild(td);
            tableBacklogsPruebas.appendChild(tr);
        }
    } else {
        // Mostrar un mensaje si no hay datos válidos
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.textContent = 'No se encontraron datos válidos en la respuesta de la API.';
        tr.appendChild(td);
        tableBacklogsPruebas.appendChild(tr);
    }

    grid.appendChild(tableBacklogsPruebas);

    // Crear y agregar botón para descargar el archivo CSV
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Descargar CSV';
    downloadButton.addEventListener('click', () => {
        const csvDatapruebas = convertToCSV(actividadesPorContratista);
        downloadCSV(csvDatapruebas, 'backlogsPruebas_por_contratista.csv');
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

// Función auxiliar para convertir a CSV
function convertToCSV(actividadesPorContratista) {
    let csvContent = "Contratista,Estado,Número de cita,Días de Diferencia,date,XA_Node\n";

    Object.keys(actividadesPorContratista).forEach(contratista => {
        actividadesPorContratista[contratista].forEach(item => {
            const row = [
                `"${item.XA_contract_activity}"`,
                `"${item.status}"`,
                `"${item.apptNumber}"`,
                `"${item.diferenciaDias}"`,
                `"${item.date || 'N/A'}"`,
                `"${item.XA_Node || 'N/A'}"`
            ].join(',');
            csvContent += row + '\n';
        });
    });

    return csvContent;
}

// Función auxiliar para descargar el CSV
function downloadCSV(csvData, filename) {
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