import { h, dataOf, escapePath, fmtDate, text } from "../../core/dom.js";
import { refreshRoute } from "../../core/navigation.js";
import { ESTADOS, ESTADO_LABELS } from "../../core/catalogs.js";
import { incidentesApi } from "../../api/incidentes.js";
import { badge, card, emptyState, errorState, link, loadingState, meta, pageHeader } from "../../ui/base.js";
import { setConnectionFrom } from "../../ui/connection.js";
import { assistantPanel } from "./assistant.js";
import { renderHistory } from "./history.js";

export async function renderIncidentDetail(main, id) {
  main.replaceChildren(h("div", { class: "page" }, loadingState("Cargando incidente")));

  try {
    const response = await incidentesApi.obtener(id);
    const incident = dataOf(response);
    const params = new URLSearchParams(location.search);
    const activeTab = params.get("tab") || "asistente";
    const categoryName = incident.categoria ? incident.categoria.nombre : undefined;
    let userName = incident.usuarioId;
    if (incident.usuario && incident.usuario.nombre !== undefined && incident.usuario.nombre !== null) {
      userName = incident.usuario.nombre;
    }

    const page = h("div", { class: "page" }, [
      h("div", { class: "back-line" }, link("← Volver a incidentes", "/incidentes")),
      pageHeader(
        `#${incident.id} · ${incident.titulo}`,
        `${text(categoryName)} · Responsable: ${text(userName)}`,
        [badge(incident.prioridad), badge(incident.estado)],
      ),
      h("div", { class: "detail-heading-actions" }, [createStateForm(incident, id)]),
      createDetailsCard(incident),
      createTabs(id, activeTab),
      await createTabContent(incident, id, activeTab),
    ]);

    main.replaceChildren(page);
  } catch (error) {
    let content;
    if (error.code === "INCIDENTE_NO_ENCONTRADO") {
      content = emptyState(
        "No encontramos este incidente",
        "Puede que se haya eliminado o que el enlace sea incorrecto.",
        link("Volver al listado", "/incidentes", "button button--primary"),
      );
    } else {
      const retry = function () {
        renderIncidentDetail(main, id);
      };
      content = errorState(error, retry);
    }

    main.replaceChildren(h("div", { class: "page" }, content));
    setConnectionFrom(error);
  }
}

function createStateForm(incident, id) {
  const options = [];
  for (const state of ESTADOS) {
    options.push(h("option", {
      value: state,
      selected: incident.estado === state,
      text: ESTADO_LABELS[state],
    }));
  }

  return h("form", {
    class: "state-change",
    "data-action": "change-incident-state",
    "data-id": id,
    "data-current-state": incident.estado,
    "data-has-consultas": String(Boolean(incident.consultas?.length)),
  }, [
    h("label", { for: "new-state", text: "Cambiar estado" }),
    h("select", { name: "estado", id: "new-state" }, options),
    h("button", { class: "button button--secondary", type: "submit" }, "Guardar estado"),
  ]);
}

function createDetailsCard(incident) {
  return card("Descripción", h("div", {}, [
    h("p", { class: "description-text", text: incident.descripcion }),
    h("dl", { class: "metadata-grid" }, [
      meta("Creado", fmtDate(incident.fechaCreacion)),
      meta("Resuelto", fmtDate(incident.fechaResolucion)),
      meta("Área", text(incident.usuario?.area)),
    ]),
  ]));
}

function createTabs(id, activeTab) {
  const incidentUrl = `/incidentes/${escapePath(id)}`;
  const assistantClass = activeTab === "asistente" ? "tab is-active" : "tab";
  const historyClass = activeTab === "historial" ? "tab is-active" : "tab";

  return h("nav", { class: "tabs", "aria-label": "Detalle del incidente" }, [
    link("Asistente IA", `${incidentUrl}?tab=asistente`, assistantClass),
    link("Historial", `${incidentUrl}?tab=historial`, historyClass),
  ]);
}

async function createTabContent(incident, id, activeTab) {
  if (activeTab !== "historial") return assistantPanel(incident.id);

  try {
    return await renderHistory(id);
  } catch (error) {
    const retry = function () {
      refreshRoute();
    };
    return errorState(error, retry);
  }
}
