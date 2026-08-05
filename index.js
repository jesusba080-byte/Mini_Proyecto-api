document.addEventListener("DOMContentLoaded", () => {
    init();
})

const init = () => {
    showData();
}

const consultaData = async () => {
    const respuesta = await fetch("https://rickandmortyapi.com/api/character");
    if (!respuesta.ok) {
        throw new Error(`Error en la peticion: ${respuesta.status}`);
    }
    const data = await respuesta.json();
    return Array.isArray(data.results) ? data.results : [];
}

const urlImagenSegura = (url) => {
    try {
        const parsed = new URL(url, window.location.href);
        return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
    } catch {
        return "";
    }
}

// vivo muerto o desconocido 
const validarEstado = (p, status) => {
    const allowed = ["Alive", "Dead", "unknown"];
    allowed.includes(status) ? p.classList.add(status) : p.classList.add("unknown");
}

const showData = async () => {
    const loader = document.querySelector('#loader');
    loader.classList.remove('hidden');

    let data = [];
    try {
        data = await consultaData();
    } catch (error) {
        loader.classList.add('hidden');
        console.error(error);
        return;
    }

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

    img.setAttribute("src", urlImagenSegura(srcImage));
    img.setAttribute("alt", name ?? "");
    h1.textContent = name ?? "";
    p.textContent = "Status: " + (status ?? "");

    validarEstado(p, status);

    pGender.textContent = "Genero: " + (genero ?? "");

    divCart.appendChild(img);
    divCart.appendChild(h1);
    divCart.appendChild(p);
    divCart.appendChild(pGender);

    div.appendChild(divCart);
}