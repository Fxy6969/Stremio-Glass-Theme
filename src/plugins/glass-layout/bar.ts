/**
 * The app's bar: the tabs, search and the account menu, on every page. Along
 * the top it has names; at the bottom or down the side it is icons, which say
 * their names in the tooltip.
 */
import { watch, type Cleanup } from "../../core/dom";
import { dispatch, signedIn } from "../../core/titles";
import { button, el, GLYPHS, icon } from "../../core/ui";
import { isLight } from "./appearance";
import { openMenu, type MenuItem } from "./menu";
import { onPreference, preference, setPreference } from "./preferences";
import { TABS, tabOf } from "./route";

const SCROLLED_PX = 16;
export const COMMAND = /Mac/.test(navigator.platform) ? "⌘" : "Ctrl ";
const TIP_SIDE = { top: "below", bottom: "above", side: "right" } as const;

let bar: HTMLElement | null = null;
let selected = "";

const go = (hash: string) => () => {
    location.hash = hash;
};

/** Mark the tab this page belongs to. Library, Calendar and the like belong to none. */
export function updateBar(): void {
    const route = document.documentElement.dataset.mgRoute;
    // Behind a sheet the page, and so its tab, is still the one below.
    if (route !== "detail" && route !== "settings") selected = tabOf() ?? "";
    bar?.querySelectorAll<HTMLElement>(".mg-tab").forEach((tab) => {
        const on = tab.dataset.tab === selected;
        tab.classList.toggle("selected", on);
        if (on) tab.setAttribute("aria-current", "page");
        else tab.removeAttribute("aria-current");
    });
}

async function accountItems(): Promise<MenuItem[]> {
    const inside = await signedIn().catch(() => false);
    return [
        { label: "Library", glyph: GLYPHS.library, run: go("#/library") },
        { label: "Discover", glyph: GLYPHS.discover, run: go("#/discover") },
        { label: "Calendar", glyph: GLYPHS.calendar, run: go("#/calendar") },
        { label: "Add-ons", glyph: GLYPHS.addons, run: go("#/addons") },
        {
            label: isLight() ? "Dark mode" : "Light mode",
            glyph: isLight() ? GLYPHS.moon : GLYPHS.sun,
            run: () => setPreference("appearance", isLight() ? "dark" : "light"),
        },
        { label: "Settings", glyph: GLYPHS.settings, run: go("#/settings") },
        inside
            ? { label: "Log out", glyph: GLYPHS.out, run: () => void dispatch("Ctx", { action: "Logout" }) }
            : { label: "Log in", glyph: GLYPHS.account, run: go("#/intro") },
    ];
}

function build(search: () => void): HTMLElement {
    const position = preference("barPosition");
    const node = el("header", "mg-bar");
    node.dataset.mgSide = TIP_SIDE[position];
    const name = el("a", "mg-name", "Stremio");
    name.href = "#/";
    const tabs = el("nav", "mg-tabs");
    tabs.setAttribute("aria-label", "Main");
    TABS.forEach(({ id, label, hash }, i) => {
        const tab = el("a", "mg-tab");
        tab.href = hash;
        tab.dataset.tab = id;
        if (position === "top") tab.append(el("span", "", label));
        else {
            tab.append(icon(GLYPHS[id]));
            tab.setAttribute("aria-label", label);
            tab.dataset.mgTip = label;
            tab.dataset.mgKeys = `${COMMAND}${i + 1}`;
        }
        tabs.append(tab);
    });
    const find = button("Search", icon(GLYPHS.search), "round", search);
    find.dataset.mgKeys = `${COMMAND}K`;
    const account = button("Account and more", icon(GLYPHS.account), "round", async () => openMenu(account, await accountItems()));
    account.setAttribute("aria-haspopup", "menu");
    const end = el("div", "mg-bar-end");
    end.append(find, account);
    node.append(name, tabs, end);
    return node;
}

export function mountBar(search: () => void): Cleanup {
    let rebuild = () => {};
    onPreference((key) => key === "barPosition" && rebuild());
    const keys = (event: KeyboardEvent) => {
        if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || document.documentElement.dataset.mgRoute === "player") return;
        const tab = TABS[Number(event.key) - 1];
        if (!tab || document.querySelector(".mg-intro")) return;
        event.preventDefault();
        location.hash = tab.hash;
    };
    window.addEventListener("keydown", keys);
    // Inside the router's box, under the pages that open over it; React leaves a first child it doesn't know alone.
    const stop = watch(".routes-container", (routes) => {
        const place = () => {
            document.documentElement.dataset.mgBar = preference("barPosition");
            const node = build(search);
            bar?.remove();
            bar = node;
            routes.prepend(node);
            updateBar();
        };
        rebuild = place;
        place();
        // The page fades out under a top bar once it has moved.
        const scroll = (event: Event) => {
            const target = event.target;
            if (target instanceof HTMLElement && target.scrollHeight > target.clientHeight && target.clientHeight > innerHeight / 2) {
                bar?.toggleAttribute("data-over", target.scrollTop > SCROLLED_PX);
            }
        };
        const move = () => bar?.removeAttribute("data-over");
        routes.addEventListener("scroll", scroll, { capture: true, passive: true });
        window.addEventListener("hashchange", move);
        return () => {
            routes.removeEventListener("scroll", scroll, true);
            window.removeEventListener("hashchange", move);
            bar?.remove();
            bar = null;
            rebuild = () => {};
        };
    });
    return () => {
        window.removeEventListener("keydown", keys);
        stop();
    };
}
