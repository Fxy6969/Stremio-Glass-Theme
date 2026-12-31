/**
 * Ambient: the light a featured title throws on the page around it.
 *
 * Painted once, small, in the page's own tone and already faded out at the
 * bottom. A CSS blur or mask would be redone by the GPU on every frame, and
 * the live glass cannot see masks at all.
 */
import { readable } from "../../core/net";
import { el } from "../../core/ui";

const WIDTH = 96;
const HEIGHT = 64;

const clamp = (n: number) => Math.min(255, Math.max(0, n));

function paint(image: HTMLImageElement, light: boolean): string {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return "";
    // Down to a handful of pixels and back up is a blur that costs nothing.
    canvas.width = 4;
    canvas.height = 3;
    context.drawImage(image, 0, 0, 4, 3);
    const mid = document.createElement("canvas");
    mid.width = WIDTH;
    mid.height = HEIGHT;
    const out = mid.getContext("2d");
    if (!out) return "";
    out.imageSmoothingQuality = "high";
    out.drawImage(canvas, 0, 0, WIDTH, HEIGHT);
    const pixels = out.getImageData(0, 0, WIDTH, HEIGHT);
    const { data } = pixels;
    // Dark artwork made light would come out as every colour at once; hold it to its main one.
    const main = [0, 0, 0];
    let weight = 0;
    for (let i = 0; i < data.length; i += 4) {
        const spread = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) + 1;
        weight += spread;
        main.forEach((_, k) => (main[k] += data[i + k] * spread));
    }
    const keep = light ? 0.35 : 0.45;
    for (let i = 0; i < data.length; i += 4) {
        const [r, g, b] = main.map((sum, k) => (sum / weight) * (1 - keep) + data[i + k] * keep);
        const grey = 0.3 * r + 0.59 * g + 0.11 * b;
        const peak = Math.max(r, g, b, 1);
        [r, g, b].forEach((c, k) => {
            // A little richer than the picture, then most of the way to white, or as it is in a dark room.
            const rich = clamp(grey + (c - grey) * 1.25) * (light ? 230 / peak : 1);
            data[i + k] = clamp(light ? 255 - (255 - rich) * 0.5 : rich);
        });
        const down = Math.floor(i / 4 / WIDTH) / (HEIGHT - 1);
        const fade = 1 - Math.min(1, Math.max(0, (down - 0.35) / 0.65));
        data[i + 3] = 255 * fade * fade * (3 - 2 * fade);
    }
    out.putImageData(pixels, 0, 0);
    return mid.toDataURL("image/png");
}

/** A layer that lights itself with whichever picture it was last given. */
export function createGlow(): { node: HTMLElement; light(url: string | null): void } {
    const node = el("div", "mg-glow");
    node.setAttribute("aria-hidden", "true");
    let wanted: string | null = null;
    const show = async () => {
        const url = wanted;
        if (!url) return;
        const image = new Image();
        image.crossOrigin = "anonymous";
        image.src = readable(url);
        try {
            await image.decode();
            if (url !== wanted) return;
            const next = el("img", "");
            next.alt = "";
            next.src = paint(image, document.documentElement.dataset.theme === "light");
            const old = [...node.children];
            node.append(next);
            next.addEventListener("animationend", () => old.forEach((n) => n.remove()), { once: true });
        } catch {
            // No picture, or a host that forbids reading it: keep the light there is.
        }
    };
    const theme = new MutationObserver(() => {
        if (node.isConnected) void show();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return {
        node,
        light(url) {
            wanted = url;
            void show();
        },
    };
}
