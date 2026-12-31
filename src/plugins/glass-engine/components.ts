/**
 * Which Stremio component becomes which Liquid Glass component.
 *
 * Only the top bar's tabs and two buttons are glass all the time. Menus and
 * dialogs are while they are open, and buttons, switches and sliders while they
 * are used (`whileUsed`).
 * The rest wears the theme's blur glass, which costs next to nothing.
 *
 * Posters, episode and stream rows, cards and add-on tiles stay as they are:
 * they are the content glass sits over, and glass on content would hide it.
 */
import type { GlassScene, SurfaceOptions } from "@moerat/liquid-glass";
import { byClass, hasClass, watch, type Cleanup } from "../../core/dom";
import { morphing } from "./menu";
import { glassLevel, glassSlider, glassSwitch, highlighted, pressable, tabBar, whileUsed } from "./motion";

/** Video plays beneath the page there, where glass cannot see it. */
const PLAYER = byClass("player-container");
/** Some selects open their list in a menu of its own, others inside the trigger. */
const MENUS = `${byClass("menu-container")}, ${byClass("context-menu")}, ${byClass("multiselect-menu")} > [role="listbox"]`;

/** `:is()` over class prefixes. */
const any = (...names: string[]) => `:is(${names.map(byClass).join(", ")})`;

const BUTTONS = [
    byClass("back-button-container"),
    // Title pages and Discover's preview
    `a${byClass("pill")}`,
    byClass("see-all-container"),
    byClass("step"),
    byClass("install-button"),
    // Selects: the trigger; its list is a menu
    byClass("multiselect-menu"),
    // Add-ons, settings, dialogs, sign-in
    any("add-button-container", "uninstall-button-container", "install-button-container", "share-button-container", "configure-button-container"),
    any("action-button", "form-button"),
    byClass("close-button-container"),
    // Glass Layout's own
    ".mg-button:not(.mg-bar *, .mg-sheet-close, .mg-person-back, .mg-hero-pick, [data-mg-glass])",
];

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** Names too short for a prefix selector: matched on the exact class. */
const EXACT_BUTTONS = ["button", "value"];

/** Panels that open over the page. */
const PANELS = [byClass("modal-dialog-container"), byClass("toast-item-container"), ".mg-peek", ".mg-hover", ".mg-home-tray"];

/** Panels carry small text over any artwork, so the page colour is mixed into their glass. */
const PANEL_TINT = "var(--mg-glass-fill)";

/** Under the text of the player's panels and widgets. */
const FILM_TINT = "color-mix(in srgb, var(--ds-color-neutral-dark-2) 44%, transparent)";

/** Room around a button for its growth and the pull of a drag, px. */
const PRESS_ROOM = 20;

/** An opaque fill is the control's meaning (a primary or danger action), so it tints the glass. */
function ownTint(el: HTMLElement): string | null {
    const fill = getComputedStyle(el).backgroundColor;
    return /^rgb\(/.test(fill) ? fill : null;
}

/**
 * The player's glass: what Glass Layout marks with data-mg-glass, which changes
 * with its settings. Its controls are clear: the film shows through them, and
 * light gathers at their rims. Panels and widgets carry text, so theirs is frosted and tinted.
 */
function playerGlass(scene: GlassScene): Cleanup {
    const live = new Map<HTMLElement, Cleanup>();
    let due = false;
    const sync = () => {
        due = false;
        // What the chosen layout or a narrow window hides has no place to measure: it gets its glass once shown.
        const shown = (el: HTMLElement) => el.isConnected && el.getClientRects().length > 0;
        for (const [el, stop] of live) {
            if (el.dataset.mgGlass && shown(el)) continue;
            stop();
            live.delete(el);
        }
        for (const el of document.querySelectorAll<HTMLElement>("[data-mg-glass]")) {
            if (live.has(el) || !shown(el)) continue;
            const pressed = el.dataset.mgGlass === "orb" || el.dataset.mgGlass === "tile";
            const surface = scene.addSurface(el, {
                material: "clear",
                appearance: "dark",
                specular: true,
                // The pause screen has shaded its artwork already.
                ...(el.closest(".mg-pause") && { adaptive: false }),
                ...((el.dataset.mgGlass === "panel" || el.dataset.mgGlass === "tile") && { floating: true, tint: FILM_TINT }),
                ...(pressed && { overhang: PRESS_ROOM }),
            });
            const release = pressed ? pressable(scene, surface) : el.dataset.mgGlass === "level" ? glassLevel(scene, surface) : () => {};
            live.set(el, () => {
                release();
                surface.remove();
            });
        }
    };
    const later = () => {
        if (due) return;
        due = true;
        requestAnimationFrame(sync);
    };
    const changes = new MutationObserver(later);
    changes.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-mg-glass", "data-mg-controls"] });
    window.addEventListener("resize", later);
    const film = (event: Event) => scene.invalidate((event as CustomEvent<Element>).detail);
    document.addEventListener("mg-film", film);
    sync();
    return () => {
        changes.disconnect();
        window.removeEventListener("resize", later);
        document.removeEventListener("mg-film", film);
        live.forEach((stop) => stop());
    };
}

export function mountComponents(scene: GlassScene): Cleanup {
    const stops: Cleanup[] = [];
    const taken = new WeakSet<Element>();

    const add = (selector: string, options: SurfaceOptions, behave?: (surface: ReturnType<GlassScene["addSurface"]>) => Cleanup | void) => {
        stops.push(
            watch(selector, (el) => {
                if (taken.has(el) || el.closest(PLAYER)) return;
                taken.add(el);
                const surface = scene.addSurface(el, options);
                const stop = behave?.(surface);
                return () => {
                    stop?.();
                    surface.remove();
                    taken.delete(el);
                };
            }),
        );
    };

    add(".mg-tabs", { labelsInGlass: true }, (s) => tabBar(scene, s, ".mg-tab", 4));
    add(":is(.mg-bar .mg-round, .mg-sheet-close, .mg-person-back, .mg-hero-pick)", { overhang: PRESS_ROOM }, (s) => pressable(scene, s));
    add(".mg-menu", { floating: true, tint: PANEL_TINT }, (s) => {
        const stops = [morphing(scene, s, () => reducedMotion.matches), highlighted(scene, s, ".mg-menu-item")];
        return () => stops.forEach((stop) => stop?.());
    });
    add(".mg-palette", { floating: true, tint: PANEL_TINT }, (s) => highlighted(scene, s, null));
    for (const selector of PANELS) add(selector, { floating: true, tint: PANEL_TINT });
    add(".mg-segments", {}, (s) => highlighted(scene, s, ".mg-segment"));
    add(MENUS, { floating: true }, (s) =>
        highlighted(scene, s, `[role="option"], ${byClass("option-container")}, ${byClass("nav-menu-option-container")}, ${byClass("context-menu-option")}`),
    );
    add(`${byClass("group")}:has(> ${byClass("toggle-button")})`, {}, (s) => highlighted(scene, s, byClass("toggle-button")));

    const button = (el: HTMLElement): Cleanup | void => {
        if (taken.has(el) || el.closest(PLAYER)) return;
        taken.add(el);
        const stop = whileUsed(el, () => {
            const surface = scene.addSurface(el, { tint: ownTint(el), overhang: PRESS_ROOM });
            const release = pressable(scene, surface, MENUS);
            return () => {
                release();
                surface.remove();
            };
        });
        return () => {
            stop();
            taken.delete(el);
        };
    };
    for (const selector of BUTTONS) stops.push(watch(selector, button));
    for (const name of EXACT_BUTTONS) {
        stops.push(
            watch(`${byClass(name)}${byClass("button-container")}`, (el) =>
                hasClass(el, name) && !el.closest(byClass("multiselect-menu")) ? button(el) : undefined,
            ),
        );
    }

    stops.push(
        watch(byClass("toggle-container"), (el) => whileUsed(el, () => glassSwitch(scene, el))),
        watch(`[role="radiogroup"]${byClass("scale")}`, (el) => whileUsed(el, () => glassSlider(scene, el, byClass("thumb")))),
        watch(`${PLAYER} ${byClass("seek-bar-container")} ${byClass("slider-container")}`, (el) => whileUsed(el, () => glassSlider(scene, el, byClass("thumb")))),
    );
    stops.push(playerGlass(scene));
    return () => stops.forEach((stop) => stop());
}
