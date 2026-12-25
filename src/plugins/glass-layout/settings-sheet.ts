/**
 * Settings fills the window, its pages listed down the side. Everything in it
 * is Stremio's own settings (and Stremio Enhanced's), restyled by sheets.css;
 * this adds the title, the close button and the choices this plugin brings.
 */
import { byClass, watch, type Cleanup } from "../../core/dom";
import { button, el, GLYPHS, icon } from "../../core/ui";
import { select } from "./menu";
import { pageBehind, routeOf } from "./route";
import { introduce } from "./introduction";
import { PREFERENCES, preference, setPreference } from "./preferences";
import { titlePreview } from "./title-preview";

const LEAVE_MS = 260;

const root = document.documentElement;
let leaving = false;

export function closeSettings(): void {
    if (leaving) return;
    leaving = true;
    root.dataset.mgLeaving = "";
    setTimeout(() => {
        location.hash = pageBehind();
        // The page goes a moment after the address does.
        setTimeout(() => {
            leaving = false;
            delete root.dataset.mgLeaving;
        }, 120);
    }, LEAVE_MS);
}

function toggle(name: string, on: boolean, changed: (on: boolean) => void): HTMLElement {
    const node = el("div", `toggle-container-mgown${on ? " checked" : ""}`);
    node.setAttribute("role", "switch");
    node.setAttribute("aria-label", name);
    node.setAttribute("aria-checked", String(on));
    node.tabIndex = 0;
    node.append(el("div", "toggle-mgown"));
    const flip = () => {
        on = !on;
        node.classList.toggle("checked", on);
        node.setAttribute("aria-checked", String(on));
        changed(on);
    };
    node.addEventListener("click", flip);
    node.addEventListener("keydown", (event) => {
        if (event.key !== " " && event.key !== "Enter") return;
        event.preventDefault();
        event.stopPropagation();
        flip();
    });
    return node;
}

function group(name: string): HTMLElement {
    const node = el("section", "mg-choices");
    const card = el("div", "mg-choices-card");
    for (const p of PREFERENCES.filter((one) => one.group === name)) {
        const line = el("div", "mg-choice-row");
        const words = el("div", "mg-choice-text");
        words.append(el("span", "", p.label), el("p", "", p.description));
        const now = preference(p.key);
        if (p.key === "titleView" && p.options) {
            line.classList.add("mg-choice-shown");
            line.append(words, titlePreview(p.label, p.options, preference("titleView"), (view) => setPreference("titleView", view)));
            card.append(line);
            continue;
        }
        line.append(
            words,
            p.options
                ? select(p.label, p.options, now as string, (value) => setPreference(p.key, value as never))
                : toggle(p.label, now as boolean, (on) => setPreference(p.key, on as never)),
        );
        card.append(line);
    }
    node.append(el("h2", "mg-choices-title", name), card);
    return node;
}

function look(): HTMLElement {
    const node = el("div", "mg-choices-all");
    const draw = () => node.replaceChildren(...["Appearance", "Titles", "Player", "Player widgets"].map(group), again);
    const again = button("Show the introduction", icon(GLYPHS.keyboard), "plain", () => introduce());
    draw();
    return node;
}

export function mountSettingsSheet(): Cleanup {
    const stops = [
        watch(`${byClass("settings-container")} > ${byClass("nav-content-container")}`, (sheet) => {
            const head = el("div", "mg-settings-head");
            head.append(el("h1", "", "Settings"), button("Close", icon(GLYPHS.close), "round", closeSettings));
            sheet.prepend(head);
            return () => head.remove();
        }),
        // The first page of settings, Interface, is where these belong.
        watch(`${byClass("settings-container")} ${byClass("page-container")}`, (pane) => {
            const own = look();
            const place = () => {
                const items = [...document.querySelectorAll(`${byClass("settings-container")} ${byClass("group")} > ${byClass("item")}`)];
                // In a narrow window there is no list beside the page, only the address.
                const wide = document.querySelector(`${byClass("settings-content")} > ${byClass("menu")}`);
                own.hidden = wide ? items.findIndex((i) => i.matches(byClass("selected"))) !== 0 : !location.hash.startsWith("#/settings/interface");
            };
            pane.prepend(own);
            place();
            const changes = new MutationObserver(place);
            changes.observe(pane, { childList: true, subtree: true });
            window.addEventListener("hashchange", place);
            return () => {
                changes.disconnect();
                window.removeEventListener("hashchange", place);
                own.remove();
            };
        }),
    ];
    const key = (event: KeyboardEvent) => {
        if (event.key !== "Escape" || routeOf() !== "settings" || document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
        if (document.querySelector(byClass("menu-container")) || document.querySelector(byClass("modal-dialog-container"))) return;
        event.preventDefault();
        event.stopPropagation();
        closeSettings();
    };
    window.addEventListener("keydown", key, true);
    return () => {
        window.removeEventListener("keydown", key, true);
        stops.forEach((stop) => stop());
    };
}
