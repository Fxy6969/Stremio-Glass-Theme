/**
 * A title's trailer, playing without sound in place of its artwork.
 *
 * It is a plain video, never a page in a frame: the app opens every frame's
 * address in the browser instead. The files' addresses come from Trailerio, a
 * Stremio add-on that lists the official ones.
 */
import { button, el, GLYPHS, icon } from "../../core/ui";
import type { Cleanup } from "../../core/dom";
import { preference } from "./preferences";

/** Trailers open with a rating card or in the dark. */
const SKIP_S = 6;
const GIVE_UP_MS = 12000;
const HEDGE_MS = 1200;
const SOURCE = "https://trailerio.plaio.cc/meta";

interface Found {
    trailers?: string;
    provider?: string;
}

/** Studio masters are many times the size of the same film made for the web, and small ones look it. */
const rank = (t: Found) => (/\/mezzanine\//.test(t.trailers ?? "") ? 1 : 0) + (/\b(SD|240p|360p|480p)\b/.test(t.provider ?? "") ? 2 : 0) + (/4K/.test(t.provider ?? "") ? 1 : 0);

const found = new Map<string, Promise<string[]>>();
/** Asked for when a card is looked at, so that it is here when the title opens. */
export function findTrailers(type: string, id: string): Promise<string[]> {
    if (!preference("trailers") || !/^tt\d+$/.test(id)) return Promise.resolve([]);
    let urls = found.get(id);
    if (!urls) {
        urls = ask(type, id);
        found.set(id, urls);
        urls.catch(() => found.delete(id));
    }
    return urls;
}

async function ask(type: string, id: string): Promise<string[]> {
    const answer = await fetch(`${SOURCE}/${type === "movie" ? "movie" : "series"}/${id}.json`, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) return [];
    const links = ((await answer.json()) as { meta?: { links?: Found[] } }).meta?.links ?? [];
    return links
        .filter((t) => t.trailers?.startsWith("https://"))
        .sort((a, b) => rank(a) - rank(b))
        .map((t) => t.trailers!);
}

interface Try {
    drop(slowly: boolean): void;
}

/**
 * Play the first address that gets going. One that has not after a moment gets
 * company from the next, and whichever plays first stays.
 */
export function mountTrailer(box: HTMLElement, type: string, id: string): Cleanup {
    let gone = false;
    let shown: Try | null = null;
    let timer = 0;
    let rest: string[] = [];
    const tries = new Set<Try>();
    const seen = new IntersectionObserver(([entry]) => {
        const film = shown && box.querySelector<HTMLVideoElement>(".mg-trailer video");
        if (!film) return;
        // Off screen it rests.
        if (entry.isIntersecting) void film.play().catch(() => {});
        else film.pause();
    }, { threshold: 0.25 });
    seen.observe(box);

    const next = () => {
        clearTimeout(timer);
        const url = rest.shift();
        if (gone || shown || !url) return;
        start(url);
        timer = window.setTimeout(next, HEDGE_MS);
    };

    const start = (url: string) => {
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
        const one: Try = {
            drop(slowly) {
                clearTimeout(limit);
                tries.delete(one);
                const end = () => {
                    film.pause();
                    film.removeAttribute("src");
                    film.load();
                    holder.remove();
                };
                if (shown === one) {
                    delete box.dataset.mgTrailer;
                    sound.remove();
                }
                if (slowly) setTimeout(end, 700);
                else end();
            },
        };
        const over = () => {
            const was = shown === one;
            one.drop(was);
            if (!was && tries.size === 0) next();
        };
        const limit = window.setTimeout(over, GIVE_UP_MS);
        film.addEventListener("error", over);
        film.addEventListener("ended", over);
        // Lists of parts do not read the time in the address.
        film.addEventListener("loadedmetadata", () => {
            if (film.duration > 40 && film.currentTime < SKIP_S) film.currentTime = SKIP_S;
        });
        film.addEventListener("timeupdate", () => {
            if (shown || film.seeking || film.paused || film.currentTime === 0) return;
            shown = one;
            clearTimeout(limit);
            clearTimeout(timer);
            for (const other of [...tries]) if (other !== one) other.drop(false);
            box.dataset.mgTrailer = "";
            box.append(sound);
        });
        tries.add(one);
        const picture = box.querySelector(".mg-sheet-picture");
        if (picture) picture.after(holder);
        else box.prepend(holder);
        // The time is part of the address, so that the opening is never fetched.
        film.src = `${url}#t=${SKIP_S}`;
    };

    void findTrailers(type, id).then((urls) => {
        rest = [...urls];
        next();
    }, () => {});
    return () => {
        gone = true;
        clearTimeout(timer);
        seen.disconnect();
        for (const one of [...tries]) one.drop(false);
    };
}
