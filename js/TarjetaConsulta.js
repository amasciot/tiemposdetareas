//Crea el boton en el menu lateral
function ModuloconsultaContratista(){
    sideBar = document.getElementById('sidebar');
    boton = document.createElement('button');
    boton.textContent = 'Consulta Ruta Actual';
    boton.setAttribute('onclick','contenedorPorContratista(),TecnicosActivos()');
    boton.setAttribute('name', 'Consulta_Ruta_Actual');
    boton.style.display='none';
    sideBar.appendChild(boton)
    }
  ModuloconsultaContratista()
/////////////////////////////////////////////////////////////////////////////////////

function contenedorPorContratista(){

 // Limpiar el contenedor principal antes de agregar nuevos datos
 let grid = document.getElementsByName("grid-tablas")[0];
 grid.innerHTML = ''; // Esto elimina todo el contenido previo del contenedor
 const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior

let contratistasUnicos = new Map();

// Iterar sobre el arreglo original y agregar solo nombres únicos
contratistasCorrectivo.forEach(contratista => {
if (!contratistasUnicos.has(contratista.Nombre)) {
    contratistasUnicos.set(contratista.Nombre, contratista);
    }
});
    
// Convertir el Map de vuelta a un array
let arrayContratistasUnicos = Array.from(contratistasUnicos.values());
    
// Iterar sobre los nombres unicos y crear los contenedores
arrayContratistasUnicos.forEach(contratista => {
 
    contratistadetalle = document.createElement('div')
    contratistadetalle.setAttribute("name",contratista.Nombre)
    //contratistadetalle.setAttribute("class","card")
    
    tituloContratista = document.createElement('p')
    tituloContratista.textContent = contratista.Nombre
    tituloContratista.setAttribute("name",`titulo${contratista.Nombre}`)
    tituloContratista.setAttribute("class","cardtitle")
    contratistadetalle.appendChild(tituloContratista)
    
    detalleDeZona = document.createElement('div')
    detalleDeZona.setAttribute("name",`Detalle: ${contratista.Nombre}`)
    //detalleDeZona.setAttribute("class","grid-item")    
    contratistadetalle.appendChild(detalleDeZona)
    



    let grid = document.getElementsByName("grid-tablas")[0]
    grid.appendChild(contratistadetalle)

    console.log(`Nombre: ${contratista.Nombre}, Zona: ${contratista.Zona}, Idexterno: ${contratista.Idexterno}, SubZona: ${contratista.SubZona}`);
});

}


function TarjetadeConsulta(recursos, actividades){
let contenedorContratista = document.getElementsByName(recursos[0].XR_contract)[0]

//Crear el DIV que sera la tarjeta
let tarjetaConsulta = document.createElement('div');
tarjetaConsulta.setAttribute("class","card")
tarjetaConsulta.setAttribute("name","tarjetaConsulta");

//Titulo de Tarjeta 
tituloTarjeta = document.createElement('h2')
//tituloTarjeta.textContent = recursos[0].zona
let subZonaBuscada = recursos[0].zona;
let contratista = contratistasCorrectivo.find(contratista => contratista.SubZona === subZonaBuscada);
if (contratista) {
    tituloTarjeta.textContent = contratista.Zona;
} else {
    if (recursos[0].zona===undefined){
        subZonaBuscada = recursos[1].zona;
        contratista = contratistasCorrectivo.find(contratista => contratista.SubZona === subZonaBuscada);
        tituloTarjeta.textContent = contratista.Zona
    }
}
//tituloTarjeta.setAttribute("class","cardtitle");
contenedorContratista.children[1].appendChild(tituloTarjeta)



///////////////////////////////////////////////////
// Crear tabla consulta////////////////////////////
///////////////////////////////////////////////////
tabladeEC = document.createElement('table')
tarjetaConsulta.appendChild(tabladeEC)

////////////////////////////////////////////////////

fila = document.createElement('tr')
tabladeEC.appendChild(fila)


// Contenedor estadisticas
detalleEstats = document.createElement('td')
fila.appendChild(detalleEstats)

//Crear el total de tecnicos 
tecnicostotalEC = document.createElement('p')
tecnicostotalEC.textContent = 'Tecnicos Activos: '+recursos.length
detalleEstats.appendChild(tecnicostotalEC)

//Crear el total de tareas 
actividadestotalEC = document.createElement('p')
actividadestotalEC.textContent = 'Tareas en Ruta: '+ actividades.Estados.pending
detalleEstats.appendChild(actividadestotalEC)

//Dias de trabajo a 2.5 actividades por tecnico 
mediaactividades = document.createElement('p')
let promedio = parseFloat(actividades.TotalActividades/recursos.length).toFixed(2)
let diasDeTrabajo = parseFloat(promedio/2.5).toFixed(2)
if (diasDeTrabajo >2.5){
mediaactividades.textContent = 'Agenda(dias): '+ diasDeTrabajo+'🔥';
}
else if(diasDeTrabajo >2){
    {mediaactividades.textContent = 'Agenda(dias): '+ diasDeTrabajo+'🔴'}
}
else if(diasDeTrabajo >1.5){
    {mediaactividades.textContent = 'Agenda(dias): '+ diasDeTrabajo+'🟠'}
}
else if(diasDeTrabajo >0.75){
    {mediaactividades.textContent = 'Agenda(dias): '+ diasDeTrabajo+'🟢'}
}
else if(diasDeTrabajo <0.75){
    {mediaactividades.textContent = 'Agenda(dias): '+ diasDeTrabajo+'✅'}
}
mediaactividades.setAttribute("class","mediaActividades")
detalleEstats.appendChild(mediaactividades)






/////////////////////////////////
//Contenedor Totales por estado//
/////////////////////////////////
detalleEstados = document.createElement('td');
detalleEstados.setAttribute("name","detalleEstados");
fila.appendChild(detalleEstados);

    //Pendientes:
    totalPending = document.createElement('p')
    if (actividades.Estados.pending === undefined){
        totalPending.textContent = '🟡 Pendientes: 0'
    }else{
        totalPending.textContent = '🟡 Pendientes: '+actividades.Estados.pending;
    }
    detalleEstados.appendChild(totalPending) 

    //En Ruta:
    totalEnroute = document.createElement('p')
    if (actividades.Estados.enroute === undefined){
        totalEnroute.textContent = '🟣 En Ruta: 0'
    }else{
        totalEnroute.textContent = '🟣 En Ruta: '+actividades.Estados.enroute;
    }
    detalleEstados.appendChild(totalEnroute)
    
    //Iniciados:
    totalStarted = document.createElement('p')
    if (actividades.Estados.started === undefined){
        totalStarted.textContent = '🟢 Iniciados: 0'
    }else{
        totalStarted.textContent = '🟢 Iniciados: '+actividades.Estados.started;
    }
    detalleEstados.appendChild(totalStarted)    

    //Completados:
    totalCompletados = document.createElement('p')
    if (actividades.Estados.completed === undefined){
        totalCompletados.textContent = '🔵 Completados: 0'
    }else{
    totalCompletados.textContent = '🔵 Completados: '+actividades.Estados.completed;
    }
    detalleEstados.appendChild(totalCompletados)  

    //Suspendidos:
    totalSuspended = document.createElement('p')
    if (actividades.Estados.suspended === undefined){
        totalSuspended.textContent = '🟠 Suspendidos: 0'
    }else{
        totalSuspended.textContent = '🟠 Suspendidos: '+actividades.Estados.suspended;
    }
    detalleEstados.appendChild(totalSuspended)

    //Cancelados:
    totalCancelled = document.createElement('p')
    if (actividades.Estados.cancelled === undefined){
        totalCancelled.textContent = '🔘 Cancelados: 0'
    }else{
        totalCancelled.textContent = '🔘 Cancelados: '+actividades.Estados.cancelled;
    }
    detalleEstados.appendChild(totalCancelled)

    //No Realizados:
    totalNotDone = document.createElement('p')
    if (actividades.Estados.notdone === undefined){
        totalNotDone.textContent = '🟤 No Realizado: 0'
    }else{
        totalNotDone.textContent = '🟤 No Realizado: '+actividades.Estados.notdone;
    }
    detalleEstados.appendChild(totalNotDone)




/////////////////////////POPUP////////////////////////
let popup = document.createElement('div')
popup.setAttribute('class','popup')

let popupContent = document.createElement('div')
popupContent.setAttribute('class','popup-content')
popup.appendChild(popupContent)

let spanClose = document.createElement('span');
spanClose.setAttribute('class', 'close-btn');
spanClose.setAttribute('onclick', 'closePopup()');
spanClose.innerHTML = '&times;';
popupContent.appendChild(spanClose);
/////////////////////////////
///Total tipo de tecnicos:///
/////////////////////////////

//////////////////////////////////
///Tabla de Tecnicos disponible///
//////////////////////////////////
// Crear la tabla
let TablaTecnicos = document.createElement('table');
TablaTecnicos.setAttribute('name', 'TablaTecnicos');
// Crear un cuerpo de tabla
let cuerpoTablaTecnicos = document.createElement('tbody');
//DATA FILLING:
for (i=0;i<recursos.length;i++){

        // Crear filas en el cuerpo de la tabla
        let filaTablaTecnicos = document.createElement('tr');
        //Crear las celdas
        let celda1TablaTecnicos = document.createElement('td');
        //Insertar Datos
        celda1TablaTecnicos.textContent = recursos[i].name;
        // Agregar las celdas a la fila
        filaTablaTecnicos.appendChild(celda1TablaTecnicos);
        // Agregar la fila al cuerpo de la tabla
        cuerpoTablaTecnicos.appendChild(filaTablaTecnicos);
}
// Agregar el cuerpo a la tabla
TablaTecnicos.appendChild(cuerpoTablaTecnicos);
//Agregar la tabla a la tarjeta
tarjetaConsulta.appendChild(TablaTecnicos)

////////////////////////////////////////////
/////Contador de tipificaciones/////////////
////////////////////////////////////////////
// Crear la tabla
let TablaTotalTipificaciones = document.createElement('table');
TablaTotalTipificaciones.setAttribute('name', 'TablaTotalTipificaciones');

// Crear el encabezado de la tabla
let encabezadoTabla = document.createElement('thead');
let filaEncabezado = document.createElement('tr');
let celdaEncabezado1 = document.createElement('th');
celdaEncabezado1.textContent = 'Tipificación';
let celdaEncabezado2 = document.createElement('th');
celdaEncabezado2.textContent = 'Cantidad';
filaEncabezado.appendChild(celdaEncabezado1);
filaEncabezado.appendChild(celdaEncabezado2);
encabezadoTabla.appendChild(filaEncabezado);
TablaTotalTipificaciones.appendChild(encabezadoTabla);

// Crear el cuerpo de la tabla
let cuerpoTotalTipificaciones = document.createElement('tbody');

// Rellenar la tabla con los datos de consultaLimpia.Tipificaciones
for (let tipificacion in actividades.Tipificaciones) {
    let filaTotalTipificaciones = document.createElement('tr');

    // Crear celdas para la tipificación y su contador
    //Celda de cantidad
    let celda2TotalTipificaciones = document.createElement('td');
    celda2TotalTipificaciones.setAttribute('name', 'b')
    celda2TotalTipificaciones.textContent = actividades.Tipificaciones[tipificacion];

    //Celda de Nombre/ID de tipificacion
    let celda1TotalTipificaciones = document.createElement('td');
    celda1TotalTipificaciones.setAttribute('name', 'a')

    for (let i = 0; i < tipificaciones.items.length; i++) {
        if (tipificaciones.items[i].label == tipificacion) {
            tipificacion = tipificaciones.items[i].translations[1].name
        }
        else if (tipificacion =='undefined') {
                tipificacion = 'Actividad generada'        
        };

    }
    celda1TotalTipificaciones.textContent = tipificacion;

    // Agregar las celdas a la fila
    filaTotalTipificaciones.appendChild(celda1TotalTipificaciones);
    filaTotalTipificaciones.appendChild(celda2TotalTipificaciones);

    // Agregar la fila al cuerpo de la tabla
    cuerpoTotalTipificaciones.appendChild(filaTotalTipificaciones);
}

// Agregar el cuerpo a la tabla
TablaTotalTipificaciones.appendChild(cuerpoTotalTipificaciones);

// Agregar la tabla al contenedor (tarjetaConsulta)
tarjetaConsulta.appendChild(TablaTotalTipificaciones);


//////////////////////////////////////////////////////
////////////////Fechas a futuro///////////////////////
//////////////////////////////////////////////////////


for (let i = 0; i < actividades.Detalle.length; i++) {
   if (actividades.Detalle[i].date == false) {
    console.log(actividades.Detalle[i].appNumber);
    console.log(actividades.Detalle[i].date);
    }
    
} 

//////////////////////////////////////////////////////
let botonPopup = document.createElement('button')
botonPopup.setAttribute('onclick','openPopup(this)')
botonPopup.innerText='Ver Detalles'
//tarjetaConsulta.appendChild(botonPopup)






//detalleDeZona.appendChild()
contenedorContratista.children[1].appendChild(tarjetaConsulta)

consultaLimpia.TotalActividades = 0;
consultaLimpia.Tipificaciones= {};
consultaLimpia.Detalle= [];

}