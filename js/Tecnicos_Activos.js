

//VerRecursosHijo > PROMESA de consulta que permite ver los recursos hijos
function TecnicosActivos() {
  consultas.TecnicosActivos = true;
  let nombresUnicos = [...new Set(contratistasCorrectivo.map(contratista => contratista.Nombre))];
  for (i = 0; i < nombresUnicos.length; i++) {
    console.log(nombresUnicos[i])
  };



  for (i = 0; i < contratistasCorrectivo.length; i++) {
    CrearNuevaConsulta(contratistasCorrectivo[i].Idexterno)
      .then(tecnicosJSON => {
        for (let i = 0; i < tecnicosJSON.items.length; i++) {
          console.log(tecnicosJSON.items[i])

          VerTecnicosActivos(tecnicosJSON.items[i].resourceId)
        }
      });
  }

}

function CrearNuevaConsulta(ID) {
  return new Promise((resolve, reject) => {
    var RecursosHijos = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/resources/${ID}/children`;
    fetch(RecursosHijos, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Basic ' + btoa(usernameConsultas + ':' + passwordConsultas)
      }
    })
      .then(response => response.json())
      .then(data => {
        var tecnicosJSON = data;
        resolve(tecnicosJSON);
      })
      .catch(error => {
        console.error(error);
        reject(error);
      });
  })
};
//Muestra los tecnicos activos. Funciona con la promesa de los recursos hijos
//Crea una tabla junto con script "Table-VerTecnicosActivos"
function VerTecnicosActivos(ID) {
  let TecnicosActivosArray = []
  CrearNuevaConsulta(ID)
    .then(tecnicosJSON => {

      for (let i = 0; i < tecnicosJSON.items.length; i++) {
        if (tecnicosJSON.items[i].status === "active") {
          tecnicosJSON.items[i].zona = ID;
          TecnicosActivosArray.push(tecnicosJSON.items[i])

        };

      };

      console.log(TecnicosActivosArray);
      LimpiarConsulta(ID)
        .then(consultaLimpia => (
          TarjetadeConsulta(TecnicosActivosArray, consultaLimpia)
        )
        );
      return TecnicosActivosArray, consultaLimpia;
    }

    )
    .catch(error => {
      console.error('Error:', error);
    });
};

// ConsultaTecnico(), funciona dentro de ModuloconsultaDeTecnico, trayendo todos los tecnicos que tiene la EC
function ConsultaTecnico(ID) {
  let consultatecnicos = []
  CrearNuevaConsulta(ID)
    .then(tecnicosJSON => {

      for (let i = 0; i < tecnicosJSON.items.length; i++) {
        if (tecnicosJSON.items[i].status === "active") {
          tecnicosJSON.items[i].zona = ID;
          consultatecnicos.push(tecnicosJSON.items[i])

        };

      };

      console.log(consultatecnicos);
      return consultatecnicos;
    }

    )
    .catch(error => {
      console.error('Error:', error);
    });
};