export const app = document.querySelector("#app");

export function h(tag, attrs = {}, children = []) {
  const elemento = document.createElement(tag);

  for (const nombre in attrs) {
    const valor = attrs[nombre];

    if (nombre === "class") {
      elemento.className = valor;
    } else if (nombre === "text") {
      elemento.textContent = valor;
    } else if (nombre.startsWith("on") && typeof valor === "function") {
      elemento.addEventListener(nombre.slice(2).toLowerCase(), valor);
    } else if (valor !== undefined && valor !== null && valor !== false) {
      elemento.setAttribute(nombre, valor === true ? "" : String(valor));
    }
  }

  const listaDeHijos = Array.isArray(children) ? children : [children];

  for (const hijo of listaDeHijos) {
    if (hijo === undefined || hijo === null || hijo === false) continue;

    if (hijo instanceof Node) {
      elemento.append(hijo);
    } else {
      elemento.append(document.createTextNode(String(hijo)));
    }
  }

  return elemento;
}

export function text(value, fallback = "—") {
  if (value === undefined || value === null || value === "") return fallback;
  return String(value);
}

export function dataOf(body) {
  if (!body) return undefined;
  return body.data;
}

export function listOf(body) {
  if (!body || !Array.isArray(body.data)) return [];
  return body.data;
}

export function fmtDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("es-GT", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function fmtNumber(value, options = {}) {
  if (value === null || value === undefined) return "Sin datos";
  return new Intl.NumberFormat("es-GT", options).format(value);
}

export function escapePath(id) {
  return encodeURIComponent(String(id));
}

export function initials(name, fallback = "NS") {
  if (!name) return fallback;

  const partes = name.split(" ");
  let iniciales = "";

  for (let indice = 0; indice < partes.length && indice < 2; indice += 1) {
    if (partes[indice]) iniciales += partes[indice][0];
  }

  return iniciales || fallback;
}
