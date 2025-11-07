// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'VFA Check';
    button.setAttribute('onclick', 'srrCheck("USAC")');
    button.setAttribute('name', 'srrCheck');
    button.style.display = 'block'; // Mostrar el botón
    sideBar.appendChild(button);
}

// Llama a createButton para agregar el botón al cargar la página
createButton();

// Función para realizar la consulta VFF
async function srrCheck(ID) {
    try {
        const hoy = new Date().toISOString().split('T')[0]; // Fecha actual
        const fechaFutura = new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]; // Fecha futura (30 días)
        
        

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

        if (data.items.length > 999) {
            console.log("Consulta excede los 1000");
        } else {
            console.log("Consulta < 1000 (OK!)");
        }

        srrtableFilter(data); // Filtrar y mostrar los datos en la tabla
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

// Función para filtrar y mostrar los resultados en una tabla
function srrtableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar la tabla antes de agregar nuevos datos
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const contadorCont = document.createElement('div');
    const cantidadCont = document.createElement('table');
    const cantidadsrr = document.createElement('td');
    const valoresCont = document.createElement('td');

    cantidadsrr.innerText = 0;
    valoresCont.innerText = 'Services Pendientes, En ruta e Iniciadas';
    cantidadCont.appendChild(cantidadsrr);
    cantidadCont.appendChild(valoresCont);
    contadorCont.appendChild(cantidadCont);
    grid.appendChild(contadorCont);

    const tablesrr = document.createElement('table');

    actividades.items.forEach(item => {
        if ((item.XA_WorkSubType === '4009') && ['pending', 'enroute', 'started','suspended'].includes(item.status)) {
            const tr = document.createElement('tr');
            const srr = extraerFormato(item.XA_Activity_Notes);
            const macAddresses = extractMAC(item.XA_Activity_Notes); // Extraer direcciones MAC
            const relevancia = item.XA_Node || '-';

            const tdapptNumber = createTableCell(item.apptNumber);
            const tdXA_contract_activity = createTableCell(item.XA_contract_activity);
            const tdstatus = createTableCell(item.status);
            const tdsrr = createTableCell(srr);
            const tdrel_ord = createTableCell(relevancia);
            const tdMAC = createTableCell(macAddresses); // Celda para direcciones MAC

            tr.appendChild(tdapptNumber);
            tr.appendChild(tdstatus);
            tr.appendChild(tdsrr);
            tr.appendChild(tdXA_contract_activity);
            tr.appendChild(tdrel_ord);
            tr.appendChild(tdMAC); // Agregar celda de direcciones MAC

            cantidadsrr.innerText = parseInt(cantidadsrr.innerText) + 1;
            tablesrr.appendChild(tr);
        }
    });

    grid.appendChild(tablesrr);
}

// Función para extraer la falla de las notas

function extraerFormato(texto) {
    // Expresión regular para el formato deseado
    const regex = /[A-Za-z]{2}-[A-Za-z]{2}\d{1,3}/;
    
    // Buscar coincidencias en el texto
    const resultado = texto.match(regex);
    
    // Devolver el resultado o null si no hay coincidencias
    return resultado ? resultado[0] : null;
}



// Función para extraer direcciones MAC de un texto
function extractMAC(notes) {
    // Expresión regular para detectar direcciones MAC (12 caracteres hexadecimales)
    const macRegex = /([0-9a-fA-F]{12})/g;
    const matches = notes.match(macRegex);

    // Si no se encuentran direcciones MAC, devolver un mensaje
    if (!matches) {
        return 'No se encontraron direcciones MAC';
    }

    // Devolver las direcciones MAC encontradas, unidas por comas
    return matches.join(', ');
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