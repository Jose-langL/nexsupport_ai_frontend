
import { h } from "../core/dom.js";
import { errorState, loadingState, pageHeader } from "./base.js";
import { filterForm } from "./data.js";
import { setConnection, setConnectionFrom } from "./connection.js";


export async function renderCollection(main, config) {
  main.replaceChildren(collectionPage(config, loadingState()));
  try {
    const body = await config.load();
    main.replaceChildren(collectionPage(config, config.content(body)));
    setConnection(true);
  } catch (error) {
    main.replaceChildren(collectionPage(config, errorState(error, () => renderCollection(main, config))));
    setConnectionFrom(error);
  }
}

function collectionPage(config, content) {
  return h("div", { class: "page" }, [pageHeader(config.title, config.description, config.actions), filterForm(config.filters), content]);
}
