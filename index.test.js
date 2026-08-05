const { init, consultaData, validarEstado, showData, viewHTML } = require("./index");

const setupDOM = () => {
    document.body.innerHTML = `
        <div id="loader" class="hidden"></div>
        <div id="div"></div>
    `;
};

const character = {
    image: "https://example.com/rick.jpeg",
    name: "Rick Sanchez",
    status: "Alive",
    gender: "Male",
};

beforeEach(() => {
    setupDOM();
});

afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
});

describe("validarEstado", () => {
    it.each(["Alive", "Dead", "unknown"])("adds %s as class for allowed status", (status) => {
        const p = document.createElement("p");
        validarEstado(p, status);
        expect(p.classList.contains(status)).toBe(true);
    });

    it("falls back to unknown for a status that is not allowed", () => {
        const p = document.createElement("p");
        validarEstado(p, "Unknown");
        expect(p.classList.contains("unknown")).toBe(true);
        expect(p.classList.contains("Unknown")).toBe(false);
    });

    it("falls back to unknown for an undefined status", () => {
        const p = document.createElement("p");
        validarEstado(p, undefined);
        expect(p.className).toBe("unknown");
    });
});

describe("viewHTML", () => {
    it("appends a cart with image, name, status and gender", () => {
        viewHTML(character.image, character.name, character.status, character.gender);

        const cart = document.querySelector("#div .cart");
        expect(cart).not.toBeNull();
        expect(cart.querySelector("img").getAttribute("src")).toBe(character.image);
        expect(cart.querySelector("h1").innerHTML).toBe(character.name);

        const [status, gender] = cart.querySelectorAll("p");
        expect(status.innerHTML).toBe("Status: Alive");
        expect(status.classList.contains("Alive")).toBe(true);
        expect(gender.innerText).toBe("Genero: Male");
    });

    it("appends one cart per call without removing previous ones", () => {
        viewHTML(character.image, character.name, character.status, character.gender);
        viewHTML("morty.jpeg", "Morty Smith", "Dead", "Male");

        const carts = document.querySelectorAll("#div .cart");
        expect(carts).toHaveLength(2);
        expect(carts[1].querySelector("h1").innerHTML).toBe("Morty Smith");
        expect(carts[1].querySelectorAll("p")[0].classList.contains("Dead")).toBe(true);
    });
});

describe("consultaData", () => {
    it("requests the characters endpoint and returns the results array", async () => {
        const results = [character];
        global.fetch = jest.fn().mockResolvedValue({ json: () => Promise.resolve({ results }) });

        await expect(consultaData()).resolves.toBe(results);
        expect(global.fetch).toHaveBeenCalledWith("https://rickandmortyapi.com/api/character");
    });

    it("returns undefined when the payload has no results", async () => {
        global.fetch = jest.fn().mockResolvedValue({ json: () => Promise.resolve({}) });

        await expect(consultaData()).resolves.toBeUndefined();
    });

    it("propagates network errors", async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error("network down"));

        await expect(consultaData()).rejects.toThrow("network down");
    });
});

describe("showData", () => {
    beforeEach(() => {
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("shows the loader while fetching and hides it after rendering the carts", async () => {
        const results = [character, { image: "morty.jpeg", name: "Morty Smith", status: "Dead", gender: "Male" }];
        global.fetch = jest.fn().mockResolvedValue({ json: () => Promise.resolve({ results }) });
        const loader = document.querySelector("#loader");

        const pending = showData();
        expect(loader.classList.contains("hidden")).toBe(false);

        await pending;
        expect(document.querySelectorAll("#div .cart")).toHaveLength(0);

        jest.runAllTimers();
        expect(document.querySelectorAll("#div .cart")).toHaveLength(2);
        expect(loader.classList.contains("hidden")).toBe(true);
    });

    it("hides the loader when the API returns no characters", async () => {
        global.fetch = jest.fn().mockResolvedValue({ json: () => Promise.resolve({ results: [] }) });
        const loader = document.querySelector("#loader");

        await showData();
        jest.runAllTimers();

        expect(document.querySelectorAll("#div .cart")).toHaveLength(0);
        expect(loader.classList.contains("hidden")).toBe(true);
    });
});

describe("init", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        global.fetch = jest.fn().mockResolvedValue({ json: () => Promise.resolve({ results: [character] }) });
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("renders the characters returned by the API", async () => {
        init();
        await jest.runAllTimersAsync();

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(document.querySelectorAll("#div .cart")).toHaveLength(1);
    });

    it("runs on DOMContentLoaded", async () => {
        document.dispatchEvent(new Event("DOMContentLoaded"));
        await jest.runAllTimersAsync();

        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(document.querySelectorAll("#div .cart")).toHaveLength(1);
    });
});
