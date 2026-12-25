/** Where the app is, and the page a sheet opened over. */
import { byClass, watch, type Cleanup } from "../../core/dom";

export const TABS = [
    { id: "home", label: "Home", hash: "#/" },
    { id: "movies", label: "Movies", hash: "#/?tab=movies" },
    { id: "shows", label: "Shows", hash: "#/?tab=shows" },
    { id: "anime", label: "Anime", hash: "#/?tab=anime" },
] as const;
export type Tab = (typeof TABS)[number]["id"];

/** "board", "detail", "settings", "player"... */
export const routeOf = (hash = location.hash) => hash.replace(/^#\/?/, "").split(/[/?]/)[0] || "board";
const isSheet = (route: string) => route === "detail" || route === "settings";

export function tabOf(hash = location.hash): Tab | null {
    if (routeOf(hash) !== "board") return null;
    const id = new URLSearchParams(hash.split("?")[1]).get("tab");
    return TABS.find((t) => t.id === id)?.id ?? "home";
}

let page = "#/";
/** The page behind the sheet in front, which is where closing it goes. */
export const pageBehind = () => page;

/** Keep <html data-mg-route> right for the styles, and tell `changed` about every move. */
export function followRoute(changed: () => void): Cleanup {
    const update = () => {
        const route = routeOf();
        document.documentElement.dataset.mgRoute = route;
        if (!isSheet(route) && route !== "player") page = location.hash || "#/";
        changed();
    };
    window.addEventListener("hashchange", update);
    update();
    return () => {
        window.removeEventListener("hashchange", update);
        delete document.documentElement.dataset.mgRoute;
    };
}

/** Mark which of Stremio's stacked pages a sheet stands for; the styles show the one beneath it. */
export function markSheets(): Cleanup {
    const mark = (kind: string) => (el: HTMLElement) => {
        const container = el.closest<HTMLElement>(".route-container");
        if (!container) return;
        container.dataset.mgKind = kind;
        return () => {
            delete container.dataset.mgKind;
        };
    };
    const stops = [watch(`.route-content > ${byClass("details")}`, mark("detail")), watch(`.route-content > ${byClass("settings-container")}`, mark("settings"))];
    return () => stops.forEach((stop) => stop());
}
