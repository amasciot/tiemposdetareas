// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'VXA Check';
    button.setAttribute('onclick', 'vxaCheck("USAC")');
    button.setAttribute('name', 'vxaCheck');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para realizar la consulta VXA
async function vxaCheck(ID) {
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
        limpiezaDeEstados(data);

        console.log("NUEVA CONSULTA EXITOSA " + ID);
        console.log(data);

        if (data.items.length > 999) {
            console.log("Consulta excede los 1000");
        } else {
            console.log("Consulta < 1000 (OK!)");
        }

        vxatableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

// Función para filtrar y mostrar los resultados en una tabla
function vxatableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior antes de agregar nuevos datos
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const contadorCont = document.createElement('div');
    const cantidadCont = document.createElement('table');
    const cantidadvxa = document.createElement('td');
    const valoresCont = document.createElement('td');

    cantidadvxa.innerText = 0;
    valoresCont.innerText = 'VXA Pendientes, En ruta e Iniciadas';
    cantidadCont.appendChild(cantidadvxa);
    cantidadCont.appendChild(valoresCont);
    contadorCont.appendChild(cantidadCont);
    grid.appendChild(contadorCont);

    const tablevxa = document.createElement('table');

    actividades.items.forEach(item => {
        if ((item.XA_WorkSubType === '4036') && ['pending', 'enroute', 'started','suspended'].includes(item.status)) {
            const tr = document.createElement('tr');
            
            const falla = extractFalla(item.XA_Activity_Notes);
            const relevancia = item.rel_ord || '-';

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
            

            cantidadvxa.innerText = parseInt(cantidadvxa.innerText) + 1;
            tablevxa.appendChild(tr);
        }
    });

    grid.appendChild(tablevxa);
}


// Función para extraer la falla de las notas
function extractFalla(notes) {
    const iniciofalla = notes.indexOf("Se solicita ") +900;
    const finfalla = notes.indexOf(" )");
    return iniciofalla === -1 ? 'No aclara Falla' : notes.substring(iniciofalla, finfalla).replace(/[\n\t]/g, '').trim();
}

// Función para crear una celda de tabla
function createTableCell(content) {
    const td = document.createElement('td');
    td.textContent = content;
    return td;
}

// Función para crear una celda de enlace
function createLinkCell(url) {
    const a = document.createElement('a');
    a.href = url;
    a.className = 'link';
    a.textContent = url;
    a.target = '_blank';
    const td = document.createElement('td');
    td.appendChild(a);
    return td;
}