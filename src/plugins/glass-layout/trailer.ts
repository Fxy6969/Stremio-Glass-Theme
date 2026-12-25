/**
 * A title's trailer, playing without sound in place of its artwork.
 *
 * It is a plain video, never a page in a frame: the app opens every frame's
 * address in the browser instead. The files' addresses come from Trailerio, a
 * Stremio add-on that lists the official ones.
 */
import { button, el, GLYPHS, icon } from "../../core/ui";
import type { Cleanup } from "../../core/dom";

const WAIT_MS = 2000;
/** Trailers open with a rating card or in the dark. */
const SKIP_S = 6;
const GIVE_UP_MS = 12000;
const SOURCE = "https://trailerio.plaio.cc/meta";

interface Found {
    trailers?: string;
    provider?: string;
}

/** Studio masters are many times the size of the same film made for the web, and small ones look it. */
const rank = (t: Found) => (/\/mezzanine\//.test(t.trailers ?? "") ? 1 : 0) + (/\b(SD|240p|360p|480p)\b/.test(t.provider ?? "") ? 2 : 0) + (/4K/.test(t.provider ?? "") ? 1 : 0);

async function trailersOf(type: string, id: string): Promise<string[]> {
    if (!/^tt\d+$/.test(id)) return [];
    const answer = await fetch(`${SOURCE}/${type === "movie" ? "movie" : "series"}/${id}.json`, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) return [];
    const links = ((await answer.json()) as { meta?: { links?: Found[] } }).meta?.links ?? [];
    return links
        .filter((t) => t.trailers?.startsWith("https://"))
        .sort((a, b) => rank(a) - rank(b))
        .map((t) => t.trailers!);
}

export function mountTrailer(box: HTMLElement, type: string, id: string): Cleanup {
    let stop: Cleanup = () => {};
    let gone = false;

    const play = (urls: string[]) => {
        const [url, ...others] = urls;
        if (gone || !url) return;
        const holder = el("div", "mg-trailer");
        const film = el("video", "");
        film.muted = true;
        film.autoplay = true;
        film.playsInline = true;
        film.disablePictureInPicture = true;
        film.setAttribute("aria-label", "Trailer");
        const sound = button("Sound on", icon(GLYPHS.mute), "round", () => {
            film.muted = !film.muted;
            film.volume = 0.7;
            sound.replaceChildren(icon(film.muted ? GLYPHS.mute : GLYPHS.sound));
            sound.dataset.mgTip = film.muted ? "Sound on" : "Sound off";
            sound.setAttribute("aria-label", sound.dataset.mgTip);
        });
        sound.classList.add("mg-trailer-sound");
        holder.append(film);
        let shown = false;
        const next = () => {
            stop();
            if (!shown) play(others);
        };
        const timer = window.setTimeout(next, GIVE_UP_MS);
        film.addEventListener("error", next);
        film.addEventListener("ended", next);
        film.addEventListener("loadedmetadata", () => {
            if (film.duration > 40) film.currentTime = SKIP_S;
        });
        film.addEventListener("timeupdate", () => {
            if (shown || film.seeking || film.paused || film.currentTime === 0) return;
            shown = true;
            clearTimeout(timer);
            box.dataset.mgTrailer = "";
            box.append(sound);
        });
        // Off screen it rests.
        const seen = new IntersectionObserver(([entry]) => {
            if (!shown) return;
            if (entry.isIntersecting) void film.play().catch(() => {});
            else film.pause();
        }, { threshold: 0.25 });
        seen.observe(box);
        const picture = box.querySelector(".mg-sheet-picture");
        if (picture) picture.after(holder);
        else box.prepend(holder);
        film.src = url;

        stop = () => {
            stop = () => {};
            clearTimeout(timer);
            seen.disconnect();
            delete box.dataset.mgTrailer;
            sound.remove();
            const end = () => {
                film.pause();
                film.removeAttribute("src");
                film.load();
                holder.remove();
            };
            if (shown && !gone) setTimeout(end, 700);
            else end();
        };
    };
    const found = trailersOf(type, id).catch(() => []);
    const start = window.setTimeout(() => void found.then(play), WAIT_MS);
    return () => {
        gone = true;
        clearTimeout(start);
        stop();
    };
}
