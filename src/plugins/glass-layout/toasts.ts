/**
 * Stremio's toasts, which it puts up and takes away between two frames. They
 * slide in (titles.css); here one that is taken away stays on a moment to
 * leave, and those under it move up.
 */
import { byClass, watch, type Cleanup } from "../../core/dom";

const LEAVE_MS = 260;
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function mountToasts(): Cleanup {
    return watch(byClass("toasts-container"), (box) => {
        const spots = new Map<HTMLElement, DOMRect>();
        const measure = () => {
            spots.clear();
            // Where it stands, not where its entrance has it right now.
            for (const node of box.children) {
                if (!(node instanceof HTMLElement)) continue;
                const base = box.getBoundingClientRect();
                spots.set(node, new DOMRect(base.x + node.offsetLeft - box.scrollLeft, base.y + node.offsetTop - box.scrollTop, node.offsetWidth, node.offsetHeight));
            }
        };
        const changes = new MutationObserver((records) => {
            const before = new Map(spots);
            for (const node of records.flatMap((r) => [...r.removedNodes])) {
                const spot = node instanceof HTMLElement ? before.get(node) : undefined;
                if (!(node instanceof HTMLElement) || !spot || node.isConnected) continue;
                node.style.cssText = `position:fixed;left:${spot.x}px;top:${spot.y}px;width:${spot.width + 1}px;box-sizing:border-box;margin:0;transition:none`;
                node.inert = true;
                document.body.append(node);
                // Settled where it stood, and only then on its way: put back, it would come in again.
                void node.offsetWidth;
                node.style.transition = "";
                node.dataset.mgLeaving = "";
                setTimeout(() => node.remove(), LEAVE_MS);
            }
            measure();
            if (calm.matches) return;
            for (const [node, spot] of spots) {
                const by = (before.get(node)?.y ?? spot.y) - spot.y;
                if (by) node.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 400, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
            }
        });
        changes.observe(box, { childList: true });
        measure();
        return () => changes.disconnect();
    });
}
