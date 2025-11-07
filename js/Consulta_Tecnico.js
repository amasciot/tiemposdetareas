//No se usa
//Crea el boton en el menu lateral
function ModuloconsultaDeTecnico() {
    sideBar = document.getElementById('sidebar');
    boton = document.createElement('button');
    boton.textContent = 'Consulta de Recurso/EC/Grupo'
    boton.setAttribute('onclick', 'contenedorTecnicoRecurso(),LimpiarConsulta("USAC")')
    boton.setAttribute('name', 'Consulta_Tecnico')
    boton.style.display='none';

    sideBar.appendChild(boton)

}
ModuloconsultaDeTecnico()

function contenedorTecnicoRecurso() {
    elemento = document.createElement('div')

    contratistadetalle = document.createElement('p')
    contratistadetalle.setAttribute("name", 'contenedorRecurso')
    contratistadetalle.textContent = 'Consulta por ID'
    contratistadetalle.setAttribute("class", "cardtitle")
    elemento.appendChild(contratistadetalle)

    let grid = document.getElementsByName("grid-tablas")[0]
    grid.appendChild(elemento)
};

function consultaTecnicoRecurso(ID){
    LimpiarConsulta(ID)
        .then((result) => {
            coso = document.createElement('p')
            console.log('coso creado')
            coso.textContent(result)
            elemento.appendChild(coso)

        }).catch((err) => {

        });
};


