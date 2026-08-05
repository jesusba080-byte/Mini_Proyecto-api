const API_URL = "https://rickandmortyapi.com/api/character";
const ESTADOS_PERMITIDOS = ["Alive", "Dead", "unknown"];
const ESTADO_POR_DEFECTO = "unknown";

document.addEventListener("DOMContentLoaded", () => {
    init();
})

const init = () => {
    showData();
}

const crearElemento = (tag, { texto, clases = [], atributos = {} } = {}) => {
    const elemento = document.createElement(tag);

    if (texto !== undefined) elemento.innerText = texto;
    clases.forEach(clase => elemento.classList.add(clase));
    Object.entries(atributos).forEach(([nombre, valor]) => elemento.setAttribute(nombre, valor));

    return elemento;
}

const agregarHijos = (padre, hijos) => {
    hijos.forEach(hijo => padre.appendChild(hijo));
    return padre;
}

const alternarVisibilidad = (elemento, oculto) => {
    elemento.classList.toggle('hidden', oculto);
}

const consultaData = async () => {
    const respuesta = await fetch(API_URL);
    const data = await respuesta.json();
    const respuestaData = data.results;
    return respuestaData;
}

// vivo muerto o desconocido 
const claseEstado = (status) => {
    return ESTADOS_PERMITIDOS.includes(status) ? status : ESTADO_POR_DEFECTO;
}

const showData = async () => {
    const loader = document.querySelector('#loader');
    alternarVisibilidad(loader, false);
    const data = await consultaData();

    setTimeout(() => {
        data.forEach(element => {
            viewHTML(element.image, element.name, element.status, element.gender);
        });
        alternarVisibilidad(loader, true);
    }, 1000);
}

const viewHTML = (srcImage, name, status, genero) => {
    const div = document.querySelector('#div');
    const divCart = crearElemento("div", { clases: ['cart'] });

    agregarHijos(divCart, [
        crearElemento("img", { atributos: { src: srcImage } }),
        crearElemento("h1", { texto: name }),
        crearElemento("p", { texto: "Status: " + status, clases: [claseEstado(status)] }),
        crearElemento("p", { texto: "Genero: " + genero })
    ]);

    div.appendChild(divCart);
}
