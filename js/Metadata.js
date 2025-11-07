//Propiedades:
//
 

    /// tipificacionesJSON y listaTipificaciones => se obtiene en codTrabajados()
    /// Son las referencias para los codigos de tipificacion
    var tipificacionesJSON= [];
    var listaTipificaciones = [];

    /// "getTipificaciones" : Obtiene las tipificaciones, funciona junto con "TipificacionesAppend" ya que la 
    /// consulta solo trae 100 resultados
    function getTipificaciones() {
        var queryParamsTipificaciones = new URLSearchParams();
        queryParamsTipificaciones.append('offset', 0); // Asegurate de empezar desde el offset 0
    
        var urlTipificaciones = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/rest/ofscMetadata/v1/properties/XA_WorkSubType/enumerationList?${queryParamsTipificaciones.toString()}`;
        console.log('getTipificaciones en ejecución');
        fetch(urlTipificaciones, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Basic ' + btoa(usernameConsultas + ':' + passwordConsultas)
            }
        })
        .then(response => response.json())
        .then(data => {
            tipificacionesJSON = data;
            console.log(tipificacionesJSON);
            console.log("Creación 'tipificacionesJSON' OK");
        })
        .then(() => {
            tipificacionesAppend(tipificacionesJSON);
        })
        .then(() => {
            listaTipificaciones = Array.from(tipificacionesJSON.items);
            console.log("Consulta de tipificaciones OK");
            console.log('getTipificaciones Fin');
        })
        .catch(error => {
            console.error(error);
        });
    }
function tipificacionesAppend (objetoTipificaciones){
            for (var i = 100;i < 400; i+=100) {
                            var queryParamsTipificaciones = new URLSearchParams();
                            queryParamsTipificaciones.append('offset',i); 
    
                            var urlTipificaciones = `https://telecentro.fs.ocs.oraclecloud.com/rest/ofscCore/v1/rest/ofscMetadata/v1/properties/XA_WorkSubType/enumerationList?${queryParamsTipificaciones.toString()}`;
                            fetch(urlTipificaciones, {
                            method: 'GET',
                            headers: {
                                'Accept': 'application/json',
                                'Authorization': 'Basic ' + btoa(usernameConsultas + ':' + passwordConsultas)
                                }
                            })
                            .then(response => response.json())
                            .then(data => {
                                    var addTipificaciones;
                                    addTipificaciones = data;
                                    console.log(addTipificaciones.items)
                                    for (j=1;j in addTipificaciones.items;j++){
                                    objetoTipificacionesExtra = objetoTipificaciones.items.length+j
                                    objetoTipificaciones.items[objetoTipificacionesExtra]= addTipificaciones.items[j]
                                    }
                                    console.log("Append tipificaciones OK")
                                })
                }
    
        }