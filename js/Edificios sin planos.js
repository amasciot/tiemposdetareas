//Crea el boton en el menu lateral
//boton_aside=array - con los names de los botones a mostrar//
//////////////////////////////////////////////////////////////
function ModuloEdificioSinPlano() {
    sideBar = document.getElementById('sidebar');
    boton = document.createElement('button');
    boton.textContent = 'Edificios S/Planos'
    boton.setAttribute('onclick', 'tareasDeEdificio()')
    boton.setAttribute('name', 'edificiosSinPlano')
    boton.style.display='none';
    sideBar.appendChild(boton)
};
ModuloEdificioSinPlano()
/////////////////////////////////////////////////////////////////////////////////////

function tareasDeEdificio() {
    const contenedorTabla = document.getElementsByName('contenedor-tablas')[0];
    contenedorTabla.innerHTML = ''; // Limpiar el contenido anterior
    
    let grid = document.getElementsByName("grid-tablas")[0];
    grid.innerHTML = '';
    NuevaConsultaRuta('USAC') // Devuelve la promesa de la función NuevaConsultaRuta
        .then(rutaRecursoHoyJSON => {
            //Selecciona y acumula los tickets de Edificio.
            for (let i = 0; i < rutaRecursoHoyJSON.items.length; i++) {
                for (let j = 0; j < tipificacionesEdificio.length; j++) {
                    // Verifica si el estado es "Pending"
                    if (
                        rutaRecursoHoyJSON.items[i].status === 'pending') {
                        // Compara la tipificación y, si coincide, agrega al array
                        if (rutaRecursoHoyJSON.items[i].XA_WorkSubType === tipificacionesEdificio[j].id) {
                            edificios.push(rutaRecursoHoyJSON.items[i]);
                        }
                    }
                }
            }
        })
        //Verifica los planos luego de llena el array
        .then(() => {
            verificacionPlanos(edificios)
        })
        .catch(error => {
            console.error("Error al obtener los datos:", error); // Mejora el manejo del error
            alert("Error al obtener los datos: " + error.message); // Muestra una alerta con el error
        });
}

//Funcion de verificacion de propiedad de planos

function verificacionPlanos(edificios) {
    //Contado de cantidades
    let cantidadDeEdificios = 0
    //Creacion del titulo con la cantidad de tickets sin planos  
    let tituloListado = document.createElement("h2");
    tituloListado.innerText = `${edificios.length} ordenes a verificar`;
    tituloListado.setAttribute('name', 'Titulo_Edificios_sin_Plano')
    let div = document.getElementsByName('grid-tablas')[0];
    div.appendChild(tituloListado)



    for (let i = 0; i < edificios.length; i++) {

        verActividad(edificios[i].activityId)
            .then(data => {
                if (typeof data.XA_Building_plan === 'undefined' && data.apptNumber !== undefined) {
                    console.log(`${rutaRecursoHoyJSON.items[i].XA_WorkSubType} sin Plano`);
                
                    // Creación de elementos HTML para visualización
                    let listado = document.createElement("p");
                    listado.setAttribute('name', 'Sin plano');
                    listado.innerText = `Numero de tarea:${data.apptNumber} - ID Actividad ${data.activityId}`;
                    div.appendChild(listado);
                
                    // Incrementar la cantidad
                    cantidadDeEdificios += 1;
                    subtituloListado.innerText = `de un total de ${cantidadDeEdificios} ordenes sin plano`;

                }
                

            })

    }

    //Creacion
    let subtituloListado = document.createElement("p");
    subtituloListado.innerText = `de un total de ${cantidadDeEdificios} ordenes sin plano`;
    let tituloPadre = document.getElementsByName('Titulo_Edificios_sin_Plano')[0]
    tituloPadre.appendChild(subtituloListado)

}
