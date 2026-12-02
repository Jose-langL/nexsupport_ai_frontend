
import { initSession } from "./core/session.js";
import { applyTheme, loadStoredTheme } from "./core/theme.js";
import { registerEventHandlers } from "./handlers/index.js";
import { startRouter } from "./router.js";

initSession();
applyTheme(loadStoredTheme());
registerEventHandlers();
startRouter();
