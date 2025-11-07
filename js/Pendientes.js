//Filtra por capa para el reporte de pendientes
//El parametro "actividades" corresponde a "rutaRecursoHoyJSON" - actividades.js
//El parametro ID corresponde al ID de "NuevaConsulta" - actividades.js
function pendientesPorContratista(actividades, ID,tipoContratista) {
    // Itero sobre los contratistas
    for (let c = 0; c < tipoContratista.length; c++) {
        if (tipoContratista[c].Idexterno === ID) {
            // Inicializo las capas para este contratista
            tipoContratista[c].pendientePorCapa = JSON.parse(JSON.stringify(capas)); // Hacer una copia profunda
            
            for (let i = 0; i < actividades.Detalle.length; i++) {
                // Verifico que el estado sea 'pending' o 'started'
                if (actividades.Detalle[i].status === 'pending' || actividades.Detalle[i].status === 'started') {
                    // Itero sobre las capas de RED
                    for (let j = 0; j < tipoContratista[c].pendientePorCapa.length; j++) {
                        // Itero sobre las tipificaciones de cada capa
                        for (let k = 0; k < tipoContratista[c].pendientePorCapa[j].tipificaciones.length; k++) {
                            if (tipoContratista[c].pendientePorCapa[j].tipificaciones[k].id === actividades.Detalle[i].XA_WorkSubType) {
                                // Incremento las cantidades
                                if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].Cantidad) {
                                    tipoContratista[c].pendientePorCapa[j].tipificaciones[k].Cantidad = 0;
                                }
                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].Cantidad += 1;

                                if (!tipoContratista[c].pendientePorCapa[j].Cantidad) {
                                    tipoContratista[c].pendientePorCapa[j].Cantidad = 0;
                                }
                                tipoContratista[c].pendientePorCapa[j].Cantidad += 1;

                                // Verifico el backlog
                                if (actividades.Detalle[i].apptNumber) {
                                    const daysElapsed = Math.floor((new Date() - new Date(2000 + 
                                        parseInt(actividades.Detalle[i].apptNumber.slice(0, 2)), 
                                        parseInt(actividades.Detalle[i].apptNumber.slice(2, 4)) - 1, 
                                        parseInt(actividades.Detalle[i].apptNumber.slice(4, 6)))) / (1000 * 60 * 60 * 24));

                                    // Verifico el backlog
                                    if (actividades.Detalle[i].apptNumber) {
                                        const daysElapsed = Math.floor((new Date() - new Date(2000 +
                                            parseInt(actividades.Detalle[i].apptNumber.slice(0, 2)),
                                            parseInt(actividades.Detalle[i].apptNumber.slice(2, 4)) - 1,
                                            parseInt(actividades.Detalle[i].apptNumber.slice(4, 6)))) / (1000 * 60 * 60 * 24));

                                        if (daysElapsed === 1) {
                                            if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog = [{ b1: 0 }];
                                            } else if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[0]) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[0] = { b1: 0 };
                                            }
                                            tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[0].b1 += 1;
                                        }
                                        if (daysElapsed === 2) {
                                            if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog = [{}, { b2: 0 }];
                                            } else if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[1]) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[1] = { b2: 0 };
                                            }
                                            tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[1].b2 += 1;
                                        }
                                        if (daysElapsed === 3) {
                                            if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog = [{}, {}, { b3: 0 }];
                                            } else if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[2]) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[2] = { b3: 0 };
                                            }
                                            tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[2].b3 += 1;
                                        }
                                        if (daysElapsed > 3) {
                                            if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog = [{}, {}, {}, { backlog: 0 }];
                                            } else if (!tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[3]) {
                                                tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[3] = { backlog: 0 };
                                            }
                                            tipoContratista[c].pendientePorCapa[j].tipificaciones[k].backlog[3].backlog += 1;
                                        }
                                    }


                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
