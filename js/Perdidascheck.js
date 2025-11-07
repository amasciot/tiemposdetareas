// Crea el menú desplegable y el botón en el menú lateral
function createDropdown() {
    const sideBar = document.getElementById('sidebar');

    // Crear el menú desplegable
    const select = document.createElement('select');
    select.setAttribute('multiple', 'multiple'); // Permitir selección múltiple
    select.setAttribute('id', 'perdidasSelect');
    select.style.display = 'block'; // Mostrar el menú desplegable

    // Agregar opciones al menú desplegable (puedes personalizar estas opciones)
    const options = ['400','INFRA']; // Ejemplo de opciones
    options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        select.appendChild(optionElement);
    });

    // Crear el botón para ejecutar la consulta
    const button = document.createElement('button');
    button.textContent = 'Escalamientos de Red';
    button.setAttribute('onclick', 'executePerdidasCheck()');
    button.setAttribute('name', 'perdidasButton');
    button.style.display = 'block';

    // Agregar elementos al sidebar
    sideBar.appendChild(select);
    sideBar.appendChild(button);
}

createDropdown();

// Función para ejecutar la consulta con los valores seleccionados
function executePerdidasCheck() {
    const select = document.getElementById('perdidasSelect');
    const selectedOptions = Array.from(select.selectedOptions).map(option => option.value);

    if (selectedOptions.length > 0) {
        PerdidasCheck(selectedOptions.join(',')); // Pasar los valores seleccionados como una cadena separada por comas
    } else {
        alert('Por favor, selecciona al menos una opción.');
    }
}

// Función para realizar la consulta y listar las tareas
async function PerdidasCheck(ID) {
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

        PerdidasTableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

function PerdidasTableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const tablePerdidas = document.createElement('table');
    const headerRow = document.createElement('tr');
    // Columnas deseadas, agregamos una columna más para el grupo de afinidad
    ["Tipo de Tarea", "Contratista", "Estado", "Número de cita", "Días de Diferencia", "Grupo de Afinidad", "Grupo de Relación"].forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        headerRow.appendChild(th);
    });
    tablePerdidas.appendChild(headerRow);

    // Obtener la fecha de hoy en formato local
    const fechaHoy = new Date();



    // Objeto para almacenar las actividades agrupadas
    const actividadesAgrupadas = {};

    // Recorrer las actividades y agruparlas por tipo de tarea y contratista
    actividades.items.forEach(item => {
        if (['pending', 'enroute', 'started'].includes(item.status) && item.XA_contract_activity && item.apptNumber) {
            const fechaCreacion = extraerFechaCreacion(item.apptNumber);
            const diferenciaDias = calcularDiferenciaDias(fechaCreacion, fechaHoy);

            if (diferenciaDias >= 0) {
                // Determinar el grupo de afinidad
                let grupo = 'Otros'; // Grupo por defecto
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
                    }
                }

                // Determinar el grupo de relación
                let relacion = 'Otros'; // Grupo por defecto
                const relOrdStr = String(item.rel_ord).trim(); // Convertir rel_ord a cadena
                if (gruposRelacion[relOrdStr]) {
                    relacion = gruposRelacion[relOrdStr][0]; // Tomar el primer valor del array
                }

                // Filtrar solo los "Escalamientos de Red"
                if (relacion === 'Escalamiento de Red') {
                    // Agrupar por tipo de tarea y contratista
                    if (!actividadesAgrupadas[grupo]) {
                        actividadesAgrupadas[grupo] = {};
                    }
                    if (!actividadesAgrupadas[grupo][item.XA_contract_activity]) {
                        actividadesAgrupadas[grupo][item.XA_contract_activity] = [];
                    }

                    actividadesAgrupadas[grupo][item.XA_contract_activity].push({ ...item, diferenciaDias, grupo, relacion });
                }
            }
        }
    });

    // Recorrer los grupos de afinidad y contratistas para crear la tabla
    for (const grupo in actividadesAgrupadas) {
        // Añadir fila de encabezado para el grupo de afinidad
        const grupoHeaderRow = document.createElement('tr');
        const grupoHeaderCell = document.createElement('th');
        grupoHeaderCell.colSpan = 7; // Actualizado para 7 columnas
        grupoHeaderCell.textContent = `Grupo de Afinidad: ${grupo}`;
        grupoHeaderRow.appendChild(grupoHeaderCell);
        tablePerdidas.appendChild(grupoHeaderRow);

        // Recorrer los contratistas dentro del grupo
        for (const contratista in actividadesAgrupadas[grupo]) {
            // Añadir fila de encabezado para el contratista
            const contratistaHeaderRow = document.createElement('tr');
            const contratistaHeaderCell = document.createElement('th');
            contratistaHeaderCell.colSpan = 7; // Actualizado para 7 columnas
            contratistaHeaderCell.textContent = `Contratista: ${contratista}`;
            contratistaHeaderRow.appendChild(contratistaHeaderCell);
            tablePerdidas.appendChild(contratistaHeaderRow);

            // Añadir filas para cada tarea del contratista
            actividadesAgrupadas[grupo][contratista].forEach(item => {
                const tr = document.createElement('tr');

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
                tr.appendChild(createTableCell(item.relacion)); // Grupo de relación

                tablePerdidas.appendChild(tr);
            });
        }
    }

    if (tablePerdidas.children.length === 1) { // Solo el header
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7; // Actualizado para 7 columnas
        td.textContent = 'No hay tareas pendientes con 3 o más días';
        tr.appendChild(td);
        tablePerdidas.appendChild(tr);
    }

    grid.appendChild(tablePerdidas);

    // Crear y agregar botón para descargar el archivo CSV
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Descargar CSV';
    downloadButton.addEventListener('click', () => {
        const csvData = convertToCSVPerdidas(actividadesAgrupadas); // Función renombrada
        downloadCSVPerdidas(csvData, 'perdidas_por_grupo_y_contratista.csv'); // Función renombrada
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
function convertToCSVPerdidas(actividadesAgrupadas) {
    let csvContent = "Grupo de Afinidad,Contratista,Estado,Número de cita,Días de Diferencia,Grupo de Afinidad\n";

    for (const grupo in actividadesAgrupadas) {
        for (const contratista in actividadesAgrupadas[grupo]) {
            actividadesAgrupadas[grupo][contratista].forEach(item => {
                csvContent += `${grupo},${item.XA_contract_activity},${item.status},${item.apptNumber},${item.diferenciaDias},${item.grupo},${item.relacion}\n`;
            });
        }
    }

    return csvContent;
}

// Función auxiliar para descargar el CSV (renombrada)
function downloadCSVPerdidas(csvData, filename) {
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