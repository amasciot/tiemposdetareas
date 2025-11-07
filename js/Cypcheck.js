// Crea el botón en el menú lateral
function createButton() {
    const sideBar = document.getElementById('sidebar');
    const button = document.createElement('button');
    button.textContent = 'CyP Check';
    button.setAttribute('onclick', 'cypCheck("400")');
    button.setAttribute('name', 'cypCheck');
    button.style.display = 'none';
    sideBar.appendChild(button);
}

createButton();

// Función para realizar la consulta 
async function cypCheck(ID) {
    try {
        // Calcular fechas
        const hoy = new Date().toISOString().split('T')[0]; // Fecha actual en formato YYYY-MM-DD
        const fechaFutura = new Date();
        fechaFutura.setDate(fechaFutura.getDate() + 30); // 30 días en el futuro
        const fechaFuturaFormateada = fechaFutura.toISOString().split('T')[0];

        const queryParamsRecursos = new URLSearchParams({
            dateFrom: hoy,
            dateTo: fechaFuturaFormateada,
            resources: ID,
            fields: 'XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord,closure_notes'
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

        // Mostrar todas las tareas sin filtrar para depuración
        console.log("Todas las tareas (sin filtrar):", data.items);

        // Filtrar y mostrar las tareas
        cyptableFilter(data);
        return data;
    } catch (error) {
        alert(error);
        throw error;
    }
}

function cyptableFilter(actividades) {
    const grid = document.getElementsByName('grid-tablas')[0];
    grid.innerHTML = ''; // Limpiar el contenido anterior antes de agregar nuevos datos
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

    const contadorCont = document.createElement('div');
    const cantidadCont = document.createElement('table');
    const cantidadcyp = document.createElement('td');
    const valoresCont = document.createElement('td');

    cantidadcyp.innerText = 0;
    valoresCont.innerText = 'Ot con posibles tareas asociadas, En ruta, Iniciadas y Suspendidas';
    cantidadCont.appendChild(cantidadcyp);
    cantidadCont.appendChild(valoresCont);
    contadorCont.appendChild(cantidadCont);
    grid.appendChild(contadorCont);

    const tablecyp = document.createElement('table');

    // Crear encabezados de la tabla
    const headerRow = document.createElement('tr');
    ["N° Orden", "Estado", "Falla ", "Expresiones ", "Expresiones ", "Contratista", "Prioridad"].forEach(text => {
        const th = document.createElement('th');
        th.textContent = text;
        headerRow.appendChild(th);
    });
    tablecyp.appendChild(headerRow);

    actividades.items.forEach(item => {
        // Filtro por estado: pending, enroute, started, suspended
        if (['pending', 'enroute', 'started', 'suspended'].includes(item.status)) {
            const expresionesDespachador = extraerExpresionesFormato(item.DISPATCHER_COMMENTS);
            const expresionesCierre = extraerExpresionesFormato(item.closure_notes);
            const expresionesActividad = extraerExpresionesFormato(item.XA_Activity_Notes);

            // Verificar si hay expresiones en alguno de los campos
            if (expresionesDespachador || expresionesCierre || expresionesActividad) {
                const tr = document.createElement('tr');
                const relevancia = item.rel_ord || ' - ';

                const tdapptNumber = createTableCell(item.apptNumber);
                const tdstatus = createTableCell(item.status);
                const tdfallacyp = createTableCell(expresionesCierre); // Falla en notas de cierre
                const tdexpDespachador = createTableCell(expresionesDespachador); // Expresiones en despachador
                const tdexpActividad = createTableCell(expresionesActividad); // Expresiones en notas de actividad
                const tdContratista = createTableCell(item.XA_contract_activity || 'No disponible'); // Contratista (campo corregido)
                const tdrel_ord = createTableCell(relevancia);

                tr.appendChild(tdapptNumber);
                tr.appendChild(tdstatus);
                tr.appendChild(tdfallacyp);
                tr.appendChild(tdexpDespachador);
                tr.appendChild(tdexpActividad);
                tr.appendChild(tdContratista);
                tr.appendChild(tdrel_ord);

                cantidadcyp.innerText = parseInt(cantidadcyp.innerText) + 1;
                tablecyp.appendChild(tr);
            }
        }
    });

    grid.appendChild(tablecyp);
}

function extraerExpresionesFormato(notes) {
    if (!notes || typeof notes !== 'string') return '';
    const textoLimpio = notes.replace(/\s+/g, ' ').trim();
    const regex = /\b\d{6}(RCP|CTR)?\d{5}\b/g;
    const matches = textoLimpio.match(regex);
    return matches ? matches.join(', ') : '';
}

function extractsrr(notes) {
    const iniciosrr = notes.indexOf("AP de referencia ") + 900;
    const finsrr = notes.indexOf("CMM ");
    return iniciosrr === -1 ? 'No aclara Falla' : notes.substring(iniciosrr, finsrr).replace(/[\n\t]/g, '').trim();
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