/**
 * GlassMenu: the control swells into a drop of glass that settles as the menu,
 * and the menu runs back into the control when it closes.
 *
 * Glass Layout's menu (.mg-menu) says where its control is, in its own px
 * (data-from), and how it opens (data-side); it asks to close with
 * data-closing and waits for "mg-closed".
 */
import type { GlassScene, GlassSurfaceHandle, Rect, Shape } from "@moerat/liquid-glass";
import { createMorph, morphFrame, retarget, stepMorph } from "liquid-glass/morph";
import type { Cleanup } from "../../core/dom";
import { animate } from "./motion";

const RADIUS = 32;

const body = (rect: Rect, radius: number, merge: number): Shape => {
    const r = Math.min(radius, rect.width / 2, rect.height / 2);
    return { role: "body", rect, radii: [r, r, r, r], lift: 0, magnify: 1, alpha: 1, merge, tint: null, light: 0 };
};

export function morphing(scene: GlassScene, surface: GlassSurfaceHandle, still: () => boolean): Cleanup | void {
    const el = surface.element;
    const clip = el.querySelector(".mg-menu-clip");
    const face = el.querySelector(".mg-menu-face");
    if (!(clip instanceof HTMLElement) || !(face instanceof HTMLElement)) return;
    const trigger = document.querySelector<HTMLElement>("[data-mg-open]");
    const [x, y, width, height] = (el.dataset.from ?? "").split(" ").map(Number);
    const button: Rect = { x, y, width, height };
    const panel: Rect = { x: 0, y: 0, width: el.offsetWidth, height: el.offsetHeight };
    const listbox = Boolean(el.querySelector('[role="listbox"]'));
    // A menu that opens over its control grows from its own top edge; the frame maths knows sides, not centres.
    const side = el.dataset.side === "top" ? "top" : "bottom";
    const reach = Math.max(0, -x, -y, x + width - panel.width, y + height - panel.height);
    surface.update({ overhang: Math.ceil(reach + Math.min(width, height) * 0.45 + 12) });

    const morph = createMorph();
    let opening = true;
    let started = false;

    const draw = (): { shapes: Shape[]; place: () => void } => {
        const f = morphFrame(morph, { panel, button, seedless: false, listbox, side, radius: RADIUS });
        const place = () => {
            const rest = f.grown >= 0.998 && opening;
            clip.style.clipPath = rest
                ? ""
                : `inset(${f.panel.y}px ${panel.width - f.panel.x - f.panel.width}px ${panel.height - f.panel.y - f.panel.height}px ${f.panel.x}px round ${f.corner}px)`;
            const settled = Math.abs(f.contentScale - 1) < 5e-4 && Math.abs(f.shift.x) < 0.05 && Math.abs(f.shift.y) < 0.05;
            face.style.transformOrigin = settled ? "" : f.anchorRest;
            face.style.transform = settled ? "" : `translate(${f.shift.x}px, ${f.shift.y}px) scale(${f.contentScale})`;
            face.style.opacity = f.contentAlpha >= 0.999 ? "" : String(f.contentAlpha);
        };
        const shapes = [body(f.panel, f.corner, f.merge)];
        if (f.buttonScale > 0.01) shapes.push(body(f.button, Infinity, f.merge));
        return { shapes, place };
    };

    // Folded from the start: the glass is not there yet, and neither is what it carries.
    draw().place();
    const motion = animate(scene, surface, "morph", (_now, dt) => {
        // Wait for the glass to be on screen before the control leaves it.
        if (!el.hasAttribute("data-lg-entered")) return { ...draw(), moving: true };
        if (!started) {
            started = true;
            trigger?.setAttribute("data-mg-swollen", "");
            retarget(morph, opening, still());
        }
        const moving = stepMorph(morph, dt);
        const frame = draw();
        const back = !opening && morph.open.value <= 0.006 && Math.abs(1 - morph.trigger.value) < 0.012;
        if (!opening && (back || !moving)) {
            trigger?.removeAttribute("data-mg-swollen");
            el.dispatchEvent(new Event("mg-closed"));
            return { shapes: [], moving: false };
        }
        return { ...frame, moving };
    });

    const closing = new MutationObserver(() => {
        if (!opening) return;
        opening = false;
        if (started) retarget(morph, false, still());
        motion.wake();
    });
    closing.observe(el, { attributes: true, attributeFilter: ["data-closing"] });
    return () => {
        closing.disconnect();
        motion.stop();
        trigger?.removeAttribute("data-mg-swollen");
    };
}
