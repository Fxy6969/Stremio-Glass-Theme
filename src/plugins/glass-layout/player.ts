/**
 * The player: Stremio's own controls laid out as a glass card among widgets
 * (widgets.ts) or as traditional buttons over the picture, the marks and buttons for intros and recaps, and the pause screen.
 *
 * Stremio's buttons and seek bar stay the ones in use, so its menus and the
 * app's frame previews and chapter marks go on working; this only names them
 * (data-mg-part) for the styles to place, and adds what is missing.
 */
import { byClass, watch, type Cleanup } from "../../core/dom";
import { artOf, minutes, onState, playing, type Playing, type Title, type Video } from "../../core/titles";
import { artwork, button, el, GLYPHS, icon, logo, small } from "../../core/ui";
import { mountFilm } from "./film";
import { createGlow } from "./glow";
import { openMenu, type MenuItem } from "./menu";
import { onPreference, preference, setPreference } from "./preferences";
import { segmentsOf, SEGMENT_NAMES, type Segment } from "./skip";
import { mountWidgets } from "./widgets";

const TICK_MS = 250;
const STEP_S = 10;
/** A pause shorter than this is only a pause. */
const PAUSE_MS = 900;
const UNDO_MS = 6000;
const ARRIVE_MS = 4000;

type Part = "play" | "next" | "volume" | "level" | "stats" | "speed" | "cast" | "subtitles" | "audio" | "episodes" | "scale" | "pip" | "options";
/** By the name of the icon Stremio puts on each button. */
const PART_OF: Array<[RegExp, Part]> = [
    [/^(play|pause)$/, "play"],
    [/^next$/, "next"],
    [/^volume/, "volume"],
    [/^network$/, "stats"],
    [/^speed$/, "speed"],
    [/^cast$/, "cast"],
    [/^subtitles$/, "subtitles"],
    [/^audio-tracks$/, "audio"],
    [/^episodes$/, "episodes"],
    [/^video-scale/, "scale"],
    [/^pip/, "pip"],
    [/^more-horizontal$/, "options"],
];
const NAMES: Record<Exclude<Part, "level">, string> = {
    play: "Play or pause",
    next: "Next episode",
    volume: "Sound on or off",
    stats: "Statistics",
    speed: "Playback speed",
    cast: "Play on another device",
    subtitles: "Subtitles",
    audio: "Audio",
    episodes: "Episodes",
    scale: "Picture size",
    pip: "Picture in picture",
    options: "More options",
};
const KEYS: Partial<Record<Part, string>> = { play: "Space", next: "⇧N", volume: "M", subtitles: "S", audio: "A", episodes: "I" };

/** What Stremio's buttons wear in place of its own icons; play and volume change with the film. */
const LOOKS: Partial<Record<Part, string>> = {
    next: GLYPHS.skip,
    subtitles: GLYPHS.captions,
    audio: GLYPHS.audio,
    episodes: GLYPHS.episodes,
    speed: GLYPHS.speed,
    cast: GLYPHS.cast,
    pip: GLYPHS.pip,
};

interface IconProps {
    props?: { name?: unknown; children?: unknown };
}

/** The icon's name is not in the page, but React keeps it beside the button. */
function iconOf(node: Element): string {
    const key = Object.keys(node).find((k) => k.startsWith("__reactProps$"));
    const children = key ? (node as unknown as Record<string, { children?: unknown }>)[key]?.children : undefined;
    const found = [children].flat(3).find((c) => typeof (c as IconProps)?.props?.name === "string") as IconProps | undefined;
    return (found?.props?.name as string) ?? "";
}

/** Where a Stremio slider stands, 0 to 1: its thumb's margin, "calc(100% * 0.52)" or the browser's shorter "calc(52%)". */
function levelOf(slider: Element): number {
    const thumb = slider.querySelector<HTMLElement>(byClass("thumb"));
    const numbers = (thumb?.style.marginLeft.match(/[\d.]+/g) ?? ["0"]).map(Number);
    return Math.min(1, Math.max(0, numbers.reduce((a, b) => a * b, 1) / 100));
}

/** A soft, dark copy of the artwork that is lost towards the top. Painted once: a CSS blur would be redone on every frame of the fade. */
function mist(t: Title): HTMLCanvasElement {
    const canvas = el("canvas", "mg-pause-mist");
    const image = new Image();
    image.onload = () => {
        const tiny = el("canvas", "");
        [tiny.width, tiny.height] = [12, 7];
        tiny.getContext("2d")?.drawImage(image, 0, 0, 12, 7);
        [canvas.width, canvas.height] = [192, 108];
        const pen = canvas.getContext("2d");
        if (!pen) return;
        pen.imageSmoothingQuality = "high";
        pen.drawImage(tiny, 0, 0, 192, 108);
        pen.globalAlpha = 0.5;
        pen.fillRect(0, 0, 192, 108);
        // Rubbed out row by row: all of it at the top, none from two thirds down.
        pen.globalCompositeOperation = "destination-out";
        for (let y = 0; y < 108; y++) {
            const down = Math.min(1, Math.max(0, (y / 108 - 0.34) / 0.34));
            pen.globalAlpha = 1 - down * down * (3 - 2 * down);
            pen.fillRect(0, y, 192, 1);
        }
    };
    const url = small(artOf(t));
    if (url) image.src = url;
    return canvas;
}

const code = (v: Video | undefined) => (v?.season != null && v.episode != null ? `S${v.season} E${v.episode}` : "");
/** The app's stand-in for its own player, or the page's video. */
/** The app's own film, never a trailer that is still on the page. */
const film = () => document.querySelector<HTMLVideoElement>(`#stremio-shell-bridge-video, ${byClass("player-container")} video`);

function mountPlayer(container: HTMLElement): Cleanup {
    const stops: Cleanup[] = [];
    let controls: HTMLElement | null = null;
    let state: Playing | undefined;
    let meta: Title | undefined;
    let episode: Video | undefined;
    let video = "";
    let segments: Segment[] = [];
    /** Skipped by itself once; after going back it is up to the viewer. */
    let skipped = new Set<Segment>();

    const part = (name: Part) => controls?.querySelector<HTMLElement>(`[data-mg-part="${name}"]`) ?? null;
    const usable = (name: Part) => {
        const node = part(name);
        return node && !node.classList.contains("disabled") ? node : null;
    };
    const seek = (to: number) => {
        const f = film();
        if (f && Number.isFinite(f.duration)) f.currentTime = Math.max(0, Math.min(to, f.duration - 1));
    };
    const step = (by: number) => seek((film()?.currentTime ?? 0) + by);

    // ---------- The bar ----------
    const now = el("div", "mg-now");
    const thumb = el("div", "mg-now-art");
    const text = el("div", "mg-now-text");
    now.append(thumb, text);
    const behind = button(`Back ${STEP_S} seconds`, icon(GLYPHS.behind), "round", () => step(-STEP_S));
    const ahead = button(`Ahead ${STEP_S} seconds`, icon(GLYPHS.ahead), "round", () => step(STEP_S));
    for (const b of [behind, ahead]) b.append(el("span", "mg-ten", String(STEP_S)));
    behind.dataset.mgPart = "behind";
    ahead.dataset.mgPart = "ahead";
    const more = button("More", icon(GLYPHS.more), "round", () =>
        openMenu(
            more,
            [
                ...(traditional() ? ([] as const) : (["audio", "episodes"] as const)),
                ...(["speed", "scale", "cast", "pip", "stats", "options"] as const),
            ]
                .flatMap((name): MenuItem[] => {
                    const node = usable(name);
                    return node ? [{ label: NAMES[name], run: () => node.click() }] : [];
                }),
        ),
    );
    more.dataset.mgPart = "more";
    more.setAttribute("aria-haspopup", "menu");

    const tiles = button("Widgets", icon(GLYPHS.widgets), "round", () => {
        const playing = preference("widgetsPlaying");
        openMenu(tiles, [
            { label: "Edit widgets", glyph: GLYPHS.widgets, run: () => widgets.arrange() },
            { label: playing ? "Hide while playing" : "Show while playing", glyph: playing ? GLYPHS.hide : GLYPHS.eye, run: () => setPreference("widgetsPlaying", !playing) },
        ]);
    });
    tiles.dataset.mgPart = "widgets";
    tiles.setAttribute("aria-haspopup", "menu");

    // ---------- Icons and the volume ----------
    const fill = el("span", "mg-level-fill");
    const percent = el("span", "mg-level-value");
    const wear = (node: HTMLElement | null, glyph: string | undefined) => {
        if (!node || !glyph || node.dataset.mgLook === glyph) return;
        node.dataset.mgLook = glyph;
        node.querySelector(":scope > .mg-look")?.remove();
        const look = icon(glyph);
        look.classList.add("mg-look");
        node.append(look);
    };
    /** Stremio keeps the volume; this shows it as a glass capsule that fills up. */
    const dress = () => {
        const f = film();
        wear(part("play"), f?.paused === false ? GLYPHS.pause : GLYPHS.play);
        for (const [name, glyph] of Object.entries(LOOKS)) wear(part(name as Part), glyph);
        const level = part("level");
        if (!level) return;
        const at = levelOf(level);
        wear(part("volume"), at === 0 || f?.muted ? GLYPHS.mute : at < 0.5 ? GLYPHS.soft : GLYPHS.sound);
        if (fill.parentElement !== level) level.append(fill, percent);
        const words = String(Math.round(at * (level.querySelector(byClass("audio-boost")) ? 200 : 100)));
        if (level.dataset.mgLevel === at.toFixed(3) && percent.textContent === words) return;
        level.dataset.mgLevel = at.toFixed(3);
        fill.style.setProperty("--mg-level", at.toFixed(3));
        percent.textContent = words;
    };
    for (const type of ["play", "pause", "volumechange"]) {
        container.addEventListener(type, dress, true);
        stops.push(() => container.removeEventListener(type, dress, true));
    }

    const name = (bar: HTMLElement) => {
        for (const node of bar.querySelectorAll<HTMLElement>(byClass("control-bar-button"))) {
            const found = PART_OF.find(([pattern]) => pattern.test(iconOf(node)))?.[1];
            if (!found || found === "level") continue;
            node.dataset.mgPart = found;
            node.dataset.mgTip = NAMES[found];
            node.setAttribute("aria-label", NAMES[found]);
            node.removeAttribute("title");
            if (KEYS[found]) node.dataset.mgKeys = KEYS[found];
        }
        const level = bar.querySelector<HTMLElement>(byClass("volume-slider"));
        if (level) level.dataset.mgPart = "level";
        dress();
    };

    // ---------- The two ways to lay it out ----------
    const traditional = () => preference("playerControls") === "traditional";
    const start = () => seek(0);
    const chips = el("div", "mg-chips");
    const capsules = ["tools", "words"].map((name) => {
        const node = el("div", "mg-capsule");
        node.dataset.for = name;
        node.dataset.mgGlass = "capsule";
        return node;
    });
    const showing = () => !screen && (!container.className.includes("overlayHidden") || "mgArranging" in container.dataset || container.querySelector("[data-mg-open]") !== null || offer.hasAttribute("data-on"));
    const picture = mountFilm(container, film, showing);
    const widgets = mountWidgets({
        container,
        film,
        now: () => ({ meta, next: state?.nextVideo ?? undefined }),
        playNext: () => usable("next")?.click(),
        pause: () => {
            if (!film()?.paused) part("play")?.click();
        },
        moved: () => picture.place(),
    });
    stops.push(picture.stop, widgets.stop);
    const glass = (node: Element | null, kind: string | null) => {
        if (!(node instanceof HTMLElement)) return;
        // Setting the same value again would still wake the Glass Engine.
        if ((node.dataset.mgGlass ?? null) === kind) return;
        if (kind) node.dataset.mgGlass = kind;
        else delete node.dataset.mgGlass;
    };
    const lay = () => {
        const old = traditional();
        container.dataset.mgControls = old ? "traditional" : "widgets";
        container.toggleAttribute("data-mg-tiles-wait", !preference("widgetsPlaying"));
        glass(part("level"), "level");
        glass(controls, old ? null : "card");
        for (const node of [behind, ahead, part("play")]) glass(node, old ? "orb" : null);
        for (const node of container.querySelectorAll(`${byClass("nav-bar-layer")} ${byClass("player-button")}, ${byClass("nav-bar-layer")} ${byClass("back-button-container")}`)) glass(node, "orb");
        const has = `${Boolean(usable("episodes"))} ${Boolean(usable("next"))}`;
        if (chips.dataset.has !== has) {
            chips.dataset.has = has;
            chips.replaceChildren(
                ...[
                    button("From the start", icon(GLYPHS.behind), "plain", start),
                    usable("episodes") && button("Episodes", icon(GLYPHS.episodes), "plain", () => usable("episodes")?.click()),
                    usable("next") && button("Next episode", icon(GLYPHS.skip, true), "plain", () => usable("next")?.click()),
                ].filter((n): n is HTMLButtonElement => n instanceof HTMLElement),
            );
            for (const chip of chips.children) glass(chip, "orb");
        }
        picture.place();
    };

    // ---------- Intros and recaps ----------
    const marks = el("div", "mg-marks");
    const drawMarks = () => {
        const length = film()?.duration ?? 0;
        const slider = controls?.querySelector(`${byClass("seek-bar-container")} ${byClass("slider-container")}`);
        if (!slider || !(length > 0) || preference("skipIntro") === "off") return marks.remove();
        const key = `${length}|${segments.map((s) => [s.kind, s.from, s.to])}`;
        if (marks.parentElement !== slider) slider.append(marks);
        if (marks.dataset.key === key) return;
        marks.dataset.key = key;
        marks.replaceChildren(
            ...segments
                .filter((s) => s.from < length)
                .map((s) => {
                    const mark = el("span", "mg-mark");
                    mark.dataset.kind = s.kind;
                    mark.style.left = `${(s.from / length) * 100}%`;
                    mark.style.width = `${((Math.min(s.to, length) - s.from) / length) * 100}%`;
                    mark.append(el("span", "mg-mark-name", SEGMENT_NAMES[s.kind]));
                    return mark;
                }),
        );
    };

    const offer = el("div", "mg-skip");
    let offered: Segment | null = null;
    let undone = 0;
    let left = 0;
    const forget = () => {
        if (!undone) return;
        clearTimeout(undone);
        undone = 0;
        showOffer(null);
    };
    const showOffer = (segment: Segment | null, label = "", run = () => {}) => {
        if (offered === segment) return;
        offered = segment;
        offer.toggleAttribute("data-on", Boolean(segment));
        offer.inert = !segment;
        if (!segment) return;
        const act = button(label, icon(GLYPHS.skip, true), "plain", () => {
            run();
            showOffer(null);
        });
        act.dataset.mgGlass = "orb";
        offer.replaceChildren(act);
    };
    const checkSegments = (time: number) => {
        const how = preference("skipIntro");
        // The notice stays for a moment, unless the viewer goes elsewhere.
        // (The player takes a moment to arrive, so at first it still is where it was.)
        if (undone && offered && time >= offered.from && time - offered.to < UNDO_MS / 500 && (time >= offered.to - 2 || Date.now() - left < ARRIVE_MS)) return;
        forget();
        // Stremio offers the same to its supporters; one button is enough.
        const own = container.querySelector(byClass("intro-outro-popup"));
        const at = how === "off" || own ? undefined : segments.find((s) => time >= s.from && time < s.to - 1);
        if (!at) return showOffer(null);
        const what = SEGMENT_NAMES[at.kind];
        if (at.kind !== "outro" && how === "auto" && !skipped.has(at)) {
            skipped.add(at);
            left = Date.now();
            seek(at.to);
            showOffer(at, `Skipped the ${what} · Undo`, () => seek(at.from));
            undone = window.setTimeout(forget, UNDO_MS);
            return;
        }
        const next = at.kind === "outro" ? usable("next") : null;
        showOffer(at, next ? "Next episode" : `Skip ${what}`, () => (next ? next.click() : seek(at.to)));
    };

    // ---------- The pause screen ----------
    let screen: HTMLElement | null = null;
    let dismissed = false;
    const resume = () => {
        closeScreen();
        if (film()?.paused) part("play")?.click();
    };
    const closeScreen = () => {
        const old = screen;
        if (!old) return;
        screen = null;
        delete container.dataset.mgPaused;
        old.dataset.closing = "";
        setTimeout(() => old.remove(), 420);
    };
    const openScreen = () => {
        const f = film();
        if (screen || !f || !meta) return;
        const node = el("div", "mg-pause");
        node.setAttribute("role", "region");
        node.setAttribute("aria-label", "Paused");
        node.dataset.mgSide = "above";
        const art = artwork(meta, "mg-pause-art", "full");
        const glow = createGlow();
        glow.node.className = "mg-pause-glow";
        glow.light((art.querySelector("img") as HTMLImageElement | null)?.src ?? null);

        const face = el("div", "mg-pause-face");
        const pill = el("div", "mg-pause-pill");
        const heading = episode ? el("h1", "mg-pause-title", episode.title) : logo(meta, "h1", "mg-pause-title");
        pill.append(icon(GLYPHS.shows), el("span", "", episode ? [meta.name, code(episode)].filter(Boolean).join(" · ") : "Paused"));

        const row = el("div", "mg-pause-controls");
        const control = (label: string, glyph: string, run: () => void, filled = false) => {
            const b = button(label, icon(glyph, filled), "round", run);
            b.dataset.mgGlass = "orb";
            if (glyph === GLYPHS.behind || glyph === GLYPHS.ahead) b.append(el("span", "mg-ten", String(STEP_S)));
            return b;
        };
        const through = (which: Part, glyph: string) => {
            const target = usable(which);
            if (!target || which === "level") return null;
            // Its menu belongs to the bar, so the screen makes way.
            return control(NAMES[which], glyph, () => {
                if (which !== "volume") {
                    dismissed = true;
                    closeScreen();
                }
                target.click();
            });
        };
        const side = (...nodes: Array<HTMLElement | null>) => {
            const group = el("div", "mg-pause-side");
            group.append(...nodes.filter((n) => n !== null));
            return group;
        };
        const play = control("Play", GLYPHS.play, resume, true);
        play.classList.add("mg-pause-play");
        play.dataset.mgKeys = "Space";
        row.append(
            side(through("episodes", GLYPHS.episodes), through("subtitles", GLYPHS.captions)),
            side(control(`Back ${STEP_S} seconds`, GLYPHS.behind, () => step(-STEP_S)), play, control(`Ahead ${STEP_S} seconds`, GLYPHS.ahead, () => step(STEP_S))),
            side(through("next", GLYPHS.skip), through("volume", GLYPHS.sound)),
        );
        const note = el("p", "mg-pause-note");
        const line = el("div", "mg-pause-line");
        face.append(pill, heading, row, line, note);
        const look = button("Show the picture", icon(GLYPHS.picture), "round", () => {
            dismissed = true;
            closeScreen();
        });
        look.classList.add("mg-pause-look");
        look.dataset.mgGlass = "orb";
        look.dataset.mgSide = "below";
        node.append(glow.node, art, mist(meta), face, look);
        // A click on the artwork goes on with the film, as one on the picture does.
        node.addEventListener("click", (event) => {
            event.stopPropagation();
            if (!(event.target instanceof Element && event.target.closest("button"))) resume();
        });
        container.append(node);
        container.dataset.mgPaused = "";
        screen = node;
        drawRest();
    };
    const drawRest = () => {
        const f = film();
        const note = screen?.querySelector(".mg-pause-note");
        const line = screen?.querySelector<HTMLElement>(".mg-pause-line");
        if (!f || !note || !line || !(f.duration > 0)) return;
        const rest = Math.max(0, f.duration - f.currentTime);
        const ends = new Date(Date.now() + (rest * 1000) / (f.playbackRate || 1)).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
        const words = `${minutes(rest * 1000)} left`;
        if (note.firstChild?.textContent !== words) note.replaceChildren(el("strong", "", words), el("span", "", `Ends at ${ends} if you go on now.`));
        line.style.setProperty("--mg-progress", `${(f.currentTime / f.duration) * 100}%`);
    };

    // ---------- What is playing ----------
    const read = async () => {
        state = await playing().catch(() => undefined);
        const item = state?.metaItem;
        meta = item?.type === "Ready" ? item.content : undefined;
        const id = state?.selected?.streamRequest?.path.id ?? "";
        episode = meta?.type === "series" ? (meta as { videos?: Video[] }).videos?.find((v) => v.id === id) : undefined;
        const key = JSON.stringify([meta?.id, id]);
        if (now.dataset.key !== key) {
            now.dataset.key = key;
            const title = meta?.name ?? state?.title ?? "";
            text.replaceChildren(el("strong", "", title), el("span", "", episode ? [code(episode), episode.title].filter(Boolean).join(" · ") : (meta?.releaseInfo ?? "")));
            thumb.replaceChildren(...(meta ? [artwork(meta, "", "card")] : []));
        }
        if (id === video) return;
        video = id;
        segments = [];
        skipped = new Set();
        dismissed = false;
        closeScreen();
        try {
            const found = await segmentsOf(id);
            if (video === id) segments = found;
        } catch (error) {
            StremioEnhancedAPI.logger.warn(`No skip times: ${error}`);
        }
    };
    stops.push(onState(["player"], () => void read()));
    void read();

    // ---------- Keeping up ----------
    let last = -1;
    let moved = false;
    let pausedFor = 0;
    const tick = () => {
        const f = film();
        // Until there is a film, Stremio shows its artwork and there is nothing to control.
        container.toggleAttribute("data-mg-waiting", !(f && f.duration > 0));
        if (!f || !(f.duration > 0)) return;
        container.toggleAttribute("data-mg-still", f.paused);
        dress();
        const time = f.currentTime;
        if (!f.paused && time !== last && last >= 0) moved = true;
        checkSegments(time);
        drawMarks();
        widgets.tick();
        const busy = "mgArranging" in container.dataset || Boolean(container.querySelector(`${byClass("menu-layer")}, ${byClass("side-drawer")}:not(${byClass("side-drawer-button")}):not(${byClass("side-drawer-button-layer")})`) || document.querySelector(".mg-menu, .mg-palette, .mg-intro"));
        const resting = f.paused && moved && !busy && !f.ended && f.duration - time > 1;
        pausedFor = resting ? pausedFor + TICK_MS : 0;
        if (!f.paused) dismissed = false;
        if (!resting) closeScreen();
        else if (!dismissed && preference("pauseScreen") && pausedFor >= PAUSE_MS) openScreen();
        if (screen) drawRest();
        last = time;
    };
    const timer = window.setInterval(tick, TICK_MS);
    onPreference(() => {
        if (!container.isConnected) return;
        drawMarks();
        lay();
    });

    container.toggleAttribute("data-mg-waiting", !((film()?.duration ?? 0) > 0));
    stops.push(watch(`${byClass("player-container")} > ${byClass("menu-layer")}`, (menu) => glass(menu, "panel")));
    container.append(offer);
    offer.inert = true;
    stops.push(
        watch(`${byClass("player-container")} ${byClass("control-bar-container")}`, (bar) => {
            controls = bar;
            bar.dataset.mgSide = "above";
            name(bar);
            bar.append(...capsules, now, behind, ahead, tiles, more, chips);
            widgets.card(bar);
            lay();
            const changes = new MutationObserver((records) => {
                // The glass and this draw in here too, and the time ticks: only Stremio's own parts count.
                if (records.every((r) => [...r.addedNodes, ...r.removedNodes].every((n) => !(n instanceof HTMLElement) || n.matches("canvas, [class^='mg-']")))) return;
                name(bar);
                lay();
            });
            changes.observe(bar, { childList: true, subtree: true });
            // Its thumb moves with every step of a drag, and with the keys.
            const levels = new MutationObserver(dress);
            const level = part("level");
            if (level) levels.observe(level, { subtree: true, attributes: true, attributeFilter: ["style"] });
            return () => {
                changes.disconnect();
                levels.disconnect();
                [...capsules, now, behind, ahead, tiles, more, chips].forEach((n) => n.remove());
                if (controls === bar) controls = null;
            };
        }),
    );
    return () => {
        clearInterval(timer);
        clearTimeout(undone);
        stops.forEach((stop) => stop());
        [offer, marks, screen].forEach((n) => n?.remove());
    };
}

export const mountPlayers = () => watch(`${byClass("player-container")}:has(${byClass("control-bar-container")})`, mountPlayer);
