import "./demo/install";
import { createRoot } from "react-dom/client";
import "antd/dist/reset.css";
import "./styles/globals.css";
import "./pages/home/home-liblib.css";
import { PublicEntry } from "./public-entry";
import { useUserStore } from "./stores/use-user-store";
import { loadMessages } from "./i18n/messages";
import { resolveAppLocale } from "./i18n/app-locale";

async function start() {
    await loadMessages(resolveAppLocale());
    useUserStore.getState().setHydrated(true);
    createRoot(document.getElementById("root")!).render(<PublicEntry/>);
}
void start();
