// Variable global para almacenar los datos de la consulta
let datosConsulta = [];

// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'Tareas USAC Completas';
    button.setAttribute('onclick', 'vffCheck("USAC")');
    button.setAttribute('name', 'vffCheck');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para formatear fechas en el formato YYYY-MM-DD
function formatearFecha(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Función para realizar la consulta VFF
async function vffCheck(ID) {
    try {
        // Obtener la fecha de hoy
        const hoy = new Date();

        // Calcular la fecha de ayer
        const ayer = new Date(hoy);
        ayer.setDate(hoy.getDate() - 1);

        // Calcular la fecha de hace 30 días
        const fechaHace30Dias = new Date(hoy);
        fechaHace30Dias.setDate(hoy.getDate() - 30);

        // Formatear las fechas
        const dateFrom = formatearFecha(fechaHace30Dias); // Fecha de inicio (hace 30 días)
        const dateTo = formatearFecha(ayer); // Fecha de fin (ayer)

        const queryParamsRecursos = new URLSearchParams({
            dateFrom: dateFrom, // Usar la fecha de hace 30 días
            dateTo: dateTo,     // Usar la fecha de ayer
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
        limpiezaDeEstados(data);

        console.log("NUEVA CONSULTA EXITOSA " + ID);
        console.log(data);

        if (data.items.length > 999) {
            console.log("Consulta excede los 1000");
        } else {
            console.log("Consulta < 1000 (OK!)");
        }

        // Almacenar los datos de la consulta en la variable global
        datosConsulta = data.items.filter(item => ['completed'].includes(item.status) && item.XA_contract_activity && item.apptNumber);

        vfftableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

// Función para filtrar y mostrar los resultados en una tabla
function vfftableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior antes de agregar nuevos datos

    const contadorCont = document.createElement('div');
    const cantidadCont = document.createElement('table');
    const cantidadvff = document.createElement('td');
    const valoresCont = document.createElement('td');

    cantidadvff.innerText = 0;
    valoresCont.innerText = 'Tareas Completadas (Últimos 30 días)';
    cantidadCont.appendChild(cantidadvff);
    cantidadCont.appendChild(valoresCont);
    contadorCont.appendChild(cantidadCont);
    grid.appendChild(contadorCont);

    const tablevff = document.createElement('table');

    // Crear el botón de descarga CSV
    const downloadButton = document.createElement('button');
    downloadButton.textContent = 'Descargar CSV';
    downloadButton.setAttribute('onclick', 'downloadCSV()');
    downloadButton.style.margin = '10px 0';
    grid.appendChild(downloadButton);

    actividades.items.forEach(item => {
        if (['completed'].includes(item.status) && item.XA_contract_activity && item.apptNumber) {
            const tr = document.createElement('tr');
            const falla = extractFalla(item.XA_contract_activity);
            const relevancia = item.status.getDate || '-';

            const tdapptNumber = createTableCell(item.apptNumber);
            const tdXA_contract_activity = createTableCell(item.XA_contract_activity);
            const tdstatus = createTableCell(item.status);
            const tdfalla = createTableCell(falla);
            const tdrel_ord = createTableCell(relevancia);

            tr.appendChild(tdapptNumber);
            tr.appendChild(tdstatus);
            tr.appendChild(tdfalla);
            tr.appendChild(tdXA_contract_activity);
            tr.appendChild(tdrel_ord);

            cantidadvff.innerText = parseInt(cantidadvff.innerText) + 1;
            tablevff.appendChild(tr);
        }
    });

    grid.appendChild(tablevff);
}

// Función para crear una celda de tabla
function createTableCell(content) {
    const td = document.createElement('td');
    td.textContent = content;
    return td;
}

// Función para extraer la falla de las notas
function extractFalla(notes) {
    const iniciofalla = notes.indexOf("FALLA: ");
    const finfalla = notes.indexOf("ID FUENTE:");
    return iniciofalla === -1 ? 'No aclara Falla' : notes.substring(iniciofalla, finfalla).replace(/[\n\t]/g, '').trim();
}

// Función para descargar los datos en formato CSV
function downloadCSV() {
    if (datosConsulta.length === 0) {
        alert("No hay datos para descargar.");
        return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";

    // Encabezados del CSV
    const headers = ["apptNumber", "status", "falla", "XA_contract_activity", "rel_ord"];
    csvContent += headers.join(",") + "\n";

    // Recorrer los datos de la consulta
    datosConsulta.forEach(item => {
        const falla = extractFalla(item.XA_contract_activity);
        const rowData = [
            item.apptNumber,
            item.status,
            falla,
            item.XA_contract_activity,
            item.rel_ord || '-'
        ];
        csvContent += rowData.join(",") + "\n";
    });

    // Crear un enlace para descargar el archivo CSV
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "tareas_completadas.csv");
    document.body.appendChild(link);
    link.click(); // Simular clic en el enlace
    document.body.removeChild(link); // Eliminar el enlace después de la descarga
}