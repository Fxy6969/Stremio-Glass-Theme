/**
 * Glass Engine: real refracting liquid glass on Stremio's controls.
 *
 * @moerat/liquid-glass captures the page into a display list and a worker
 * redraws it with WebGL2 on a canvas behind each glass surface. The page itself
 * is never filtered, so posters keep rendering in every web view, including
 * the macOS app's WebKit.
 *
 * The library marks a surface `data-lg-entered` once its glass is on screen
 * and `data-lg-fallback` if the renderer fails. The theme reads those marks, so
 * its CSS blur glass shows whenever live glass doesn't.
 *
 * components.ts maps Stremio's components to glass ones; motion.ts moves them.
 */
import { createGlassScene } from "@moerat/liquid-glass";
import type { Cleanup } from "../../core/dom";
import { mountComponents } from "./components";

const SETTING_LIVE = "liveGlass";

const reducedTransparency = matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more)");

/** Glass Layout sets <html data-theme>; Stremio is dark without it. */
const appearance = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** One scene over the whole page: dialogs and menus open outside the page they belong to. */
function start(): Cleanup {
    const scene = createGlassScene({ root: document.body, material: "regular", appearance: appearance() });
    // The theme and Glass Layout's menus wait for live glass only when it is on.
    document.documentElement.dataset.mgLive = "";
    const unmount = mountComponents(scene);
    const theme = new MutationObserver(() => scene.configure({ material: "regular", appearance: appearance() }));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
        delete document.documentElement.dataset.mgLive;
        theme.disconnect();
        unmount();
        scene.destroy();
    };
}

let enabled = true;
let stop: Cleanup | null = null;

function update(): void {
    const live = enabled && !reducedTransparency.matches;
    if (live) {
        stop ??= start();
    } else {
        stop?.();
        stop = null;
    }
}

function apply(setting: unknown): void {
    enabled = setting !== false;
    update();
}

async function init(): Promise<void> {
    await StremioEnhancedAPI.registerSettings([
        {
            key: SETTING_LIVE,
            type: "toggle",
            label: "Live glass",
            description: "Real refracting glass on the top bar, menus, dialogs and the control you are using (needs WebGL2). The theme's blur glass is used when off or unavailable.",
            defaultValue: true,
        },
    ]);
    apply(await StremioEnhancedAPI.getSetting(SETTING_LIVE));
    StremioEnhancedAPI.onSettingsSaved((settings) => apply(settings?.[SETTING_LIVE]));
    reducedTransparency.addEventListener("change", update);
}

init().catch((err) => StremioEnhancedAPI.logger.error(`Glass Engine failed to start: ${err}`));
