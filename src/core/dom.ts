/**
 * Shared DOM helpers for every Refract plugin.
 *
 * Stremio Web is a React app whose class names end in a build hash
 * (`nav-content-container-zl9hQ`). The hash changes between Stremio releases,
 * so plugins match the stable prefix through `byClass()` instead.
 */

export type Cleanup = () => void;

/** Selector for an element whose class starts with `name-` (hash-agnostic). */
export function byClass(name: string): string {
    return `:is([class^="${name}-"], [class*=" ${name}-"])`;
}

/**
 * Whether an element has the class `name` plus only a build hash, for names
 * that are a prefix of others (`button-Ab1cD`, not `button-container-Ab1cD`).
 */
export function hasClass(el: Element, name: string): boolean {
    return Array.from(el.classList).some((c) => c.startsWith(`${name}-`) && /^[\w-]{5}$/.test(c.slice(name.length + 1)));
}

interface Watcher {
    selector: string;
    mount: (el: HTMLElement) => Cleanup | void;
    mounted: Map<HTMLElement, Cleanup | void>;
}

const watchers = new Set<Watcher>();
let observer: MutationObserver | null = null;
let scheduled = false;

function scan(): void {
    scheduled = false;
    for (const w of watchers) {
        for (const [el, cleanup] of w.mounted) {
            if (!el.isConnected) {
                w.mounted.delete(el);
                runCleanup(cleanup);
            }
        }
        document.querySelectorAll<HTMLElement>(w.selector).forEach((el) => {
            if (w.mounted.has(el)) return;
            let cleanup: Cleanup | void = undefined;
            try {
                cleanup = w.mount(el);
            } catch (err) {
                console.error("[Refract] mount failed for", w.selector, err);
            }
            w.mounted.set(el, cleanup);
        });
    }
}

function runCleanup(cleanup: Cleanup | void): void {
    try {
        cleanup?.();
    } catch (err) {
        console.error("[Refract] cleanup failed", err);
    }
}

function schedule(): void {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
}

/**
 * Call `mount` for every element matching `selector`, now and whenever one is
 * added. The cleanup it returns runs when that element leaves the page or the
 * returned function is called. All watchers share one MutationObserver, batched
 * to one scan per animation frame.
 */
export function watch(selector: string, mount: (el: HTMLElement) => Cleanup | void): Cleanup {
    const w: Watcher = { selector, mount, mounted: new Map() };
    watchers.add(w);
    if (!observer) {
        observer = new MutationObserver(schedule);
        observer.observe(document.documentElement, { childList: true, subtree: true });
    }
    schedule();
    return () => {
        watchers.delete(w);
        for (const cleanup of w.mounted.values()) runCleanup(cleanup);
        w.mounted.clear();
        if (watchers.size === 0) {
            observer?.disconnect();
            observer = null;
        }
    };
}

/** Add a <style> element once per id; returns a cleanup that removes it. */
export function injectStyle(id: string, css: string): Cleanup {
    let el = document.getElementById(id) as HTMLStyleElement | null;
    if (!el) {
        el = document.createElement("style");
        el.id = id;
        el.textContent = css;
        document.head.appendChild(el);
    }
    return () => el?.remove();
}
