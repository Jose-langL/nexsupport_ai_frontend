


export const ROUTE_EVENT = "app:route-change";


export function refreshRoute() {
  window.dispatchEvent(new Event(ROUTE_EVENT));
}


export function navigate(path, options = {}) {
  const replace = options.replace || false;
  if (replace) history.replaceState({}, "", path);
  else history.pushState({}, "", path);
  refreshRoute();
  window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
}


export function safeInternalRedirect(value) {
  if (typeof value !== "string") return "/dashboard";
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/dashboard";
}


export function redirectTarget() {
  return safeInternalRedirect(new URLSearchParams(location.search).get("redirect"));
}
