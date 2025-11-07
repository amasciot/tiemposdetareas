//Consulta que se ejecuta al iniciar el INDEX para hacer la carga de los nombres para todas las tipificaciones

//////////////////////////////////////////////////////////////
///////Mostrar Botones////////////////////////////////////////
//boton_aside=array - con los names de los botones a mostrar//
//////////////////////////////////////////////////////////////
function boton_display() {
  for (let i = 0; i < boton_aside.length; i++) {
      // Obtén los elementos con el nombre especificado
      let botones = document.getElementsByName(boton_aside[i]);
      
      // Itera sobre todos los elementos encontrados
      for (let j = 0; j < botones.length; j++) {
          botones[j].style.display = ''; // Cambia el estilo a cada elemento
      }
  }
}




let tipificaciones = {totalResults:0,
                        items:[],
                        resultsCheck:0
}

function tipificacionesOffset() {
     return new Promise((resolve, reject) => {
      var URLTipificaciones = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscMetadata/v1/properties/XA_WorkSubType/enumerationList?offset=${tipificaciones.resultsCheck}`;
      fetch(URLTipificaciones, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Authorization': 'Basic ' + btoa(usernameConsultas + ':' + passwordConsultas)
        }
      })
        .then(response => response.json())
        .then(data => {
            for (let index = 0; index < data.items.length; index++) {
                tipificaciones.items.push(data.items[index]);;                             
            }
            tipificaciones.totalResults = data.totalResults
            tipificaciones.resultsCheck = tipificaciones.resultsCheck+data.items.length
          resolve(tipificaciones);
        })
        .catch(error => {
          console.error(error);
          reject(error);
        });
    });

  };



async function obtenerTipificaciones() {
    while (tipificaciones.items.length < tipificaciones.totalResults || tipificaciones.resultsCheck === 0) {
        try {
            await tipificacionesOffset(); // Ejecuta la consulta con el offset actual
            console.log(`Progreso: ${tipificaciones.items.length} / ${tipificaciones.totalResults}`);
        } catch (error) {
            console.error('Error al obtener las tipificaciones:', error);
            break; // Detenemos el bucle si ocurre un error
        }
    }

    if (tipificaciones.items.length === tipificaciones.totalResults) {
        console.log('Todas las tipificaciones cargadas:', tipificaciones.items.length);
        indicadorTipificaciones()
        boton_display()

      } else {
        console.error('La carga no pudo completarse.');
    }
}


//////////////////////////////////////////
////Indicador de tipificaciones HTML /////
//////////////////////////////////////////

function indicadorTipificaciones() {
    let indicadorTipificaciones = document.createElement('p');
    let indicador = tipificaciones.items.length;
    if (indicador<tipificaciones.totalResults) {
      indicadorTipificaciones.innerText = `Tipificaciones cargadas 🔴: ${tipificaciones.items.length}`;  
    } else {
      indicadorTipificaciones.innerText = `Tipificaciones cargadas 🟢: ${tipificaciones.items.length}`;

    }
    
    // Corrección: Asegúrate de obtener un solo elemento
    let bodyHTML = document.getElementsByTagName('body')[0];
    
    if (bodyHTML) {
      bodyHTML.prepend(indicadorTipificaciones);
    } else {
        console.error('No se pudo agregar el indicador al Body del DOM');
    }
}

////////////////////////////////
////Limpiar Tipificaciones /////
////////////////////////////////
function limpiezaDeTipificaciones (data){
  for (let i = 0; i < data.items.length; i++) {
    const tipificacion = data.items[i].XA_WorkSubType;
    for (let j = 0; j < tipificaciones.items.length; j++) {
      const element = array[j];
      
    }
    if (obj.Estados[estado]) {
        obj.Estados[estado]++;
    } else {
        obj.Estados[estado] = 1;
    }
}

};


function propiedadValue(property, index) {
  return new Promise((resolve, reject) => {
   var URLpropiedad = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscMetadata/v1/properties/${property}/enumerationList`;
   fetch(URLpropiedad, {
     method: 'GET',
     headers: {
       'Accept': 'application/json',
       'Authorization': 'Basic ' + btoa(usernameConsultas + ':' + passwordConsultas)
     }
   })
     .then(response => response.json())
     .then(data => {
        let propiedad = data 
        for (let i = 0; i < data.items.length; i++) {
          if (data.items[i].label === index) {
            index = data.items[i].translations[1].name
            console.log(data.items[i].translations[1].name)
          }


        }
        console.log(propiedad)
         resolve(propiedad);
     })
     .catch(error => {
       console.error(error);
       reject(error);
     });
 });

};


///////
//RUN//
///////
obtenerTipificaciones()