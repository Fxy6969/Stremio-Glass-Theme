/**
 * Liquid Glass behaviour for controls Stremio's React app owns.
 *
 * The library's components are React elements that own their state. These
 * drivers run the same motion machines on Stremio's existing elements: they
 * draw and animate, while Stremio keeps the state, the clicks and the
 * accessibility roles.
 */
import {
    createHighlightMachine,
    createLensMachine,
    createPressMachine,
    createSliderMachine,
    createSpring,
    createSwitchMachine,
    highlightShapes,
    lensRoom,
    lensShapes,
    pressShapes,
    sameShapes,
    springSet,
    springTo,
    stepSpring,
    uniformRadii,
    thumbShapes,
    type GlassScene,
    type GlassSurfaceHandle,
    type LensLayout,
    type LensMachine,
    type Rect,
    type Rgba,
    type Shape,
} from "@moerat/liquid-glass";
import type { Cleanup } from "../../core/dom";

type Point = { x: number; y: number };

const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const motionOptions = { reducedMotion: () => prefersReducedMotion.matches };

const LEVEL_SPRING = { dampingRatio: 1, response: 0.3 };
const LEVEL_TINT: Rgba = [1, 1, 1, 0.16];

/** The library's springs settle in 0.15-0.3 s; run them a little under real time so they can be seen. */
const PACE = 0.85;

/**
 * Run `step` each frame while it reports movement, or after `wake`.
 *
 * The glass is drawn in a worker and is on screen a frame after its shapes are
 * set. `place` moves what the page draws on that glass (a menu's text, a
 * button's icon), so it waits a frame too: otherwise it runs ahead of the glass
 * and hangs over its edge.
 */
export function animate(
    scene: GlassScene,
    surface: GlassSurfaceHandle,
    layer: string,
    step: (now: number, dt: number) => { shapes: Shape[]; moving: boolean; place?: () => void },
) {
    let awake = true;
    let last: Shape[] = [];
    let waiting: (() => void) | undefined;
    const stop = scene.animate(
        (now, dt) => {
            waiting?.();
            waiting = undefined;
            if (!awake) return false;
            const { shapes, moving, place } = step(now, dt * PACE);
            waiting = place;
            if (!sameShapes(last, shapes)) surface.setShapes(shapes, layer);
            last = shapes;
            awake = moving;
            return moving || Boolean(waiting);
        },
        { movesLayout: false },
    );
    return {
        wake() {
            awake = true;
            scene.requestFrame();
        },
        stop,
    };
}

/** An element's box in `host`'s own px, before any press scales it. */
function rectIn(el: Element, host: Element): Rect {
    const a = el.getBoundingClientRect();
    const b = host.getBoundingClientRect();
    return { x: a.x - b.x, y: a.y - b.y, width: a.width, height: a.height };
}

function pointIn(event: PointerEvent, host: Element): Point {
    const box = host.getBoundingClientRect();
    return { x: event.clientX - box.x, y: event.clientY - box.y };
}

/** Follow a primary press on `el` until it ends. `down` returns false to decline it. */
function onPress(
    el: HTMLElement,
    handlers: { down(event: PointerEvent): boolean; move(event: PointerEvent): void; up(event: PointerEvent, commit: boolean): void },
): Cleanup {
    let pointer: number | null = null;
    const down = (event: PointerEvent) => {
        if (event.button !== 0 || pointer !== null || !handlers.down(event)) return;
        pointer = event.pointerId;
        window.addEventListener("pointermove", move, true);
        window.addEventListener("pointerup", up, true);
        window.addEventListener("pointercancel", up, true);
    };
    const move = (event: PointerEvent) => {
        if (event.pointerId === pointer) handlers.move(event);
    };
    const release = () => {
        pointer = null;
        window.removeEventListener("pointermove", move, true);
        window.removeEventListener("pointerup", up, true);
        window.removeEventListener("pointercancel", up, true);
    };
    const up = (event: PointerEvent) => {
        if (event.pointerId !== pointer) return;
        release();
        handlers.up(event, event.type === "pointerup");
    };
    el.addEventListener("pointerdown", down);
    return () => {
        el.removeEventListener("pointerdown", down);
        release();
    };
}

/** Swallow the click the browser sends after this release; the driver decides instead. */
function swallowClick(): void {
    const stop = (event: Event) => {
        if (!event.isTrusted) return;
        event.preventDefault();
        event.stopImmediatePropagation();
    };
    window.addEventListener("click", stop, true);
    setTimeout(() => window.removeEventListener("click", stop, true));
}

/** How long a control keeps its glass after the pointer or focus leaves, ms. */
const LINGER = 900;

/**
 * Give a control its glass only while someone uses it. A page can hold fifty
 * buttons and switches; each live surface is redrawn whenever the page scrolls.
 */
export function whileUsed(el: HTMLElement, mount: () => Cleanup | void): Cleanup {
    let unmount: Cleanup | void;
    let live = false;
    let held = false;
    let timer = 0;
    const enter = () => {
        clearTimeout(timer);
        // In TV Mode what is in use is white, not glass.
        if (live || "mgTv" in document.documentElement.dataset) return;
        live = true;
        unmount = mount();
    };
    const drop = () => {
        live = false;
        unmount?.();
    };
    const leave = () => {
        clearTimeout(timer);
        if (live && !held) timer = window.setTimeout(drop, LINGER);
    };
    const press = () => {
        held = true;
        enter();
        window.addEventListener("pointerup", release, true);
        window.addEventListener("pointercancel", release, true);
    };
    const release = () => {
        held = false;
        window.removeEventListener("pointerup", release, true);
        window.removeEventListener("pointercancel", release, true);
        if (!el.matches(":hover, :focus-within")) leave();
    };
    // Capture, so the glass exists before the control's own press handler looks for it.
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", press, true);
    el.addEventListener("focusin", enter);
    el.addEventListener("focusout", leave);
    return () => {
        clearTimeout(timer);
        release();
        clearTimeout(timer);
        el.removeEventListener("pointerenter", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("pointerdown", press, true);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("focusout", leave);
        if (live) drop();
    };
}

/** GlassButton: grows, gathers light, follows a pull and springs back. */
export function pressable(scene: GlassScene, surface: GlassSurfaceHandle, ignore?: string): Cleanup {
    const el = surface.element;
    const machine = createPressMachine(motionOptions);
    // The button's content, with each child's distance from the button's centre.
    let faces: Array<{ el: HTMLElement | SVGElement; dx: number; dy: number }> = [];

    const place = (body: Rect | null) => {
        const { width, height } = surface.size;
        for (const face of faces) {
            if (!body) {
                face.el.style.removeProperty("translate");
                face.el.style.removeProperty("scale");
                continue;
            }
            const sx = body.width / width;
            const sy = body.height / height;
            const x = body.x + (body.width - width) / 2 + face.dx * (sx - 1);
            const y = body.y + (body.height - height) / 2 + face.dy * (sy - 1);
            face.el.style.setProperty("translate", `${x}px ${y}px`);
            face.el.style.setProperty("scale", `${sx} ${sy}`);
        }
        if (!body) faces = [];
    };

    const motion = animate(scene, surface, "press", (_now, dt) => {
        machine.size(surface.size.width, surface.size.height);
        const frame = machine.advance(dt);
        const resting = !frame.moving && !machine.pressed && frame.light === 0 && frame.scale === 1;
        return { shapes: resting ? [] : pressShapes(frame, surface.radii), moving: frame.moving, place: () => place(resting ? null : frame.body) };
    });

    const start = () => {
        if (faces.length === 0) {
            const { width, height } = surface.size;
            faces = Array.from(el.children)
                .filter((c): c is HTMLElement | SVGElement => !c.matches(`[data-lg-canvas]${ignore ? `, ${ignore}` : ""}`))
                .map((c) => {
                    const r = rectIn(c, el);
                    return { el: c, dx: r.x + (r.width - width) / 2, dy: r.y + (r.height - height) / 2 };
                });
        }
        machine.press();
        motion.wake();
    };
    const end = () => {
        machine.release();
        motion.wake();
    };
    const ignored = (event: Event) => Boolean(ignore && (event.target as Element).closest(ignore));

    const stopPress = onPress(el, {
        down: (event) => {
            if (ignored(event)) return false;
            start();
            return true;
        },
        move: (event) => {
            machine.move(pointIn(event, el));
            motion.wake();
        },
        up: end,
    });
    const keyDown = (event: KeyboardEvent) => {
        if (!event.repeat && event.key === "Enter" && !ignored(event)) start();
    };
    const keyUp = (event: KeyboardEvent) => {
        if (event.key === "Enter" && machine.pressed) end();
    };
    const blur = () => {
        if (machine.pressed) end();
    };
    el.addEventListener("keydown", keyDown);
    el.addEventListener("keyup", keyUp);
    el.addEventListener("blur", blur);

    return () => {
        stopPress();
        motion.stop();
        place(null);
        el.removeEventListener("keydown", keyDown);
        el.removeEventListener("keyup", keyUp);
        el.removeEventListener("blur", blur);
    };
}

/**
 * GlassHighlight: a pill slides to the row under the pointer or keyboard focus.
 * Without `rows` the list keeps its own choice, as the command bar does: the
 * pill goes to the option marked aria-selected.
 */
export function highlighted(scene: GlassScene, surface: GlassSurfaceHandle, rows: string | null): Cleanup {
    const el = surface.element;
    const machine = createHighlightMachine(motionOptions);
    let row: HTMLElement | null = null;

    const motion = animate(scene, surface, "highlight", (_now, dt) => {
        let rect: Rect | null = null;
        if (row?.isConnected) {
            const r = rectIn(row, el);
            // A row scrolled half out of view keeps its pill inside the panel.
            const top = Math.max(r.y, 0);
            const bottom = Math.min(r.y + r.height, surface.size.height);
            if (bottom > top) rect = { ...r, y: top, height: bottom - top };
        }
        machine.target(rect, row);
        const frame = machine.advance(dt);
        const own = row ? parseFloat(getComputedStyle(row).borderTopLeftRadius) || 0 : 0;
        return { shapes: highlightShapes(frame, own || "capsule", null, surface), moving: frame.moving };
    });

    const point = (next: HTMLElement | null) => {
        if (next === row) return;
        row = next;
        motion.wake();
    };
    if (!rows) {
        const follow = () => point(el.querySelector<HTMLElement>('[role="option"][aria-selected="true"]'));
        const changes = new MutationObserver(follow);
        changes.observe(el, { attributes: true, attributeFilter: ["aria-selected"], childList: true, subtree: true });
        el.addEventListener("scroll", motion.wake, { capture: true, passive: true });
        follow();
        return () => {
            changes.disconnect();
            el.removeEventListener("scroll", motion.wake, { capture: true });
            motion.stop();
        };
    }
    const enter = (event: Event) => {
        const next = (event.target as Element).closest<HTMLElement>(rows);
        if (next && el.contains(next)) point(next);
    };
    const leave = () => point(null);
    el.addEventListener("pointerover", enter);
    el.addEventListener("focusin", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusout", leave);
    el.addEventListener("scroll", motion.wake, { capture: true, passive: true });
    return () => {
        motion.stop();
        el.removeEventListener("pointerover", enter);
        el.removeEventListener("focusin", enter);
        el.removeEventListener("pointerleave", leave);
        el.removeEventListener("focusout", leave);
        el.removeEventListener("scroll", motion.wake, { capture: true });
    };
}

const flip = (r: Rect): Rect => ({ x: r.y, y: r.x, width: r.height, height: r.width });

const SELECTED = '.selected, [class*="selected-"]';

/** A colour from the theme, as the renderer takes it. */
function themeColor(name: string): Rgba | undefined {
    const hex = getComputedStyle(document.documentElement).getPropertyValue(name).trim().match(/^#(..)(..)(..)$/);
    return hex ? [parseInt(hex[1], 16) / 255, parseInt(hex[2], 16) / 255, parseInt(hex[3], 16) / 255, 1] : undefined;
}

/**
 * GlassTabBar: the selection is a pill that lifts into a lens while pressed,
 * follows a drag along the bar and settles on the nearest tab. A vertical bar
 * runs the same machine with its axes swapped.
 */
export function tabBar(scene: GlassScene, surface: GlassSurfaceHandle, tabs: string, inset: number): Cleanup {
    const el = surface.element;
    let machine: LensMachine | null = null;
    let items: HTMLElement[] = [];
    let bar: Rect = { x: 0, y: 0, width: 0, height: 0 };
    let vertical = false;
    let radius = 0;
    let selectionColor = themeColor("--mg-accent-text");
    const along = (p: Point): Point => (vertical ? { x: p.y, y: p.x } : p);
    const selected = () => items.findIndex((item) => item.matches(SELECTED));

    const relayout = () => {
        items = Array.from(el.querySelectorAll<HTMLElement>(tabs));
        const box = el.getBoundingClientRect();
        if (items.length === 0 || !box.width) return;
        bar = { x: 0, y: 0, width: box.width, height: box.height };
        // Not surface.radii: those lag a frame behind a restyle, and the bar then rests.
        radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, box.width / 2, box.height / 2);
        const wasVertical = vertical;
        vertical = box.height > box.width;
        const segments = items.map((item) => {
            // Keep the pill clear of the bar's rim, whatever the tab's own size.
            const r = rectIn(item, el);
            const x = Math.max(r.x, inset);
            const y = Math.max(r.y, inset);
            const rect = {
                x,
                y,
                width: Math.min(r.x + r.width, box.width - inset) - x,
                height: Math.min(r.y + r.height, box.height - inset) - y,
            };
            return vertical ? flip(rect) : rect;
        });
        const layout: LensLayout = { bar: vertical ? flip(bar) : bar, segments, dpr: devicePixelRatio || 1 };
        const current = Math.max(0, selected());
        if (!machine || wasVertical !== vertical) {
            machine = createLensMachine(layout, current, { ...motionOptions, profile: "tabBar" });
        } else {
            machine.layout(layout);
        }
        const room = lensRoom(layout, "tabBar");
        surface.update({ labelsInGlass: true, lensHeight: room.lensHeight, overhang: room.overhang });
        motion.wake();
    };

    const motion = animate(scene, surface, "lens", (now, dt) => {
        if (!machine) return { shapes: [], moving: false };
        const frame = machine.advance(dt, now);
        const drawn = vertical
            ? {
                  ...frame,
                  bar: flip(frame.bar),
                  pill: flip(frame.pill),
                  lens: flip(frame.lens),
                  hoverPill: frame.hoverPill && flip(frame.hoverPill),
              }
            : frame;
        // Down the side the library would measure the pill from the wrong edge and square it.
        const segment = vertical ? "capsule" : null;
        const shapes = lensShapes(drawn, { bar: [radius, radius, radius, radius], segment, restBar: bar, selectionColor });
        // Pages outside the bar, such as Search, have no tab to mark: keep the bar, drop the pill.
        const unmarked = selected() < 0 && !machine.touching && !frame.moving;
        return { shapes: unmarked ? shapes.slice(0, 1) : shapes, moving: frame.moving };
    });

    const select = () => {
        const index = selected();
        // A page kept in the background is not the one being navigated.
        if (index < 0 || !el.offsetParent) return;
        if (machine && !machine.touching && machine.selected !== index) {
            machine.select(index);
            motion.wake();
        }
    };
    const under = (target: EventTarget | null) =>
        items.findIndex((item) => target instanceof Node && item.contains(target));

    const stopPress = onPress(el, {
        down: (event) => {
            const index = under(event.target);
            if (!machine || index < 0 || event.metaKey || event.ctrlKey || event.shiftKey) return false;
            machine.press(index, along(pointIn(event, el)), performance.now());
            motion.wake();
            return true;
        },
        move: (event) => {
            machine?.move(along(pointIn(event, el)));
            motion.wake();
        },
        up: (event, commit) => {
            if (!machine) return;
            const dragged = machine.dragging;
            const index = machine.release(commit, performance.now());
            motion.wake();
            // A tap is an ordinary click on the link; a drag opens where the lens settles.
            if (dragged) {
                swallowClick();
                if (commit && index !== selected()) items[index]?.click();
            }
        },
    });
    const hover = (event: PointerEvent) => {
        const index = event.type === "pointerleave" ? -1 : under(event.target);
        machine?.hover(index < 0 ? null : index);
        motion.wake();
    };
    // Dragging a link would start the browser's own drag and cancel the press.
    const noDrag = (event: Event) => event.preventDefault();
    el.addEventListener("pointerover", hover);
    el.addEventListener("pointerleave", hover);
    el.addEventListener("dragstart", noDrag);

    const resize = new ResizeObserver(relayout);
    resize.observe(el);
    const changes = new MutationObserver((records) => {
        if (records.some((r) => r.type === "childList" && !isCanvas(r))) relayout();
        select();
    });
    changes.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    const theme = new MutationObserver(() => {
        selectionColor = themeColor("--mg-accent-text");
        motion.wake();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    relayout();
    select();

    return () => {
        stopPress();
        motion.stop();
        resize.disconnect();
        changes.disconnect();
        theme.disconnect();
        el.removeEventListener("pointerover", hover);
        el.removeEventListener("pointerleave", hover);
        el.removeEventListener("dragstart", noDrag);
    };
}

const isCanvas = (record: MutationRecord) =>
    [...record.addedNodes, ...record.removedNodes].every((n) => n instanceof Element && n.matches("[data-lg-canvas]"));

/** Fade a thumb's solid face as it lifts into glass; the theme reads the variable. */
const lift = (thumb: HTMLElement, progress: number) =>
    progress > 0 ? thumb.style.setProperty("--mg-lift", String(progress)) : thumb.style.removeProperty("--mg-lift");

/** Glass drawn only as a thumb's lens, with room for it to grow. */
export function addThumb(scene: GlassScene, thumb: HTMLElement): GlassSurfaceHandle {
    const { offsetWidth: width, offsetHeight: height } = thumb;
    return scene.addSurface(thumb, {
        material: "clear",
        radius: "capsule",
        body: false,
        lensHeight: Math.ceil(height * 1.7),
        overhang: Math.ceil(width * 0.62),
    });
}

/** GlassSwitch: the thumb lifts into a lens while held and can be dragged across. */
export function glassSwitch(scene: GlassScene, toggle: HTMLElement): Cleanup | void {
    const track = toggle.firstElementChild;
    if (!(track instanceof HTMLElement)) return;
    const thumb = document.createElement("div");
    thumb.className = "mg-switch-thumb";
    track.append(thumb);
    const surface = addThumb(scene, thumb);
    const checked = () => toggle.getAttribute("aria-checked") === "true" || toggle.classList.contains("checked");
    const machine = createSwitchMachine(checked(), motionOptions);

    let travel = 0;
    /** Show the state without animating: frames only run while the renderer does. */
    const rest = () => {
        if (thumb.hasAttribute("data-lg-entered")) return;
        thumb.style.translate = `${checked() ? travel : 0}px 0`;
        toggle.toggleAttribute("data-mg-on", checked());
    };
    const measure = () => {
        travel = Math.max(0, track.clientWidth - thumb.offsetWidth - 2 * thumb.offsetLeft);
        machine.layout({ width: track.clientWidth, travel, rtl: false });
        rest();
        motion.wake();
    };
    const motion = animate(scene, surface, "thumb", (now, dt) => {
        const frame = machine.advance(dt, now);
        thumb.style.translate = `${frame.offset}px 0`;
        lift(thumb, frame.progress);
        toggle.toggleAttribute("data-mg-on", frame.on);
        return { shapes: thumbShapes(surface.size, frame, false, "switch"), moving: frame.moving };
    });
    const sync = () => {
        machine.setChecked(checked());
        rest();
        motion.wake();
    };

    const stopPress = onPress(toggle, {
        down: (event) => {
            if (toggle.matches(".disabled, [aria-disabled='true']")) return false;
            measure();
            machine.press(pointIn(event, track).x, performance.now());
            motion.wake();
            return true;
        },
        move: (event) => {
            machine.drag(pointIn(event, track).x);
            motion.wake();
        },
        up: (_event, commit) => {
            const result = machine.release(commit, performance.now());
            motion.wake();
            if (result === null) return;
            swallowClick();
            if (result !== checked()) toggle.click();
            // Stremio saves settings asynchronously and may refuse a change.
            setTimeout(sync, 600);
        },
    });
    const changes = new MutationObserver(sync);
    changes.observe(toggle, { attributes: true, attributeFilter: ["aria-checked", "class"] });
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    measure();

    return () => {
        stopPress();
        changes.disconnect();
        resize.disconnect();
        motion.stop();
        surface.remove();
        thumb.remove();
        toggle.removeAttribute("data-mg-on");
    };
}

/** Between a level and its capsule's edge, px. */
const LEVEL_INSET = 2;

/**
 * A capsule that fills with a lens up to its level (`data-mg-level`, 0 to 1). Held, the lens is
 * exactly where the pointer is; the keys and the mute button send it there on a spring.
 */
export function glassLevel(scene: GlassScene, surface: GlassSurfaceHandle): Cleanup {
    const el = surface.element;
    const level = () => Number(el.dataset.mgLevel) || 0;
    const at = createSpring(level());
    const motion = animate(scene, surface, "level", (_now, dt) => {
        const moving = stepSpring(at, dt);
        const { width, height } = surface.size;
        const tall = height - 2 * LEVEL_INSET;
        const rect = { x: LEVEL_INSET, y: LEVEL_INSET, width: Math.max(tall, at.value * width - 2 * LEVEL_INSET), height: tall };
        return { shapes: [{ role: "pill", rect, radii: uniformRadii(tall / 2), lift: 0, magnify: 1, alpha: 1, merge: 0, tint: LEVEL_TINT, light: 0 }], moving };
    });
    const changes = new MutationObserver(() => {
        if (el.matches(":active") || prefersReducedMotion.matches) springSet(at, level());
        else springTo(at, level(), LEVEL_SPRING);
        motion.wake();
    });
    changes.observe(el, { attributes: true, attributeFilter: ["data-mg-level"] });
    const resize = new ResizeObserver(motion.wake);
    resize.observe(el);
    return () => {
        changes.disconnect();
        resize.disconnect();
        motion.stop();
    };
}

/** GlassSlider: Stremio moves the thumb and the value; the thumb lifts into a lens. */
export function glassSlider(scene: GlassScene, slider: HTMLElement, thumbSelector: string): Cleanup | void {
    const thumb = slider.querySelector<HTMLElement>(thumbSelector);
    if (!thumb) return;
    const surface = addThumb(scene, thumb);
    const machine = createSliderMachine(motionOptions);
    const motion = animate(scene, surface, "thumb", (now, dt) => {
        const frame = machine.advance(dt, now, rectIn(thumb, slider).x);
        lift(thumb, frame.progress);
        return { shapes: thumbShapes(surface.size, frame, false, "slider"), moving: frame.moving || machine.pressed };
    });
    const stopPress = onPress(slider, {
        down: () => {
            machine.press(performance.now());
            motion.wake();
            return true;
        },
        move: motion.wake,
        up: () => {
            machine.release(performance.now());
            motion.wake();
        },
    });
    return () => {
        stopPress();
        motion.stop();
        lift(thumb, 0);
        surface.remove();
    };
}
