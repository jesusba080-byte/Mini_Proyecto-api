document.addEventListener("DOMContentLoaded", () => {
    init();
})

const init = () => {
    showData();
}

const consultaData = async () => {
    const respuesta = await fetch("https://rickandmortyapi.com/api/character");
    const data = await respuesta.json();
    const respuestaData = data.results;
    return respuestaData;
}

// vivo muerto o desconocido 
const validarEstado = (p, status) => {
    const allowed = ["Alive", "Dead", "unknown"];
    allowed.includes(status) ? p.classList.add(status) : p.classList.add("unknown");
}

const showData = async () => {
    const loader = document.querySelector('#loader');
    loader.classList.remove('hidden');
    const data = await consultaData();

    setTimeout(() => {
        data.forEach(element => {
            viewHTML(element.image, element.name, element.status, element.gender);
        });
        loader.classList.add('hidden');
    }, 1000);
}

const viewHTML = (srcImage, name, status, genero) => {
    const div = document.querySelector('#div');
    const divCart = document.createElement("div");
    const img = document.createElement("img");
    const h1 = document.createElement("h1");
    const p = document.createElement("p");
    const pGender = document.createElement("p");

    divCart.classList.add('cart');

    img.setAttribute("src", srcImage);
    h1.innerHTML = name;
    p.innerHTML = "Status: " + status;

    validarEstado(p, status);

    pGender.innerText = "Genero: " + genero;

    divCart.appendChild(img);
    divCart.appendChild(h1);
    divCart.appendChild(p);
    divCart.appendChild(pGender);

    div.appendChild(divCart);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = { init, consultaData, validarEstado, showData, viewHTML };
}