const date = new Date();
const hoy = date.toISOString().split('T')[0]; // Formato YYYY-MM-DD

// Sumar 30 días
date.setDate(date.getDate() + 30);
const fechaFutura = date.toISOString().split('T')[0];

let consultaLimpia = {
    TotalActividades: 0,
    Tipificaciones: {},
    Detalle: [],
    Estados: {}
};

function convertirAFecha(codigo) {
    // Extraer los primeros 6 dígitos del código
    const digitos = codigo.substring(0, 6);

    // Separar día, mes y año
    const año = parseInt(digitos.substring(0, 2), 10); // Primeros 2 dígitos
    const mes = parseInt(digitos.substring(2, 4), 10); // Siguientes 2 dígitos
    const dia = parseInt(digitos.substring(4, 6), 10); // Últimos 2 dígitos

    // Ajustar el año para el siglo XXI (asumiendo que 25 es 2025)
    const añoCompleto = 2000 + año;

    // Formatear la fecha en YYYY-MM-DD
    const fechaFormateada = `${añoCompleto}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;

    return fechaFormateada;
}
////////////////////////////////////////////////////////////////////////////////

async function verActividad(ID) {
    const urlActividad = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/${ID}`;
    try {
        const response = await fetch(urlActividad, {
            method: 'GET',
            headers: {
                'Authorization': 'Basic ' + btoa(`${usernameConsultas}:${passwordConsultas}`),
                'Accept': 'application/json'
            }
        });
        return await response.json();
    } catch (error) {
        console.error("Error en verActividad:", error);
        throw error;
    }
}

////////////////////////////////////////////////////////////////////////////////

async function NuevaConsultaRuta(ID) {
    const queryParamsRecursos = new URLSearchParams({
        dateFrom: hoy,
        dateTo: fechaFutura,
        resources: ID,
        fields: 'XA_Node,XA_contract_activity,status,apptNumber,XA_WorkSubType,XA_resource_name,date,activityId,XA_Activity_Notes,DISPATCHER_COMMENTS,rel_ord'
    });

    const urlRecurso = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/activities/?${queryParamsRecursos.toString()}`;

    try {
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

        return data;
    } catch (error) {
        console.error("Error en NuevaConsultaRuta:", error);
        alert(error);
        throw error;
    }
}

////////////////////////////////////////////////////////////////////////////////

async function LimpiarConsulta(ID) {
    try {
        const rutaRecursoHoyJSON = await NuevaConsultaRuta(ID);

        consultaLimpia.TotalActividades = rutaRecursoHoyJSON.items.length;
        consultaLimpia.Detalle = rutaRecursoHoyJSON.items;

        // Conteo de tipificaciones y estados
        rutaRecursoHoyJSON.items.forEach(item => {
            if (item.status === 'pending') {
                consultaLimpia.Tipificaciones[item.XA_WorkSubType] = (consultaLimpia.Tipificaciones[item.XA_WorkSubType] || 0) + 1;
            }

            if (item.apptNumber !== undefined) {
                consultaLimpia.Estados[item.status] = (consultaLimpia.Estados[item.status] || 0) + 1;
            }
        });

        console.log(consultaLimpia);
        return consultaLimpia;
    } catch (error) {
        console.error("Error en LimpiarConsulta:", error);
        alert(error);
        throw error;
    }
}

////////////////////////////////////////////////////////////////////////////////

function limpiezaDeEstados(obj) {
    obj.Estados = {};

    // Eliminar duplicados basados en reglas de estado
    obj.items = obj.items.filter((item, i, arr) => {
        const duplicado = arr.find((other, j) => j !== i && other.apptNumber === item.apptNumber);
        if (!duplicado) return true;

        const estadosOrdenados = ["pending", "enroute", "started", "suspended", "completed", "notdone", "cancelled"];
        const estadoItem = estadosOrdenados.indexOf(item.status);
        const estadoDuplicado = estadosOrdenados.indexOf(duplicado.status);

        return estadoItem >= estadoDuplicado;
    });

    // Conteo de estados
    obj.items.forEach(item => {
        obj.Estados[item.status] = (obj.Estados[item.status] || 0) + 1;
    });
}
