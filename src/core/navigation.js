export const ROUTE_EVENT = "app:route-change";

export function refreshRoute() {
  window.dispatchEvent(new Event(ROUTE_EVENT));
}

export function navigate(path, options = {}) {
  if (options.replace) {
    history.replaceState({}, "", path);
  } else {
    history.pushState({}, "", path);
  }

  refreshRoute();

  const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? "instant" : "smooth",
  });
}

export function safeInternalRedirect(value) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//")) return "/dashboard";
  return value;
}

export function redirectTarget() {
  const params = new URLSearchParams(location.search);
  const target = params.get("redirect");
  return safeInternalRedirect(target);
}
