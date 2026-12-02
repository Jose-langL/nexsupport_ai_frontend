


export const app = document.querySelector("#app");


export function h(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  const attributeNames = Object.keys(attrs);
  for (let i = 0; i < attributeNames.length; i += 1) {
    const key = attributeNames[i];
    const value = attrs[key];
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (value !== undefined && value !== null && value !== false) node.setAttribute(key, value === true ? "" : String(value));
  }
  let childItems = children;
  if (!Array.isArray(children)) {
    childItems = [children];
  }

  for (const child of childItems) {
    if (child === undefined || child === null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}


export function text(value, fallback = "—") {
  return value === undefined || value === null || value === "" ? fallback : String(value);
}


export function dataOf(body) {
  if (!body) return undefined;
  return body.data;
}


export function listOf(body) {
  if (body && Array.isArray(body.data)) {
    return body.data;
  }
  return [];
}


export function fmtDate(value) {
  return value ? new Intl.DateTimeFormat("es-GT", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}


export function fmtNumber(value, options = {}) {
  return value === null || value === undefined ? "Sin datos" : new Intl.NumberFormat("es-GT", options).format(value);
}


export function escapePath(id) {
  return encodeURIComponent(String(id));
}


export function initials(name, fallback = "NS") {
  if (!name) return fallback;

  const parts = name.split(" ");
  let result = "";
  for (let i = 0; i < parts.length && i < 2; i += 1) {
    if (parts[i]) result += parts[i][0];
  }
  return result || fallback;
}
