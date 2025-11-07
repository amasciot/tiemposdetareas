// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'VFF & FMR Check';
    button.setAttribute('onclick', 'vff2Check("USAC")');
    button.setAttribute('name', 'vff2Check');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para realizar la consulta VFF2
async function vff2Check(ID) {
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

        vff2tableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

// Función para filtrar y mostrar los resultados en una tabla
function vff2tableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior antes de agregar nuevos datos
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const contadorCont = document.createElement('div');
    const cantidadCont = document.createElement('table');
    const cantidadvff2 = document.createElement('td');
    const valoresCont = document.createElement('td');

    cantidadvff2.innerText = 0;
    valoresCont.innerText = 'Fuentes2 Pendientes, En ruta e Iniciadas';
    cantidadCont.appendChild(cantidadvff2);
    cantidadCont.appendChild(valoresCont);
    contadorCont.appendChild(cantidadCont);
    grid.appendChild(contadorCont);

    const tablevff2 = document.createElement('table');

    actividades.items.forEach(item => {
        if ((item.XA_WorkSubType === '1004' || item.XA_WorkSubType === '4017' ) && ['pending', 'enroute', 'started','suspended'].includes(item.status)) {
            const tr = document.createElement('tr');
            const ip2 = extractIP2(item.XA_Activity_Notes); // Extraer la IP
            //const falla2 = extractFalla2(item.XA_Activity_Notes);
            const relevancia = item.XA_Node || '-';

            const tdapptNumber = createTableCell(item.apptNumber);
            const tdXA_contract_activity = createTableCell(item.XA_contract_activity);
            const tdip2 = createLinkCell(ip2); // Mostrar la IP en la tabla
            const tdstatus = createTableCell(item.status);
            //const tdfalla2 = createTableCell(falla2);
            const tdrel_ord = createTableCell(relevancia);

            tr.appendChild(tdapptNumber);
            tr.appendChild(tdstatus);
            //tr.appendChild(tdfalla2);
            tr.appendChild(tdXA_contract_activity);
            tr.appendChild(tdrel_ord);
            tr.appendChild(tdip2);

            cantidadvff2.innerText = parseInt(cantidadvff2.innerText) + 1;
            tablevff2.appendChild(tr);
        }
    });

    grid.appendChild(tablevff2);
}

// Función para extraer la IP de las notas
function extractIP2(notes) {
    // Expresión regular para detectar direcciones IP (IPv4)
    const ipRegex = /(\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b)/;
    const match = notes.match(ipRegex);

    // Si no se encuentra una IP, devolver un mensaje
    if (!match) {
        return 'No se encontró IP';
    }

    // Devolver la IP encontrada
    return ("http://" + match[0]);
}

// Función para extraer la falla de las notas
function extractFalla2(notes) {
    const iniciofalla2 = notes.indexOf("La fuente ") + 900;
    const finfalla2 = notes.indexOf("ID FUENTE:");
    return iniciofalla2 === -1 ? 'No aclara Falla' : notes.substring(iniciofalla2, finfalla2).replace(/[\n\t]/g, '').trim();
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