import { h } from "../core/dom.js";
import { errorState, loadingState, pageHeader } from "./base.js";
import { filterForm } from "./data.js";
import { setConnection, setConnectionFrom } from "./connection.js";

export async function renderCollection(main, config) {
  main.replaceChildren(collectionPage(config, loadingState()));

  try {
    const response = await config.load();
    const content = config.content(response);
    main.replaceChildren(collectionPage(config, content));
    setConnection(true);
  } catch (error) {
    const retry = function () {
      renderCollection(main, config);
    };

    main.replaceChildren(collectionPage(config, errorState(error, retry)));
    setConnectionFrom(error);
  }
}

function collectionPage(config, content) {
  const header = pageHeader(config.title, config.description, config.actions);
  const filters = filterForm(config.filters);
  return h("div", { class: "page" }, [header, filters, content]);
}
