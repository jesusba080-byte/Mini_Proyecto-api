const API_URL = "https://rickandmortyapi.com/api/character";

document.addEventListener("DOMContentLoaded", () => {
    init();
})

const init = () => {
    showData().catch((error) => {
        console.error("Error inesperado al iniciar la aplicacion:", error);
        mostrarError(error.message || "Ocurrio un error inesperado al cargar los personajes.");
    });
}

const consultaData = async () => {
    let respuesta;

    try {
        respuesta = await fetch(API_URL);
    } catch (error) {
        throw new Error("No se pudo conectar con la API de Rick and Morty.", { cause: error });
    }

    if (!respuesta.ok) {
        throw new Error(`La API respondio con el estado ${respuesta.status} (${respuesta.statusText}).`);
    }

    let data;

    try {
        data = await respuesta.json();
    } catch (error) {
        throw new Error("La respuesta de la API no es un JSON valido.", { cause: error });
    }

    if (!data || !Array.isArray(data.results)) {
        throw new Error("La respuesta de la API no contiene la lista de personajes esperada.");
    }

    return data.results;
}

// vivo muerto o desconocido 
const validarEstado = (p, status) => {
    const allowed = ["Alive", "Dead", "unknown"];
    allowed.includes(status) ? p.classList.add(status) : p.classList.add("unknown");
}

const mostrarError = (mensaje) => {
    const errorBox = document.querySelector('#error');

    if (!errorBox) {
        return;
    }

    errorBox.innerText = mensaje;
    errorBox.classList.remove('hidden');
}

const ocultarError = () => {
    const errorBox = document.querySelector('#error');

    if (!errorBox) {
        return;
    }

    errorBox.innerText = "";
    errorBox.classList.add('hidden');
}

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const showData = async () => {
    const loader = document.querySelector('#loader');

    if (!loader) {
        throw new Error("No se encontro el elemento #loader en el documento.");
    }

    ocultarError();
    loader.classList.remove('hidden');

    try {
        const data = await consultaData();
        await esperar(1000);

        data.forEach(element => {
            viewHTML(element.image, element.name, element.status, element.gender);
        });
    } catch (error) {
        console.error("Error al cargar los personajes:", error);
        mostrarError(error.message);
    } finally {
        loader.classList.add('hidden');
    }
}

const viewHTML = (srcImage, name, status, genero) => {
    const div = document.querySelector('#div');

    if (!div) {
        throw new Error("No se encontro el contenedor #div en el documento.");
    }

    const divCart = document.createElement("div");
    const img = document.createElement("img");
    const h1 = document.createElement("h1");
    const p = document.createElement("p");
    const pGender = document.createElement("p");

    divCart.classList.add('cart');

    img.setAttribute("src", srcImage);
    h1.innerText = name;
    p.innerText = "Status: " + status;

    validarEstado(p, status);

    pGender.innerText = "Genero: " + genero;

    divCart.appendChild(img);
    divCart.appendChild(h1);
    divCart.appendChild(p);
    divCart.appendChild(pGender);

    div.appendChild(divCart);
}
