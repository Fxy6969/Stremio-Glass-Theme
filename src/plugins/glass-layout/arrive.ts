/** Pictures fade in as they arrive, on our pages and Stremio's. One seen before is simply there. */
import { byClass, type Cleanup } from "../../core/dom";

const PICTURES = `.mg-card-art > img, .mg-episode-still img, .mg-person img, .mg-hover-art img, ${byClass("meta-item-container")} ${byClass("poster-image")}`;
const seen = new Set<string>();

export function mountArrivals(): Cleanup {
    const loaded = (event: Event) => {
        const image = event.target;
        if (!(image instanceof HTMLImageElement) || seen.has(image.src) || !image.matches(PICTURES)) return;
        seen.add(image.src);
        image.dataset.mgFresh = "";
        image.addEventListener("animationend", () => delete image.dataset.mgFresh, { once: true });
    };
    // A picture's load does not bubble, but it can be caught on the way down.
    document.addEventListener("load", loaded, true);
    return () => document.removeEventListener("load", loaded, true);
}
