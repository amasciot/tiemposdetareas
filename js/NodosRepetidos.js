// Crea el botón en el menú lateral
function ModuloNodosRepetidos() {
    const sideBar = document.getElementById('sidebar');
    const boton = document.createElement('button');
    boton.textContent = 'Nodos Tareas > 1 (USAC)';
    boton.setAttribute('onclick', 'nodosRepetidos("USAC")');
    boton.setAttribute('name', 'Nodos_Repetidos');
    boton.style.display = 'none';
    sideBar.appendChild(boton);
}
ModuloNodosRepetidos();

// Función principal para buscar nodos repetidos
function nodosRepetidos(ID) {
    let grid = document.getElementsByName("grid-tablas")[0];
    grid.innerHTML = '';

    NuevaConsultaRuta(ID)
        .then(data => {
            // Creo un array para almacenar nodos repetidos
            let NodosRepetidos = [];

            // Iterar sobre el listado de "ITEMS"
            for (let i = 0; i < data.items.length; i++) {
                // Iterar nuevamente para comparar
                for (let j = i + 1; j < data.items.length; j++) {
                    // Si Nodo es igual, el estado es distinto a 'completed' y el número de ticket es distinto
                    if (
                        data.items[i].XA_Node === data.items[j].XA_Node &&
                        data.items[i].apptNumber !== data.items[j].apptNumber &&
                        !(data.items[i].status === 'completed' || data.items[i].status === 'cancelled') &&
                        !(data.items[j].status === 'completed' || data.items[j].status === 'cancelled')
                    ) {
                        // Buscar si el nodo ya está en NodosRepetidos
                        let nodoExistente = NodosRepetidos.find(nodo => nodo.nodo === data.items[i].XA_Node);

                        if (!nodoExistente) {
                            // Si el nodo no existe, lo agregamos con sus tickets
                            nodoExistente = { nodo: data.items[i].XA_Node, tickets: [] };
                            NodosRepetidos.push(nodoExistente);
                        }

                        // Agregar los números de ticket si no están ya en el array
                        if (!nodoExistente.tickets.includes(data.items[i].apptNumber)) {
                            nodoExistente.tickets.push(data.items[i].apptNumber);
                        }
                        if (!nodoExistente.tickets.includes(data.items[j].apptNumber)) {
                            nodoExistente.tickets.push(data.items[j].apptNumber);
                        }

                        // Eliminar el elemento J
                        data.items.splice(j, 1);

                        // Ajustar el índice j para evitar saltar elementos
                        j--;

                        console.log(`Nodo duplicado: ${data.items[i].apptNumber} estado: ${data.items[i].status} y ${data.items[j].apptNumber} estado: ${data.items[j].status}, Nodo: ${data.items[i].XA_Node}`);
                    }
                }
            }

            // Mostrar los nodos repetidos y sus tickets
            console.log(NodosRepetidos);

            // Mostrar el nodo y los números de ticket en el body del documento
            let grid = document.getElementsByName("grid-tablas")[0];

            // Iterar sobre NodosRepetidos para generar el contenido HTML
            for (let i = 0; i < NodosRepetidos.length; i++) {
                // Crear una tabla para cada nodo
                let tabla = document.createElement('table');
                let encabezado = document.createElement('tr');
                let th = document.createElement('th');
                th.textContent = NodosRepetidos[i].nodo; // Título del nodo
                encabezado.appendChild(th);
                tabla.appendChild(encabezado);

                // Agregar los tickets correspondientes al nodo en filas
                for (let j = 0; j < NodosRepetidos[i].tickets.length; j++) {
                    let fila = document.createElement('tr');
                    let td = document.createElement('td');
                    td.textContent = NodosRepetidos[i].tickets[j]; // Número de ticket
                    td.setAttribute('title', NodosRepetidos[i].tickets[j]); // Hint
                    fila.appendChild(td);
                    tabla.appendChild(fila);
                }

                // Agregar la tabla al body del documento
                grid.appendChild(tabla);
            }

            // Crear y agregar botón para descargar el archivo CSV
            const downloadButton = document.createElement('button');
            downloadButton.textContent = 'Descargar CSV';
            downloadButton.addEventListener('click', () => {
                const csvData = convertNodosRepetidosToCSV(NodosRepetidos); // Convertir datos a CSV
                downloadNodosRepetidosCSV(csvData, 'nodos_repetidos.csv'); // Descargar CSV
            });
            grid.appendChild(downloadButton);
        })
        .catch(error => {
            // Manejar errores en la consulta
            console.error('Error al consultar recursos:', error);
        });
}

// Función para convertir los nodos repetidos a CSV
function convertNodosRepetidosToCSV(NodosRepetidos) {
    let csvContent = "Nodo,Tickets\n"; // Encabezado del CSV

    // Recorrer los nodos repetidos
    NodosRepetidos.forEach(nodo => {
        const tickets = nodo.tickets.join('; '); // Unir los tickets con un separador
        csvContent += `${nodo.nodo},${tickets}\n`; // Agregar fila al CSV
    });

    return csvContent;
}

// Función para descargar el CSV
function downloadNodosRepetidosCSV(csvData, filename) {
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}