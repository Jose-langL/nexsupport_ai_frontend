
import { h, dataOf, escapePath, fmtDate, text } from "../../core/dom.js";
import { refreshRoute } from "../../core/navigation.js";
import { ESTADOS, ESTADO_LABELS } from "../../core/catalogs.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, button, card, emptyState, errorState, link, loadingState, meta, pageHeader } from "../../ui/base.js";
import { setConnectionFrom } from "../../ui/connection.js";
import { assistantPanel } from "./assistant.js";
import { renderHistory } from "./history.js";

export async function renderIncidentDetail(main, id) {
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando incidente")));
  try {
    const incident = dataOf(await incidentesApi.obtener(id));
    const activeTab = new URLSearchParams(location.search).get("tab") ?? "asistente";

    main.replaceChildren(h("div", { class: "page" }, [
      h("div", { class: "back-line" }, link("← Volver a incidentes", "/incidentes")),
      pageHeader(`#${incident.id} · ${incident.titulo}`,
        `${text(incident.categoria?.nombre)} · Responsable: ${text(incident.usuario?.nombre ?? incident.usuarioId)}`,
        [badge(incident.prioridad), badge(incident.estado)]),
      h("div", { class: "detail-heading-actions" }, [stateForm(incident, id)]),
      detailsCard(incident),
      tabs(id, activeTab),
      await tabContent(incident, id, activeTab),
    ]));
  } catch (error) {
    const notFound = error.code === "INCIDENTE_NO_ENCONTRADO";
    main.replaceChildren(h("div", { class: "page" }, [
      notFound
        ? emptyState("No encontramos este incidente", "Puede que se haya eliminado o que el enlace sea incorrecto.", link("Volver al listado", "/incidentes", "button button--primary"))
        : errorState(error, () => renderIncidentDetail(main, id)),
    ]));
    setConnectionFrom(error);
  }
}


function stateForm(incident, id) {
  return h("form", {
    class: "state-change",
    "data-action": "change-incident-state",
    "data-id": id,
    "data-current-state": incident.estado,
    "data-has-consultas": String(Boolean(incident.consultas?.length)),
  }, [
    h("label", { for: "new-state", text: "Cambiar estado" }),
    h("select", { name: "estado", id: "new-state" }, ESTADOS.map((value) => h("option", {
      value, selected: incident.estado === value, text: ESTADO_LABELS[value],
    }))),
    h("button", { class: "button button--secondary", type: "submit" }, "Guardar estado"),
  ]);
}

function detailsCard(incident) {
  return card("Descripción", h("div", {}, [
    h("p", { class: "description-text", text: incident.descripcion }),
    h("dl", { class: "metadata-grid" }, [
      meta("Creado", fmtDate(incident.fechaCreacion)),
      meta("Resuelto", fmtDate(incident.fechaResolucion)),
      meta("Área", text(incident.usuario?.area)),
    ]),
  ]));
}

function tabs(id, activeTab) {
  return h("nav", { class: "tabs", "aria-label": "Detalle del incidente" }, [
    link("Asistente IA", `/incidentes/${escapePath(id)}?tab=asistente`, activeTab === "asistente" ? "tab is-active" : "tab"),
    link("Historial", `/incidentes/${escapePath(id)}?tab=historial`, activeTab === "historial" ? "tab is-active" : "tab"),
  ]);
}


async function tabContent(incident, id, activeTab) {
  if (activeTab !== "historial") return assistantPanel(incident.id);
  try {
    return await renderHistory(id);
  } catch (historyError) {
    return errorState(historyError, () => refreshRoute());
  }
}
