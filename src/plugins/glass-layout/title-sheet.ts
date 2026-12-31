/**
 * A title opens as a sheet over the page it was picked on.
 *
 * Stremio still opens its own title page, which loads everything and keeps the
 * history right; it stays hidden and this draws what it loaded.
 */
import { type Cleanup } from "../../core/dom";
import {
    continueWatching, details, dispatch, factsOf, linksOf, onState, type Details, type Stream, type Title, type Video,
} from "../../core/titles";
import { artwork, button, el, GLYPHS, icon, listButton, logo, picture } from "../../core/ui";
import { cast, openPerson, ratings } from "./people";
import { bestOf, factsOfSource, QUALITIES, type Facts, type Quality } from "./sources";
import { closeMenu, openMenu, select, type MenuItem } from "./menu";
import { preference } from "./preferences";
import { pageBehind, routeOf } from "./route";
import { mountTrailer } from "./trailer";

type Meta = Title & { videos?: Video[]; trailerStreams?: Stream[] };

/** <html data-mg-plain>: show Stremio's own title page instead, until the next one. */
const PLAIN = "mgPlain";

interface Where {
    type: string;
    id: string;
    video: string | null;
}

function where(): Where | null {
    const [, type, id, video] = location.hash.match(/^#\/detail\/([^/?]+)\/([^/?]+)(?:\/([^/?]+))?/) ?? [];
    return type && id ? { type: decodeURIComponent(type), id: decodeURIComponent(id), video: video ? decodeURIComponent(video) : null } : null;
}

const seasonName = (season: number) => (season === 0 ? "Specials" : `Season ${season}`);
const date = (iso: string | null | undefined) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
const code = (v: Video) => (v.season != null && v.episode != null ? `S${v.season}E${v.episode}` : "");

/** When an episode comes, for one that has not: "Tomorrow", "Friday", "14 Mar 2027", or that it will. */
function coming(v: Video): string {
    const at = v.released ? new Date(v.released) : null;
    if (at ? at.getTime() <= Date.now() : !v.upcoming) return "";
    if (!at || Number.isNaN(at.getTime())) return "Coming up";
    const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const days = Math.round((midnight(at) - midnight(new Date())) / 86_400_000);
    if (days === 0) return `Today, ${at.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
    if (days === 1) return "Tomorrow";
    return days < 7 ? at.toLocaleDateString(undefined, { weekday: "long" }) : date(v.released);
}

/** Stremio's own link does more than move: it remembers the source and can start an outside player. */
function play(link: string): void {
    const own = [...document.querySelectorAll<HTMLAnchorElement>('.route-container a[href*="#/player/"]')].find((a) => a.getAttribute("href") === link);
    if (own) own.click();
    else location.hash = link;
}

let close: ((leave?: boolean) => void) | null = null;
export const closeTitleSheet = () => close?.();

function open(at: Where): Cleanup {
    const returnFocus = document.activeElement;
    const veil = el("div", "mg-sheet-veil");
    veil.dataset.mgView = preference("titleView");
    const sheet = el("div", "mg-sheet mg-title-sheet");
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.tabIndex = -1;
    const scroller = el("div", "mg-sheet-scroll");
    const head = el("div", "mg-sheet-art mg-loading");
    const body = el("div", "mg-sheet-body");
    const list = el("section", "mg-sheet-list");
    const shut = button("Close", icon(GLYPHS.close), "round", () => close?.());
    shut.classList.add("mg-sheet-close");
    scroller.append(head, body, list);
    sheet.append(scroller, shut);
    veil.append(sheet);
    document.body.append(veil);
    sheet.focus({ preventScroll: true });

    let gone = false;
    let meta: Meta | null = null;
    let season: number | null = null;
    let addon = "";
    let quality: Quality | "" = "";
    let closePerson: Cleanup | null = null;
    let drawn = "";
    let scores: HTMLElement | undefined;
    let people: HTMLElement | undefined;
    let resume: Title | undefined;
    let stopTrailer: Cleanup = () => {};

    const showHead = (m: Meta, state: Details) => {
        sheet.setAttribute("aria-label", m.name);
        head.classList.remove("mg-loading");
        // Drawn again when the title is saved or watched: a trailer that is on stays on.
        if (!head.querySelector(".mg-sheet-picture")) head.replaceChildren(artwork(m, "mg-sheet-picture", "full"), logo(m, "h1", "mg-sheet-logo"));

        const actions = el("div", "mg-actions");
        const first = m.type === "series" ? nextVideo(m, state.libraryItem?.state?.video_id) : undefined;
        const link = resume?.deepLinks?.player;
        const episode = m.videos?.find((v) => v.id === state.libraryItem?.state?.video_id);
        const started = Boolean(resume?.progress);
        if (link) {
            actions.append(button(`Resume${episode && code(episode) ? ` ${code(episode)}` : ""}`, icon(GLYPHS.play, true), "primary", () => (location.hash = link)));
        } else if (first) {
            actions.append(
                button([started ? "Resume" : "Play", code(first)].filter(Boolean).join(" "), icon(GLYPHS.play, true), "primary", () => {
                    if (first.deepLinks?.metaDetailsStreams && where()?.video !== first.id) location.hash = first.deepLinks.metaDetailsStreams;
                    toList();
                }),
            );
        } else {
            actions.append(button(started ? "Resume" : "Play", icon(GLYPHS.play, true), "primary", () => toList()));
        }
        actions.append(listButton(m));
        const more = button("More", icon(GLYPHS.more), "round", () => openMenu(more, moreItems(m)));
        more.setAttribute("aria-haspopup", "menu");
        actions.append(more);

        const next = m.videos?.find((v) => v.season !== 0 && coming(v));
        const facts = factsOf({ ...m, links: m.links?.filter((l) => l.category !== "imdb") });
        const names = linksOf(m, "Cast").slice(0, 4);
        body.replaceChildren(actions, el("p", "mg-sheet-facts", facts), (scores ??= ratings(m)));
        if (next) body.append(el("p", "mg-sheet-next", `Next episode: ${[code(next), coming(next)].filter(Boolean).join(" · ")}`));
        body.append(el("p", "mg-sheet-story", m.description ?? ""));
        if (preference("people")) body.append((people ??= cast(m, (p) => (closePerson = openPerson(sheet, p)))));
        else if (names.length) body.append(el("p", "mg-sheet-cast", `With ${names.join(", ")}`));
    };

    /** By hand: the app drops the browser's own smooth scrolling. */
    const toList = () => {
        const from = scroller.scrollTop;
        const by = list.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void (scroller.scrollTop = from + by);
        const start = performance.now();
        const step = (now: number) => {
            const t = Math.min(1, Math.max(0, now - start) / 500);
            scroller.scrollTop = from + by * (1 - (1 - t) ** 4);
            if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };

    const moreItems = (m: Meta): MenuItem[] => {
        const trailer = m.trailerStreams?.[0]?.deepLinks?.player;
        const share = m.links?.find((l) => l.category === "share")?.url;
        return [
            ...(trailer ? [{ label: "Watch the trailer", glyph: GLYPHS.play, run: () => void (location.hash = trailer) }] : []),
            {
                label: m.watched ? "Mark as not watched" : "Mark as watched",
                glyph: GLYPHS.check,
                run: () => void dispatch("MetaDetails", { action: "MarkAsWatched", args: !m.watched }, "meta_details"),
            },
            ...(share ? [{ label: "Copy link", glyph: GLYPHS.out, run: () => void navigator.clipboard.writeText(share) }] : []),
            {
                label: "Stremio's own page",
                glyph: GLYPHS.info,
                run: () => {
                    document.documentElement.dataset[PLAIN] = "";
                    close?.(false);
                },
            },
        ];
    };

    /** The one to play next: the one last open, else the first not watched, specials last. */
    const nextVideo = (m: Meta, last?: string | null): Video | undefined => {
        const videos = (m.videos ?? []).filter((v) => !v.upcoming);
        const regular = videos.filter((v) => v.season !== 0);
        return regular.find((v) => v.id === last && !v.watched) ?? regular.find((v) => v.progress) ?? regular.find((v) => !v.watched) ?? regular[0] ?? videos[0] ?? m.videos?.[0];
    };

    const heading = (text: string, control?: HTMLElement, back?: string, note?: string) => {
        const node = el("div", "mg-list-head");
        if (back) {
            node.append(button("All episodes", icon(GLYPHS.back), "round", () => (location.hash = back)));
        }
        const words = el("div", "mg-list-words");
        words.append(el("h2", "", text));
        if (note) words.append(el("p", "", note));
        node.append(words);
        if (control) node.append(control);
        return node;
    };

    const showEpisodes = (m: Meta) => {
        const videos = m.videos ?? [];
        const seasons = [...new Set(videos.map((v) => v.season ?? 0))].sort((a, b) => (a || Infinity) - (b || Infinity));
        season ??= nextVideo(m)?.season ?? seasons[0] ?? null;
        const pick =
            seasons.length > 1
                ? select("Season", seasons.map((s) => ({ value: String(s), label: seasonName(s) })), String(season), (value) => {
                      season = Number(value);
                      showRows();
                  })
                : undefined;
        const rows = el("div", "mg-episodes");
        const showRows = () => {
            const some = seasons.length > 1 ? videos.filter((v) => (v.season ?? 0) === season) : videos;
            rows.replaceChildren(
                ...some.map((v) => {
                    const row = el("a", "mg-episode");
                    if (v.deepLinks?.metaDetailsStreams) row.href = v.deepLinks.metaDetailsStreams;
                    const still = el("div", "mg-episode-still");
                    const shot = picture(v.thumbnail, "");
                    shot.loading = "lazy";
                    still.append(shot);
                    if (v.progress) {
                        const track = el("span", "mg-progress");
                        track.style.setProperty("--mg-progress", `${v.progress}%`);
                        still.append(track);
                    } else if (v.watched) {
                        const tick = el("span", "mg-episode-seen");
                        tick.title = "Watched";
                        tick.append(icon(GLYPHS.check));
                        still.append(tick);
                    }
                    const text = el("div", "mg-episode-text");
                    const when = coming(v);
                    if (when) {
                        row.dataset.coming = "";
                        still.append(el("span", "mg-episode-when", when));
                    }
                    text.append(el("h3", "", v.episode != null ? `${v.episode}. ${v.title}` : v.title), el("p", "", v.overview || (when ? "Not out yet by its date. Sources can be there sooner." : date(v.released))));
                    row.append(still, text);
                    return row;
                }),
            );
        };
        showRows();
        list.replaceChildren(heading("Episodes", pick), rows);
    };

    const showSources = (m: Meta, state: Details, video: string) => {
        const episode = m.videos?.find((v) => v.id === video);
        const groups = state.streams.filter((s) => s.content?.type === "Ready" && s.content.content?.length);
        const waiting = state.streams.some((s) => !s.content || s.content.type === "Loading");
        const names = [...new Set(groups.map((g) => g.addon.manifest.name))];
        if (!names.includes(addon)) addon = "";
        const pick =
            names.length > 1
                ? select("Source", [{ value: "", label: "All sources" }, ...names.map((n) => ({ value: n, label: n }))], addon, (value) => {
                      addon = value;
                      showSources(m, state, video);
                  })
                : undefined;
        const title = episode && m.type === "series" ? [code(episode), episode.title].filter(Boolean).join(" · ") : "Sources";
        const back = m.type === "series" && (m.videos?.length ?? 0) > 1 ? m.deepLinks?.metaDetailsVideos ?? undefined : undefined;
        const rows = el("div", "mg-sources");
        const all = groups
            .filter((g) => !addon || g.addon.manifest.name === addon)
            .flatMap((g) => (g.content?.content ?? []).map((stream) => ({ stream, from: g.addon.manifest.name, facts: factsOfSource(stream) })));
        const there = QUALITIES.filter((q) => all.some((s) => s.facts.quality === q));
        if (quality && !there.includes(quality)) quality = "";
        const chosen = all.filter((s) => !quality || s.facts.quality === quality);
        // One is no choice, and links to other sites are not films to compare.
        const playable = chosen.filter((s) => s.stream.deepLinks?.player && !s.stream.deepLinks.externalPlayer?.web);
        const best = playable.length > 1 && playable.some((s) => s.facts.quality) ? playable[bestOf(playable.map((s) => s.facts))] : null;
        const draw = ({ stream, from, facts }: { stream: Stream; from: string; facts: Facts }, lead = false) => {
            const web = stream.deepLinks?.externalPlayer?.web;
            const player = stream.deepLinks?.player;
            const row = el("a", "mg-source");
            row.toggleAttribute("data-best", lead);
            const text = el("div", "mg-source-text");
            if (facts.quality) {
                const badges = el("div", "mg-source-badges");
                badges.append(...facts.badges.map((b) => el("span", "", b)));
                if (facts.flags) badges.append(el("span", "mg-source-flags", facts.flags));
                text.append(badges, el("p", "", [from, facts.line].filter(Boolean).join(" · ")));
                text.title = stream.description || stream.title || "";
                row.append(el("strong", "mg-source-quality", facts.quality), text);
                const end = el("div", "mg-source-end");
                if (facts.size) end.append(el("span", "", facts.size));
                if (facts.seeders !== undefined) end.append(el("span", "", `${facts.seeders} ${facts.seeders === 1 ? "seeder" : "seeders"}`));
                row.append(end);
            } else {
                text.append(el("h3", "", stream.name || from), el("p", "", stream.description || stream.title || ""));
                row.append(text);
            }
            row.append(icon(web ? GLYPHS.out : GLYPHS.play, !web));
            if (web) {
                row.href = web;
                row.target = "_blank";
                row.rel = "noreferrer";
            } else if (player) {
                row.href = player;
                row.addEventListener("click", (event) => {
                    event.preventDefault();
                    play(player);
                });
            }
            return row;
        };
        if (there.length > 1) {
            const tabs = el("div", "mg-segments");
            tabs.setAttribute("role", "group");
            tabs.setAttribute("aria-label", "Quality");
            tabs.append(
                ...(["", ...there] as const).map((q) => {
                    const tab = el("button", "mg-segment", q || "All");
                    tab.type = "button";
                    tab.classList.toggle("selected", q === quality);
                    tab.setAttribute("aria-pressed", String(q === quality));
                    tab.addEventListener("click", () => {
                        quality = q;
                        showSources(m, state, video);
                        list.querySelector<HTMLElement>(".mg-segment.selected")?.focus({ preventScroll: true });
                    });
                    return tab;
                }),
            );
            rows.append(tabs);
        }
        if (best) rows.append(el("h3", "mg-source-heading", "Best match"), draw(best, true), el("h3", "mg-source-heading", "Other sources"));
        rows.append(...chosen.filter((s) => s !== best).map((s) => draw(s)));
        if (waiting) rows.append(el("p", "mg-note", "Looking for sources…"));
        else if (groups.length === 0) {
            const none = el("p", "mg-note", "None of your add-ons has a source for this. ");
            const link = el("a", "", "Find more add-ons");
            link.href = "#/addons";
            none.append(link);
            rows.append(none);
        }
        const count = all.length > 1 ? `${all.length} sources` : "";
        list.replaceChildren(heading(title, pick, back, count), rows);
    };

    const show = async () => {
        const now = where();
        if (gone || !now) return;
        const state = await details().catch(() => undefined);
        if (gone || !state || state.selected?.metaPath?.id !== now.id) return;
        const content = state.metaItem?.content;
        if (content?.type === "Err") {
            head.classList.remove("mg-loading");
            body.replaceChildren(el("p", "mg-note", "None of your add-ons knows this title."));
            return;
        }
        if (content?.type !== "Ready" || !content.content) return;
        const first = !meta;
        meta = content.content;
        if (first) {
            if (preference("trailers")) stopTrailer = mountTrailer(head, meta.type, meta.id);
        }
        if (first) resume = (await continueWatching().catch(() => [])).find((t) => t.id === now.id);
        const headKey = JSON.stringify([meta.id, meta.inLibrary, meta.watched, resume?.deepLinks?.player]);
        if (headKey !== drawn) {
            drawn = headKey;
            showHead(meta, state);
        }
        // A movie has no episodes to pick from; Stremio looks for its sources by itself.
        if (now.video !== at.video) {
            at = now;
            closePerson?.();
        }
        const video = now.video ?? (meta.videos?.length ? null : meta.id);
        const listKey = JSON.stringify(
            video
                ? [video, state.streams.map((s) => [s.content?.type, s.content?.type === "Ready" ? s.content.content?.length : 0])]
                : [meta.id, (meta.videos ?? []).map((v) => [v.watched, v.progress])],
        );
        if (list.dataset.key === listKey) return;
        list.dataset.key = listKey;
        if (video) showSources(meta, state, video);
        else showEpisodes(meta);
    };

    const stop = onState(["meta_details"], () => void show());
    void show();
    const late = window.setInterval(() => void show(), 1500);

    const key = (event: KeyboardEvent) => {
        if (document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            if (sheet.querySelector(".mg-person-page:not([data-closing])")) closePerson?.();
            else close?.();
        } else if (event.key === "Tab") {
            const top = sheet.querySelector(".mg-person-page:not([data-closing])") ?? sheet;
            const stops = [...top.querySelectorAll<HTMLElement>("button, a[href]")];
            const last = stops.length - 1;
            const spot = stops.indexOf(document.activeElement as HTMLElement);
            if (event.shiftKey ? spot <= 0 : spot === last) {
                event.preventDefault();
                stops[event.shiftKey ? last : 0]?.focus();
            }
        }
    };
    window.addEventListener("keydown", key, true);
    veil.addEventListener("click", (event) => {
        if (event.target === veil) close?.();
    });

    let hidden = false;
    const vanish = () => {
        if (hidden) return;
        hidden = true;
        gone = true;
        stop();
        clearInterval(late);
        stopTrailer();
        closeMenu(true);
        window.removeEventListener("keydown", key, true);
        veil.dataset.closing = "";
        const done = () => veil.remove();
        sheet.addEventListener("animationend", (event) => event.target === sheet && done());
        window.setTimeout(done, 600);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    close = (leave = true) => {
        close = null;
        vanish();
        if (leave) location.hash = pageBehind();
    };
    return vanish;
}

let current: { id: string; vanish: Cleanup } | null = null;

/** Open, keep or close the sheet to match the address. */
export function updateTitleSheet(): void {
    const at = routeOf() === "detail" ? where() : null;
    if (!at) delete document.documentElement.dataset[PLAIN];
    const plain = PLAIN in document.documentElement.dataset;
    if (current && (current.id !== at?.id || plain)) {
        current.vanish();
        current = null;
        close = null;
    }
    if (at && !plain && !current) current = { id: at.id, vanish: open(at) };
}
