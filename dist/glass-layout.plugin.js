/**
 * @name Glass Layout [Refract]
 * @description The app around the theme: a bar at the top, bottom or side, titles as a sheet or full screen with trailers, a command bar (Cmd/Ctrl+K), a new player with a pause screen, Auto Skip for intros and recaps, and light and dark mode.
 * @version 27.0.0
 * @author Fxy
 * @updateUrl https://raw.githubusercontent.com/Fxy6969/Stremio-Glass-Theme/v27/dist/glass-layout.plugin.js
 * @source https://github.com/Fxy6969/Stremio-Glass-Theme/tree/v27
 * @license MIT
 */
"use strict";
(() => {
  // src/core/dom.ts
  function byClass(name) {
    return `:is([class^="${name}-"], [class*=" ${name}-"])`;
  }
  function hasClass(el2, name) {
    return Array.from(el2.classList).some((c) => c.startsWith(`${name}-`) && /^[\w-]{5}$/.test(c.slice(name.length + 1)));
  }
  var watchers = /* @__PURE__ */ new Set();
  var observer = null;
  var scheduled = false;
  function scan() {
    scheduled = false;
    for (const w of watchers) {
      for (const [el2, cleanup] of w.mounted) {
        if (!el2.isConnected) {
          w.mounted.delete(el2);
          runCleanup(cleanup);
        }
      }
      document.querySelectorAll(w.selector).forEach((el2) => {
        if (w.mounted.has(el2)) return;
        let cleanup = void 0;
        try {
          cleanup = w.mount(el2);
        } catch (err) {
          console.error("[Refract] mount failed for", w.selector, err);
        }
        w.mounted.set(el2, cleanup);
      });
    }
  }
  function runCleanup(cleanup) {
    try {
      cleanup?.();
    } catch (err) {
      console.error("[Refract] cleanup failed", err);
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
  }
  function watch(selector, mount) {
    const w = { selector, mount, mounted: /* @__PURE__ */ new Map() };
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
  function injectStyle(id, css) {
    let el2 = document.getElementById(id);
    if (!el2) {
      el2 = document.createElement("style");
      el2.id = id;
      el2.textContent = css;
      document.head.appendChild(el2);
    }
    return () => el2?.remove();
  }

  // src/plugins/glass-layout/arrive.ts
  var PICTURES = `.mg-card-art > img, .mg-episode-still img, .mg-person img, .mg-hover-art img, ${byClass("meta-item-container")} ${byClass("poster-image")}`;
  var seen = /* @__PURE__ */ new Set();
  function mountArrivals() {
    const loaded2 = (event) => {
      const image = event.target;
      if (!(image instanceof HTMLImageElement) || seen.has(image.src) || !image.matches(PICTURES)) return;
      seen.add(image.src);
      image.dataset.mgFresh = "";
      image.addEventListener("animationend", () => delete image.dataset.mgFresh, { once: true });
    };
    document.addEventListener("load", loaded2, true);
    return () => document.removeEventListener("load", loaded2, true);
  }

  // src/plugins/glass-layout/appearance.ts
  var system = matchMedia("(prefers-color-scheme: light)");
  var chosen = "dark";
  var isLight = () => chosen === "auto" ? system.matches : chosen === "light";
  function updateAppearance() {
    document.documentElement.dataset.theme = isLight() && document.documentElement.dataset.mgRoute !== "player" ? "light" : "dark";
  }
  system.addEventListener("change", updateAppearance);
  function setAppearance(value) {
    chosen = value;
    updateAppearance();
  }

  // src/core/titles.ts
  var host = window;
  var core = () => host.core;
  var dispatch = (action, args, model) => core()?.dispatch({ action, args }, model);
  var listeners = /* @__PURE__ */ new Set();
  var wrapped = null;
  function tap() {
    const original = host.onCoreEvent;
    if (!original || original === wrapped) return;
    const next = (event) => {
      if (event?.name === "NewState" && Array.isArray(event.args)) listeners.forEach((f) => f(event.args));
      return original(event);
    };
    wrapped = next;
    host.onCoreEvent = next;
  }
  function onState(models, changed) {
    const listener = (names) => {
      if (names.some((n) => models.includes(n))) changed();
    };
    listeners.add(listener);
    tap();
    const timer = window.setInterval(tap, 1e3);
    return () => {
      clearInterval(timer);
      listeners.delete(listener);
    };
  }
  function whenReady(ready) {
    if (core()) {
      ready();
      return () => {
      };
    }
    const timer = window.setInterval(() => {
      if (!core()) return;
      clearInterval(timer);
      ready();
    }, 100);
    return () => clearInterval(timer);
  }
  var METAHUB = "https://images.metahub.space";
  var isImdb = (id) => /^tt\d+$/.test(id);
  var TITLE = `:is(.mg-card, .mg-poster, .mg-hover, ${byClass("meta-item-container")})`;
  var bound = /* @__PURE__ */ new WeakMap();
  var bindTitle = (card2, t) => void bound.set(card2, t);
  var artOf = (t) => t.background || (isImdb(t.id) ? `${METAHUB}/background/medium/${t.id}/img` : t.poster) || null;
  var logoOf = (t) => t.logo || (isImdb(t.id) ? `${METAHUB}/logo/medium/${t.id}/img` : null);
  var linksOf = (t, category) => (t.links ?? []).filter((l) => l.category === category).map((l) => l.name);
  function factsOf(t) {
    const rating = linksOf(t, "imdb")[0];
    return [t.releaseInfo, t.runtime, ...linksOf(t, "Genres").slice(0, 3), rating && `${rating} / 10`].filter(Boolean).join(" \xB7 ");
  }
  var detailsOf = (t) => t.deepLinks?.metaDetailsVideos || `#/detail/${t.type}/${encodeURIComponent(t.id)}`;
  var playOf = (t) => t.deepLinks?.player || t.deepLinks?.metaDetailsStreams || detailsOf(t);
  var CINEMETA = "https://v3-cinemeta.strem.io";
  var DISCOVER = `#/discover/${encodeURIComponent(`${CINEMETA}/manifest.json`)}`;
  var KINDS = { movie: "movies", series: "shows", channel: "channels" };
  var CATALOG_NAMES = { top: "Trending", imdbRating: "Featured", year: "New" };
  var label = (c) => c.addon?.manifest?.name === "Cinemeta" && CATALOG_NAMES[c.id] || c.name;
  async function boardRows() {
    const board = await core()?.getState("board");
    const catalogs = board?.catalogs ?? [];
    const rows2 = catalogs.flatMap(
      (c) => c.content?.type === "Ready" && c.content.content?.length ? [
        {
          key: `${c.addon?.manifest?.name}/${c.type}/${c.id}`,
          type: c.type,
          name: `${label(c)}${KINDS[c.type] && !c.name.toLowerCase().includes(c.type) ? ` ${KINDS[c.type]}` : ""}`,
          href: c.deepLinks?.discover,
          titles: c.content.content
        }
      ] : []
    );
    return { rows: rows2, loading: catalogs.length === 0 || catalogs.some((c) => !c.content || c.content.type === "Loading") };
  }
  var loadBoard = () => dispatch("CatalogsWithExtra", { action: "LoadRange", args: { start: 0, end: 40 } }, "board");
  async function findTitles(type, query, signal) {
    const response = await fetch(`${CINEMETA}/catalog/${type}/top/search=${encodeURIComponent(query)}.json`, { signal });
    if (!response.ok) return [];
    const body = await response.json();
    return body.metas ?? [];
  }
  async function cinemeta(type, id, name, genre) {
    const extra = genre ? `/genre=${encodeURIComponent(genre)}` : "";
    const response = await fetch(`${CINEMETA}/catalog/${type}/${id}${extra}.json`);
    if (!response.ok) throw new Error(`Cinemeta answered ${response.status}`);
    const body = await response.json();
    return {
      key: `${type}/${id}/${genre ?? ""}`,
      name,
      href: `${DISCOVER}/${type}/${id}?${genre ? `genre=${encodeURIComponent(genre)}` : ""}`,
      titles: (body.metas ?? []).map((t) => ({
        ...t,
        links: [
          ...(t.genres ?? []).map((g) => ({ name: g, category: "Genres" })),
          ...t.imdbRating ? [{ name: t.imdbRating, category: "imdb" }] : []
        ]
      }))
    };
  }
  var whole = /* @__PURE__ */ new Map();
  function fullTitle(t) {
    if (t.description || !isImdb(t.id) || !/^(movie|series)$/.test(t.type)) return Promise.resolve(t);
    const key2 = `${t.type}/${t.id}`;
    let rest = whole.get(key2);
    if (!rest) {
      rest = fetch(`${CINEMETA}/meta/${key2}.json`).then(async (r) => (await r.json()).meta);
      whole.set(key2, rest);
      rest.catch(() => whole.delete(key2));
    }
    return rest.then((more) => ({ ...more, ...t, description: more.description, links: more.links, runtime: more.runtime, releaseInfo: more.releaseInfo, background: more.background, logo: more.logo }), () => t);
  }
  function saved() {
    return ["library_recent", "library"].flatMap((key2) => {
      try {
        const bucket = JSON.parse(localStorage.getItem(key2) ?? "null");
        return Object.values(bucket?.items ?? {});
      } catch {
        return [];
      }
    });
  }
  function minutes(ms) {
    const total = Math.max(1, Math.round(ms / 6e4));
    return total < 60 ? `${total} min` : `${Math.floor(total / 60)} h ${total % 60} min`;
  }
  function episodeOf(videoId) {
    const [, season, episode] = videoId?.match(/:(\d+):(\d+)$/) ?? [];
    return episode ? `S${season} E${episode}` : "";
  }
  async function continueWatching() {
    const preview = await core()?.getState("continue_watching_preview");
    const states = new Map(saved().map((item) => [item._id, item.state]));
    return (preview?.items ?? []).map((item) => {
      const state = states.get(item._id) ?? item.state;
      const rest = (state?.duration ?? 0) - (state?.timeOffset ?? 0);
      const started = Boolean(state?.duration && state.timeOffset);
      return {
        id: item._id,
        type: item.type,
        name: item.name,
        poster: item.poster,
        deepLinks: item.deepLinks,
        progress: item.progress,
        left: [episodeOf(state?.video_id), started && rest > 0 ? `${minutes(rest)} left` : ""].filter(Boolean).join(" \xB7 ")
      };
    });
  }
  function myList(count) {
    return saved().filter((item) => !item.removed && !item.temp).sort((a, b) => (b._mtime ?? "").localeCompare(a._mtime ?? "")).slice(0, count).map((item) => ({ id: item._id, type: item.type, name: item.name, poster: item.poster, inLibrary: true }));
  }
  var playing = async () => await core()?.getState("player");
  var details = async () => await core()?.getState("meta_details");
  async function playerJumps() {
    const ctx = await core()?.getState("ctx");
    const { seekTimeDuration = 1e4, seekShortTimeDuration = 3e3 } = ctx?.profile?.settings ?? {};
    return { long: seekTimeDuration / 1e3, short: seekShortTimeDuration / 1e3 };
  }
  async function signedIn() {
    const ctx = await core()?.getState("ctx");
    return Boolean(ctx?.profile?.auth);
  }
  function titleOf(item) {
    const own = bound.get(item);
    if (own) return own;
    const key2 = Object.keys(item).find((k) => k.startsWith("__reactFiber$"));
    let fiber = key2 ? item[key2] : null;
    for (let i = 0; fiber && i < 4; i += 1, fiber = fiber.return) {
      const props = fiber.memoizedProps;
      if (typeof props?.id === "string" && typeof props.type === "string" && typeof props.name === "string") return props;
    }
    const link = item.querySelector('a[href*="#/detail/"]');
    const [, type, id] = link?.hash.match(/^#\/detail\/([^/]+)\/([^/?]+)/) ?? [];
    if (!type || !id) return null;
    return { id: decodeURIComponent(id), type, name: link?.title ?? "", poster: item.querySelector("img")?.src };
  }
  async function setInLibrary(t, wanted2) {
    await dispatch("Ctx", wanted2 ? { action: "AddToLibrary", args: t } : { action: "RemoveFromLibrary", args: t.id });
  }

  // src/core/ui.ts
  var SVG_NS = "http://www.w3.org/2000/svg";
  function icon(d, filled = false) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const [line2, solid] = d.split("|");
    for (const part of [line2, solid]) {
      if (!part) continue;
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", part);
      if (part === solid) {
        path.setAttribute("fill", "currentColor");
        path.setAttribute("stroke", "none");
      }
      svg.append(path);
    }
    return svg;
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== void 0) node.textContent = text;
    return node;
  }
  var GLYPHS = {
    plus: "M12 5v14M5 12h14",
    check: "M5 12.5l4.500 4.500L19 7.500",
    play: "|M7 5.600c0-1.300 1.400-2.100 2.500-1.400l9.600 6.300c1 .700 1 2.200 0 2.900l-9.600 6.400C8.400 20.500 7 19.700 7 18.400z",
    info: "M12 11v6M12 7.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
    close: "M6 6l12 12M18 6L6 18",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-3.500-3.500",
    account: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 18.500c1.500-2.500 3.500-3.500 6-3.500s4.500 1 6 3.500",
    scale: "M4 9V6.500A2.500 2.500 0 0 1 6.500 4H9M15 4h2.500A2.500 2.500 0 0 1 20 6.500V9M20 15v2.500a2.500 2.500 0 0 1-2.500 2.500H15M9 20H6.500A2.500 2.500 0 0 1 4 17.500V15",
    stats: "M5 19V11M12 19V5M19 19v-5",
    sources: "M4 7h16M4 12h16M4 17h9M17 15v5M14.500 17.500h5",
    more: "|M5.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM12 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zM18.500 10.200a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z",
    next: "M9 5l7 7-7 7",
    back: "M15 5l-7 7 7 7",
    updown: "M8 10l4-4 4 4M8 14l4 4 4-4",
    out: "M14 4h6v6M20 4l-9 9M18 14v5H5V6h5",
    library: "M12 20s-7.500-4.500-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.500-7.500 10-7.500 10z",
    discover: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.500 5.500-2 5-5 2 2-5z",
    calendar: "M4 6h16v14H4zM4 11h16M8 3v4M16 3v4",
    addons: "M4 4h7v7H4zM13 13h7v7h-7zM4 13h7v7H4zM16.500 4v7M13 7.500h7",
    settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
    home: "M4 11l8-7 8 7v9h-5.500v-5.500h-5V20H4z",
    movies: "M4 5h16v14H4zM8 5v14M16 5v14M4 9.500h4M4 14.500h4M16 9.500h4M16 14.500h4",
    shows: "M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500",
    anime: "M12 3.500l2.500 5.700 6 .600-4.500 4.100 1.300 6.100L12 16.800 6.700 20l1.300-6.100-4.500-4.100 6-.600z",
    bar: "M4 5h16v14H4zM4 9.500h16",
    skip: "|M4.500 6.700c0-1.100 1.200-1.800 2.200-1.200l8.300 5.200c.900.600.900 1.900 0 2.500l-8.300 5.300c-1 .600-2.200-.100-2.200-1.200zM18 5.200h.700c.600 0 1 .400 1 1v11.600c0 .600-.400 1-1 1H18c-.600 0-1-.400-1-1V6.200c0-.600.400-1 1-1z",
    sound: "M16.300 9.200a4.400 4.400 0 0 1 0 5.600M18.900 6.800a8 8 0 0 1 0 10.400|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    mute: "M17 9.700l4.600 4.600M21.600 9.700L17 14.300|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    soft: "M16.300 9.200a4.400 4.400 0 0 1 0 5.600|M3.500 9.700c0-.700.600-1.300 1.300-1.300h2.400c.300 0 .600-.100.800-.300l3.700-3.300c.700-.600 1.800-.100 1.800.800v12.800c0 .900-1.100 1.400-1.800.800L8 15.900c-.200-.200-.500-.300-.800-.300H4.800c-.700 0-1.300-.600-1.300-1.300z",
    pause: "|M7.200 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200H7.200c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200zM14.900 4.500h1.900c.700 0 1.200.500 1.200 1.200v12.600c0 .700-.500 1.200-1.200 1.200h-1.900c-.700 0-1.200-.500-1.200-1.200V5.700c0-.700.500-1.200 1.200-1.200z",
    ahead: "M12 5a7.500 7.500 0 1 0 7.500 7.500|M11.700 2.100c0-.500.500-.700.900-.500l4 2.800c.400.300.400.800 0 1.100l-4 2.800c-.400.300-.900 0-.900-.500z",
    behind: "M12 5a7.500 7.500 0 1 1-7.500 7.500|M12.300 2.100c0-.500-.500-.700-.900-.500l-4 2.800c-.400.300-.400.800 0 1.100l4 2.800c.400.300.900 0 .900-.500z",
    picture: "M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 17M15.500 9h.01",
    captions: "M6.500 4.500h11A3.500 3.500 0 0 1 21 8v6.500a3.500 3.500 0 0 1-3.500 3.500H12.500L9 21v-3H6.500A3.500 3.500 0 0 1 3 14.500V8a3.500 3.500 0 0 1 3.500-3.500zM7 10h3M13 10h4M7 13.500h5M15 13.500h2",
    episodes: "M4 7h16M4 12h10M4 17h7M17 13v6l4.500-3z",
    widgets: "|M6 3.500h3.200A2.300 2.300 0 0 1 11.500 5.800V9a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 9V5.800A2.300 2.300 0 0 1 6 3.500zM14.800 3.500H18a2.300 2.300 0 0 1 2.300 2.300V9a2.300 2.300 0 0 1-2.300 2.300h-3.200A2.300 2.300 0 0 1 12.500 9V5.800a2.300 2.300 0 0 1 2.300-2.300zM6 12.500h3.200a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300H6A2.300 2.300 0 0 1 3.700 18v-3.200A2.300 2.300 0 0 1 6 12.500zM14.800 12.500H18a2.300 2.300 0 0 1 2.300 2.300V18a2.300 2.300 0 0 1-2.300 2.300h-3.200a2.300 2.300 0 0 1-2.300-2.300v-3.200a2.300 2.300 0 0 1 2.300-2.300z",
    eye: "M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM12 9.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z",
    hide: "M2.500 12C4.500 8 8 6 12 6s7.500 2 9.500 6c-2 4-5.500 6-9.500 6s-7.500-2-9.500-6zM5 4l14 16",
    audio: "M4 10.500v3M8 7.500v9M12 4.500v15M16 8v8M20 10.500v3",
    speed: "M5.800 18.200a8.800 8.800 0 1 1 12.400 0M12 13l3.500-4.500",
    cast: "M7 17H5.500A2.500 2.500 0 0 1 3 14.500v-7A2.500 2.500 0 0 1 5.500 5h13A2.500 2.500 0 0 1 21 7.500v7a2.500 2.500 0 0 1-2.500 2.500H17|M11.300 14.800a.9.9 0 0 1 1.400 0l4 4.700c.500.600.100 1.500-.700 1.500H8c-.800 0-1.200-.900-.700-1.500z",
    pip: "M21 10.500v-3A2.500 2.500 0 0 0 18.500 5h-13A2.500 2.500 0 0 0 3 7.500v8A2.500 2.500 0 0 0 5.500 18H9.500|M14 12.500h5.500c.800 0 1.500.700 1.500 1.500v3.500c0 .800-.700 1.500-1.500 1.500H14c-.800 0-1.500-.700-1.500-1.500V14c0-.800.700-1.500 1.500-1.500z",
    keyboard: "M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M17.500 10h.01M8 14h8",
    grip: "|M9 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 4.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM9 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3zM15 16.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z",
    edit: "M4.500 19.500l1-4.500L16 4.500a2.100 2.100 0 0 1 3 0l.500.500a2.100 2.100 0 0 1 0 3L9 18.500zM14 6.500l3.500 3.500",
    tv: "M5.500 4.500h13A2.500 2.500 0 0 1 21 7v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 14.500V7a2.500 2.500 0 0 1 2.500-2.500zM8.500 20.500h7",
    erase: "M8.500 5.500H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.500L3 12zM11.500 9.500l5 5M16.500 9.500l-5 5",
    down: "M6 9.500l6 6 6-6",
    snow: "M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2",
    party: "M4 20l4.500-11 6.500 6.500zM14 4v2M19 5l-1.500 1.500M20 10h-2M15 9.500c.500-1.500 1.500-2 3-2",
    sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400",
    moon: "|M20.300 14.300c.300-.100.600.200.500.500A9.300 9.300 0 1 1 9.200 3.200c.300-.100.600.200.500.500a8.600 8.600 0 0 0 10.600 10.600z"
  };
  function button(label2, glyph, look2, onClick) {
    const node = el("button", `mg-button mg-${look2}`);
    node.type = "button";
    if (glyph) node.append(glyph);
    if (look2 === "round") {
      node.setAttribute("aria-label", label2);
      node.dataset.mgTip = label2;
    } else node.append(el("span", "", label2));
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }
  function picture(url, className, alt = "") {
    const img = el("img", className);
    img.alt = alt;
    img.decoding = "async";
    img.draggable = false;
    img.addEventListener("error", () => img.remove());
    if (url) img.src = url;
    return img;
  }
  var small = (url) => url?.replace("/background/medium/", "/background/small/") ?? null;
  function logo(t, tag, className) {
    const node = el(tag, className, t.name);
    const img = picture(logoOf(t), "", t.name);
    img.addEventListener("load", () => node.replaceChildren(img), { once: true });
    return node;
  }
  function artwork(t, className, size) {
    const node = el("div", className);
    const url = artOf(t);
    node.append(picture(small(url), "mg-art"));
    if (size === "full" && small(url) !== url) {
      const full = picture(url, "mg-art mg-late");
      full.addEventListener("load", () => full.dataset.here = "", { once: true });
      node.append(full);
    }
    return node;
  }
  function listButton(t) {
    let saved2 = Boolean(t.inLibrary);
    const node = button("My List", null, "plain", () => {
      saved2 = !saved2;
      show();
      setInLibrary(t, saved2).catch((error) => {
        saved2 = !saved2;
        show();
        StremioEnhancedAPI.logger.warn(`Library change failed: ${error}`);
      });
    });
    const show = () => {
      node.querySelector("svg")?.remove();
      node.prepend(icon(saved2 ? GLYPHS.check : GLYPHS.plus));
      node.setAttribute("aria-pressed", String(saved2));
    };
    show();
    return node;
  }
  function titleActions(t, second, leave = () => {
  }) {
    const go4 = (hash) => () => {
      leave();
      location.hash = hash;
    };
    const row = el("div", "mg-actions");
    row.append(button("Play", icon(GLYPHS.play, true), "primary", go4(playOf(t))));
    if (second === "list") row.append(listButton(t));
    row.append(button("Details", icon(GLYPHS.info), "plain", go4(detailsOf(t))));
    return row;
  }

  // src/plugins/glass-layout/menu.ts
  var EDGE = 12;
  var GROWN_BACK_MS = 1200;
  var FADED_MS = 200;
  var closeOpen = null;
  var closeMenu = (instant = false) => closeOpen?.(instant);
  function openMenu(trigger, items, heading) {
    closeMenu(true);
    const choice = items.some((i) => i.checked !== void 0);
    const menu = el("div", `mg-menu${choice ? " mg-choice" : ""}`);
    const face2 = el("div", "mg-menu-face");
    face2.setAttribute("role", choice ? "listbox" : "menu");
    face2.setAttribute("aria-label", heading ?? trigger.getAttribute("aria-label") ?? "Menu");
    if (heading) face2.append(el("div", "mg-menu-heading", heading));
    const rows2 = items.map((item) => {
      const row = el("button", "mg-menu-item");
      row.type = "button";
      row.setAttribute("role", choice ? "option" : "menuitem");
      if (choice) row.setAttribute("aria-selected", String(Boolean(item.checked)));
      const mark2 = el("span", "mg-menu-mark");
      const glyph = choice ? item.checked ? "M5 12.5l4.500 4.500L19 7.500" : null : item.glyph;
      if (glyph) mark2.append(icon(glyph));
      row.append(mark2, el("span", "", item.label));
      row.addEventListener("click", () => {
        close3();
        item.run();
      });
      return row;
    });
    face2.append(...rows2);
    const clip = el("div", "mg-menu-clip");
    clip.append(face2);
    menu.append(clip);
    document.body.append(menu);
    const from = trigger.getBoundingClientRect();
    const size = { width: Math.max(menu.offsetWidth, from.width), height: menu.offsetHeight };
    const current2 = rows2.find((_, i) => items[i].checked);
    const wanted2 = current2 ? from.top + from.height / 2 - current2.offsetTop - current2.offsetHeight / 2 : from.top;
    const left = Math.min(Math.max(from.right - size.width, EDGE), innerWidth - size.width - EDGE);
    const top = Math.max(EDGE, Math.min(wanted2, innerHeight - size.height - EDGE));
    menu.style.width = `${size.width}px`;
    menu.style.left = `${Math.round(left)}px`;
    menu.style.top = `${Math.round(top)}px`;
    menu.dataset.from = [from.left - Math.round(left), from.top - Math.round(top), from.width, from.height].join(" ");
    menu.dataset.side = current2 ? "center" : "bottom";
    trigger.dataset.mgOpen = "";
    trigger.setAttribute("aria-expanded", "true");
    const key2 = (event) => {
      const at = rows2.indexOf(document.activeElement);
      if (event.key === "Escape" || event.key === "Tab") close3();
      else if (event.key === "ArrowDown") rows2[(at + 1) % rows2.length]?.focus();
      else if (event.key === "ArrowUp") rows2[(at + rows2.length - 1) % rows2.length]?.focus();
      else if (event.key === "Home") rows2[0]?.focus();
      else if (event.key === "End") rows2.at(-1)?.focus();
      else return event.stopPropagation();
      event.preventDefault();
      event.stopPropagation();
    };
    const outside2 = (event) => {
      if (event.target instanceof Node && menu.contains(event.target)) return;
      close3();
      const swallow = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener("click", swallow, true), 400);
    };
    const leave = () => close3(true);
    window.addEventListener("keydown", key2, true);
    window.addEventListener("pointerdown", outside2, true);
    window.addEventListener("resize", leave);
    const close3 = (instant = false) => {
      closeOpen = null;
      window.removeEventListener("keydown", key2, true);
      window.removeEventListener("pointerdown", outside2, true);
      window.removeEventListener("resize", leave);
      trigger.setAttribute("aria-expanded", "false");
      if (trigger.isConnected && menu.contains(document.activeElement)) trigger.focus({ preventScroll: true });
      let timer = 0;
      const gone = () => {
        clearTimeout(timer);
        delete trigger.dataset.mgOpen;
        menu.remove();
      };
      if (instant) return gone();
      menu.dataset.closing = "";
      menu.addEventListener("mg-closed", gone, { once: true });
      timer = window.setTimeout(gone, "mgLive" in document.documentElement.dataset ? GROWN_BACK_MS : FADED_MS);
    };
    closeOpen = close3;
    (current2 ?? rows2[0])?.focus({ preventScroll: true });
  }
  function select(name, options, value, changed) {
    const node = el("button", "mg-button mg-select");
    node.type = "button";
    node.setAttribute("aria-haspopup", "listbox");
    let chosen2 = value;
    const text = el("span", "");
    const show = () => {
      const label2 = options.find((o) => o.value === chosen2)?.label ?? "";
      text.textContent = label2;
      node.setAttribute("aria-label", `${name}: ${label2}`);
    };
    node.append(text, icon("M8 10l4-4 4 4M8 14l4 4 4-4"));
    node.addEventListener(
      "click",
      () => openMenu(
        node,
        options.map((o) => ({
          label: o.label,
          checked: o.value === chosen2,
          run() {
            chosen2 = o.value;
            show();
            changed(o.value);
          }
        })),
        name
      )
    );
    show();
    return node;
  }

  // src/plugins/glass-layout/preferences.ts
  var define = (preference2) => preference2;
  var PREFERENCES = [
    define({
      key: "appearance",
      group: "Appearance",
      label: "Mode",
      description: "Light, dark, or whatever the system uses.",
      initial: "dark",
      options: [
        { value: "dark", label: "Dark" },
        { value: "light", label: "Light" },
        { value: "auto", label: "Match the system" }
      ]
    }),
    define({
      key: "barPosition",
      group: "Appearance",
      label: "Bar position",
      description: "Names along the top, or icons at the bottom or down the side.",
      initial: "top",
      options: [
        { value: "top", label: "Top" },
        { value: "bottom", label: "Bottom" },
        { value: "side", label: "Side" }
      ]
    }),
    define({ key: "ambient", group: "Appearance", label: "Ambient light", description: "The featured title's colours light the page around it.", initial: true }),
    define({ key: "rotateFeatured", group: "Appearance", label: "Rotate featured titles", description: "The featured card moves on to the next title by itself.", initial: true }),
    define({
      key: "titleView",
      group: "Titles",
      label: "Open titles as",
      description: "A sheet over the page, or a page that fills the window.",
      initial: "sheet",
      options: [
        { value: "sheet", label: "Sheet" },
        { value: "full", label: "Full screen" }
      ]
    }),
    define({ key: "trailers", group: "Titles", label: "Play trailers", description: "When a title opens, its trailer plays without sound in place of the artwork. Trailerio finds it.", initial: true }),
    define({ key: "hoverDetails", group: "Titles", label: "Details on hover", description: "Rest the pointer on a card to see what the title is about.", initial: true }),
    define({ key: "people", group: "Titles", label: "Cast and ratings", description: "Photos and lives of the cast, and more ratings. They come from Wikidata, Wikipedia and TVmaze, which are sent the title's IMDb number or the person's name.", initial: true }),
    define({ key: "quickLook", group: "Titles", label: "Quick Look", description: "Hold a card, or press Space on it, to preview the title.", initial: true }),
    define({
      key: "skipIntro",
      group: "Player",
      label: "Intros and recaps",
      description: "Marks them on the player's bar, and skips them. The times come from introdb.app.",
      initial: "button",
      options: [
        { value: "button", label: "Show a skip button" },
        { value: "auto", label: "Skip automatically" },
        { value: "off", label: "Off" }
      ]
    }),
    define({ key: "pauseScreen", group: "Player", label: "Pause screen", description: "Pausing brings up the title's artwork and what is left of it.", initial: true }),
    define({ key: "playerWidgets", group: "Player widgets", label: "Widgets in the player", description: "Small glass tiles over the film. Off, the player shows only its controls.", initial: false }),
    define({ key: "widgetsPlaying", group: "Player widgets", label: "Widgets while playing", description: "They come up with the controls. Off, they wait until you pause.", initial: true }),
    define({ key: "widgetClock", group: "Player widgets", label: "Clock widget", description: "The day and the time.", initial: true }),
    define({ key: "widgetEnds", group: "Player widgets", label: "Time left widget", description: "When what you are watching ends.", initial: true }),
    define({ key: "widgetNext", group: "Player widgets", label: "Up next widget", description: "The next episode, or a film's rating.", initial: true }),
    define({ key: "widgetSleep", group: "Player widgets", label: "Sleep timer widget", description: "Pauses after a while, or at the end.", initial: true }),
    define({ key: "widgetWeather", group: "Player widgets", label: "Weather widget", description: "For the city you type in it. The city's name goes to open-meteo.com.", initial: false })
  ];
  var values = Object.fromEntries(PREFERENCES.map((p) => [p.key, p.initial]));
  var listeners2 = /* @__PURE__ */ new Set();
  var preference = (key2) => values[key2];
  var onPreference = (changed) => void listeners2.add(changed);
  function accept(key2, value) {
    const p = PREFERENCES.find((one) => one.key === key2);
    const known = p?.options ? p.options.some((o) => o.value === value) : typeof value === "boolean";
    if (!known || values[key2] === value) return;
    values[key2] = value;
    listeners2.forEach((changed) => changed(key2));
  }
  function setPreference(key2, value) {
    accept(key2, value);
    void StremioEnhancedAPI.saveSetting(key2, value);
  }
  function turnPreference(p) {
    const at = p.options?.findIndex((o) => o.value === values[p.key]) ?? -1;
    setPreference(p.key, p.options ? p.options[(at + 1) % p.options.length].value : !values[p.key]);
  }
  async function loadPreferences() {
    await StremioEnhancedAPI.registerSettings(
      PREFERENCES.map((p) => ({
        key: p.key,
        type: p.options ? "select" : "toggle",
        label: p.label,
        description: p.description,
        defaultValue: p.initial,
        options: p.options
      }))
    );
    const saved2 = await Promise.all(PREFERENCES.map((p) => StremioEnhancedAPI.getSetting(p.key)));
    PREFERENCES.forEach((p, i) => accept(p.key, saved2[i]));
    StremioEnhancedAPI.onSettingsSaved((changed) => {
      for (const [key2, value] of Object.entries(changed ?? {})) accept(key2, value);
    });
  }

  // src/plugins/glass-layout/switch.ts
  function toggle(name, on2, changed) {
    const node = el("div", `mg-switch toggle-container-mgown${on2 ? " checked" : ""}`);
    node.setAttribute("role", "switch");
    node.setAttribute("aria-label", name);
    node.setAttribute("aria-checked", String(on2));
    node.tabIndex = 0;
    node.append(el("div", "toggle-mgown"));
    const flip = () => {
      on2 = !on2;
      node.classList.toggle("checked", on2);
      node.setAttribute("aria-checked", String(on2));
      changed(on2);
    };
    node.addEventListener("click", flip);
    node.addEventListener("keydown", (event) => {
      if (event.key !== " " && event.key !== "Enter") return;
      event.preventDefault();
      event.stopPropagation();
      flip();
    });
    return node;
  }

  // src/plugins/glass-layout/home-layout.ts
  var SAVED = "mg-home";
  var DRAG = 6;
  var NEAR = 140;
  var EDGE2 = 96;
  var PACE = 900;
  var BAR = 80;
  var NAME_LENGTH = 40;
  function read() {
    const strings = (value) => Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
    try {
      const saved2 = JSON.parse(localStorage.getItem(SAVED) ?? "{}") ?? {};
      const names = Object.entries(saved2.names ?? {}).filter(([, name]) => typeof name === "string" && name);
      return { order: strings(saved2.order), hidden: strings(saved2.hidden), names: Object.fromEntries(names) };
    } catch {
      return { order: [], hidden: [], names: {} };
    }
  }
  function sorted(rows2, order) {
    const byKey = new Map(rows2.map((row) => [row.key, row]));
    const keys = order.filter((key2) => byKey.has(key2));
    rows2.forEach(({ key: key2 }, i) => {
      if (!keys.includes(key2)) keys.splice(i === 0 ? 0 : keys.indexOf(rows2[i - 1].key) + 1, 0, key2);
    });
    return keys.map((key2) => byKey.get(key2));
  }
  var begin = null;
  var wanted = false;
  function editHome() {
    if (begin && document.documentElement.dataset.mgRoute === "board") return begin();
    wanted = true;
    location.hash = "#/";
    setTimeout(() => wanted && begin?.());
  }
  function createHomeLayout(list) {
    let saved2 = read();
    let rows2 = [];
    let after = [];
    let editing = false;
    let dragging = false;
    const drawn = /* @__PURE__ */ new Map();
    const keep = () => localStorage.setItem(SAVED, JSON.stringify(saved2));
    const nameOf = (row) => saved2.names[row.key] || row.name;
    const shown = () => sorted(rows2, saved2.order).filter((row) => editing || !row.empty && !saved2.hidden.includes(row.key));
    const nodes = () => shown().map((row) => drawn.get(row.key).node);
    const scroller = () => list.closest(byClass("board-content"));
    const spoken = el("p", "mg-spoken");
    spoken.setAttribute("role", "status");
    const say = (key2) => {
      const now = shown();
      const at = now.findIndex((row) => row.key === key2);
      if (now[at]) spoken.textContent = `${nameOf(now[at])}, ${at + 1} of ${now.length}`;
    };
    const dress = (row, node) => {
      const head = node.querySelector(".mg-row-head");
      const hidden = saved2.hidden.includes(row.key);
      const name = node.querySelector(".mg-row-name");
      if (name) name.textContent = nameOf(row);
      head.querySelector(".mg-row-grip")?.setAttribute("aria-label", `Move ${nameOf(row)}`);
      node.toggleAttribute("data-hidden", editing && hidden);
      const cards = node.querySelector(".mg-row-cards");
      if (cards) cards.inert = editing;
      const tools = head.querySelector(".mg-row-tools");
      if (!editing) return tools?.remove();
      if (tools) return;
      const fresh = el("div", "mg-row-tools");
      const field = el("input", "mg-row-field");
      field.value = nameOf(row);
      field.placeholder = row.name;
      field.maxLength = NAME_LENGTH;
      field.setAttribute("aria-label", `Name of the row ${row.name}`);
      field.addEventListener("input", () => {
        const typed = field.value.trim();
        if (typed && typed !== row.name) saved2.names[row.key] = typed;
        else delete saved2.names[row.key];
        keep();
        dress(row, node);
      });
      field.addEventListener("blur", () => field.value = nameOf(row));
      for (const type of ["keydown", "keyup", "keypress"]) {
        field.addEventListener(type, (event) => {
          event.stopPropagation();
          if (type === "keydown" && event.key === "Enter") field.blur();
        });
      }
      fresh.append(
        field,
        toggle(`Show ${row.name}`, !hidden, (on2) => {
          saved2.hidden = saved2.hidden.filter((key2) => key2 !== row.key);
          if (!on2) saved2.hidden.push(row.key);
          keep();
          dress(row, node);
        })
      );
      head.append(fresh);
    };
    const make = (row) => {
      const node = row.build();
      const head = node.querySelector(".mg-row-head");
      const grip = el("button", "mg-row-grip");
      grip.type = "button";
      grip.append(icon(GLYPHS.grip));
      grip.addEventListener("click", () => start(grip));
      grip.addEventListener("keydown", (event) => {
        const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
        if (!by) return;
        event.preventDefault();
        event.stopPropagation();
        start(grip);
        step(row.key, by);
        grip.focus({ preventScroll: true });
        node.scrollIntoView({ block: "nearest" });
      });
      head.prepend(grip);
      head.addEventListener("pointerdown", (event) => {
        const target = event.target;
        if (event.button !== 0 || target.closest("input, [role='switch']") || !editing && !target.closest(".mg-row-grip")) return;
        lift(row.key, node, grip, event);
      });
      return node;
    };
    const draw = () => {
      if (dragging) return;
      const now = shown();
      for (const row of now) {
        const old = drawn.get(row.key);
        if (old?.sign !== row.sign) {
          const node = make(row);
          old?.node.replaceWith(node);
          drawn.set(row.key, { node, sign: row.sign });
        }
        dress(row, drawn.get(row.key).node);
      }
      const want = [...now.map((row) => drawn.get(row.key).node), ...editing ? [] : [...after, edit], spoken];
      for (const node of [...list.children]) if (!want.includes(node)) node.remove();
      want.forEach((node, i) => {
        if (list.children[i] !== node) list.insertBefore(node, list.children[i] ?? null);
      });
    };
    const glide2 = (change) => {
      const before = new Map(nodes().map((node) => [node, node.getBoundingClientRect().top]));
      change();
      draw();
      const all = nodes();
      for (const node of all) {
        node.dataset.still = "";
        node.style.removeProperty("--mg-shift");
      }
      const by = all.map((node) => (before.get(node) ?? node.getBoundingClientRect().top) - node.getBoundingClientRect().top);
      all.forEach((node, i) => node.style.setProperty("--mg-shift", `${by[i]}px`));
      void list.offsetHeight;
      for (const node of all) {
        delete node.dataset.still;
        node.style.removeProperty("--mg-shift");
      }
    };
    const reorder = (key2, to) => {
      const keys = shown().map((row) => row.key).filter((one) => one !== key2);
      keys.splice(to, 0, key2);
      saved2.order = keys;
      keep();
    };
    const step = (key2, by) => {
      const at = shown().findIndex((row) => row.key === key2);
      const to = Math.min(Math.max(at + by, 0), rows2.length - 1);
      if (to !== at) glide2(() => reorder(key2, to));
      say(key2);
    };
    const lift = (key2, row, grip, down) => {
      let y = down.clientY;
      let frame = 0;
      let to = 0;
      let follow = () => {
      };
      const begun = () => {
        start(grip);
        const board = scroller();
        const all = nodes();
        const from = all.indexOf(row);
        const scrolled = board?.scrollTop ?? 0;
        const startY = down.clientY;
        const middles = all.map((node) => node.offsetTop + node.offsetHeight / 2);
        const room = all.length > 1 ? Math.abs(all[from ? from - 1 : 1].offsetTop - row.offsetTop) : 0;
        to = from;
        dragging = true;
        row.dataset.dragging = "";
        let top = scrolled;
        let last = performance.now();
        follow = () => {
          const now = performance.now();
          const near = (gap) => Math.min(Math.max(1 - gap / EDGE2, 0), 1);
          const pull = y > startY ? near(innerHeight - y) : -near(y - BAR);
          if (board && pull) {
            const end = board.scrollHeight - board.clientHeight;
            top = Math.min(Math.max(top + pull * PACE * Math.min(now - last, 50) / 1e3, 0), end);
            board.scrollTop = top;
          }
          last = now;
          const by = y - startY + top - scrolled;
          const middle2 = middles[from] + by;
          to = middles.filter((m, i) => i !== from && m < middle2).length;
          row.style.setProperty("--mg-shift", `${by}px`);
          all.forEach((node, i) => {
            if (i === from) return;
            const away = i > from && i <= to ? -room : i < from && i >= to ? room : 0;
            node.style.setProperty("--mg-shift", `${away}px`);
          });
          frame = requestAnimationFrame(follow);
        };
        frame = requestAnimationFrame(follow);
      };
      const move2 = (event) => {
        y = event.clientY;
        if (!dragging && Math.abs(y - down.clientY) >= DRAG) begun();
      };
      const up = () => {
        window.removeEventListener("pointermove", move2);
        window.removeEventListener("pointerup", up);
        window.removeEventListener("pointercancel", up);
        if (!dragging) return;
        cancelAnimationFrame(frame);
        dragging = false;
        delete row.dataset.dragging;
        glide2(() => reorder(key2, to));
        say(key2);
      };
      down.preventDefault();
      grip.focus({ preventScroll: true });
      window.addEventListener("pointermove", move2);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    };
    const tray = el("div", "mg-tray mg-home-tray");
    tray.dataset.mgGlass = "panel";
    const face2 = el("div", "mg-tray-face");
    face2.append(
      el("span", "", "Drag rows into place, or type a new name"),
      button("Reset", null, "plain", () => {
        glide2(() => {
          saved2 = { order: [], hidden: [], names: {} };
          localStorage.removeItem(SAVED);
          for (const { node } of drawn.values()) node.querySelector(".mg-row-tools")?.remove();
        });
      }),
      button("Done", null, "primary", () => finish())
    );
    tray.append(face2);
    const escape = (event) => {
      if (event.key !== "Escape" || document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
      event.preventDefault();
      event.stopPropagation();
      finish();
    };
    const left = () => finish();
    const start = (anchor) => {
      wanted = false;
      if (editing) return;
      const top = anchor?.getBoundingClientRect().top;
      editing = true;
      list.dataset.editing = "";
      draw();
      document.body.append(tray);
      window.addEventListener("keydown", escape, true);
      window.addEventListener("hashchange", left);
      const board = scroller();
      if (!board) return;
      if (anchor && top !== void 0) board.scrollTop += anchor.getBoundingClientRect().top - top;
      else board.scrollTop += list.getBoundingClientRect().top - NEAR;
    };
    const finish = () => {
      if (!editing) return;
      editing = false;
      delete list.dataset.editing;
      tray.remove();
      window.removeEventListener("keydown", escape, true);
      window.removeEventListener("hashchange", left);
      draw();
    };
    const edit = button("Edit Home", icon(GLYPHS.edit), "plain", () => start());
    edit.classList.add("mg-home-edit");
    const open4 = () => start();
    begin = open4;
    return {
      show(next, loading) {
        rows2 = next;
        after = loading;
        draw();
        if (wanted && rows2.length) start();
      },
      stop() {
        finish();
        if (begin === open4) begin = null;
      }
    };
  }

  // src/plugins/glass-layout/route.ts
  var TABS = [
    { id: "home", label: "Home", hash: "#/" },
    { id: "movies", label: "Movies", hash: "#/?tab=movies" },
    { id: "shows", label: "Shows", hash: "#/?tab=shows" },
    { id: "anime", label: "Anime", hash: "#/?tab=anime" }
  ];
  var routeOf = (hash = location.hash) => hash.replace(/^#\/?/, "").split(/[/?]/)[0] || "board";
  var isSheet = (route) => route === "detail" || route === "settings";
  function tabOf(hash = location.hash) {
    if (routeOf(hash) !== "board") return null;
    const id = new URLSearchParams(hash.split("?")[1]).get("tab");
    return TABS.find((t) => t.id === id)?.id ?? "home";
  }
  var page = "#/";
  var pageBehind = () => page;
  function followRoute(changed) {
    const update = () => {
      const route = routeOf();
      document.documentElement.dataset.mgRoute = route;
      if (!isSheet(route) && route !== "player") page = location.hash || "#/";
      changed();
    };
    window.addEventListener("hashchange", update);
    update();
    return () => {
      window.removeEventListener("hashchange", update);
      delete document.documentElement.dataset.mgRoute;
    };
  }
  function markSheets() {
    const mark2 = (kind) => (el2) => {
      const container = el2.closest(".route-container");
      if (!container) return;
      container.dataset.mgKind = kind;
      return () => {
        delete container.dataset.mgKind;
      };
    };
    const stops = [watch(`.route-content > ${byClass("details")}`, mark2("detail")), watch(`.route-content > ${byClass("settings-container")}`, mark2("settings"))];
    return () => stops.forEach((stop) => stop());
  }

  // src/plugins/glass-layout/tv.ts
  var root = document.documentElement;
  var host2 = window;
  var calm = matchMedia("(prefers-reduced-motion: reduce)");
  var GLIDE_MS = 260;
  var INVOKE = 6;
  var FOCUSABLE = 'a[href], button:not(:disabled), input, textarea, [role="switch"], [role="radio"], [role="option"], [tabindex]:not([tabindex="-1"])';
  var SKIPPED = '.mg-name, .mg-dot, .mg-row-grip, .mg-row-title *, .mg-home-edit, .mg-sheet-close, [inert] *, [aria-hidden="true"] *';
  var OWN_KEYS = ".mg-menu:not([data-closing]), .mg-palette-backdrop:not([data-closing]), .mg-intro, .mg-categories:not([data-closing]), .mg-peek-veil, .mg-rows[data-editing]";
  var WAYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" };
  var on = false;
  var listeners3 = /* @__PURE__ */ new Set();
  var isTv = () => on;
  var onTv = (changed) => void listeners3.add(changed);
  function fullScreen(full) {
    const bridge = host2.chrome?.webview ?? host2.ipc;
    if (bridge) bridge.postMessage(JSON.stringify({ id: 0, type: INVOKE, args: ["win-set-visibility", { fullscreen: full }] }));
    else if (full) root.requestFullscreen?.().catch(() => {
    });
    else if (document.fullscreenElement) void document.exitFullscreen();
  }
  function setTv(next) {
    if (next === on) return;
    on = next;
    root.toggleAttribute("data-mg-tv", on);
    fullScreen(on);
    listeners3.forEach((changed) => changed());
    if (on) {
      window.addEventListener("keydown", key, true);
      document.addEventListener("focusin", mark);
      setTimeout(() => on && focusOn(spots(page2())[0]), 80);
    } else {
      window.removeEventListener("keydown", key, true);
      document.removeEventListener("focusin", mark);
      delete root.dataset.mgTvAt;
    }
  }
  function mark() {
    const at = document.activeElement;
    root.dataset.mgTvAt = at?.closest(".mg-bar") ? "bar" : at?.closest(".mg-hero") ? "hero" : "rows";
  }
  var bar = () => document.querySelector(".mg-bar");
  var isShown = (node) => node.getClientRects().length > 0 && getComputedStyle(node).visibility !== "hidden";
  function page2() {
    const dialogs = [...document.querySelectorAll(`.modals-container > *, ${byClass("modal-dialog-container")}`)].filter(isShown);
    const sheet = document.querySelector(".mg-sheet-veil:not([data-closing]) .mg-sheet");
    const search = document.querySelector(".mg-tv-search");
    const pages = [...document.querySelectorAll(".route-container")].filter(isShown);
    return dialogs.at(-1) ?? sheet ?? (search && isShown(search) ? search : null) ?? pages.at(-1) ?? document.body;
  }
  var spots = (within) => [...within?.querySelectorAll(FOCUSABLE) ?? []].filter((node) => !node.matches(SKIPPED) && isShown(node));
  var middle = (box) => box.left + box.width / 2;
  function across(from, nodes, sign) {
    const centre = from.top + from.height / 2;
    const ahead = nodes.map((node) => ({ node, box: node.getBoundingClientRect() })).filter(({ box }) => (box.top + box.height / 2 - centre) * sign > Math.min(from.height, box.height) / 2).map((one) => ({ ...one, gap: sign > 0 ? one.box.top - from.bottom : from.top - one.box.bottom }));
    if (!ahead.length) return void 0;
    const first = ahead.reduce((best, one) => one.gap < best.gap ? one : best);
    const line2 = ahead.filter(({ gap }) => gap <= first.gap + first.box.height / 2);
    const inSight = line2.filter(({ box }) => middle(box) > 0 && middle(box) < innerWidth);
    const off = (box) => Math.abs(middle(box) - middle(from));
    return (inSight.length ? inSight : line2).reduce((best, one) => off(one.box) < off(best.box) ? one : best).node;
  }
  function along(from, nodes, sign) {
    const ahead = nodes.map((node) => ({ node, box: node.getBoundingClientRect() })).filter(({ box }) => {
      const shared = Math.min(box.bottom, from.bottom) - Math.max(box.top, from.top);
      return shared > Math.min(box.height, from.height) * 0.4 && (middle(box) - middle(from)) * sign > 1;
    });
    return ahead.length ? ahead.reduce((best, one) => Math.abs(middle(one.box) - middle(from)) < Math.abs(middle(best.box) - middle(from)) ? one : best).node : void 0;
  }
  var gliding = /* @__PURE__ */ new WeakMap();
  function glide(node, axis, goal) {
    const frames = gliding.get(node) ?? {};
    gliding.set(node, frames);
    cancelAnimationFrame(frames[axis] ?? 0);
    const most = axis === "scrollTop" ? node.scrollHeight - node.clientHeight : node.scrollWidth - node.clientWidth;
    const to = Math.min(Math.max(goal, 0), most);
    const from = node[axis];
    if (calm.matches) return void (node[axis] = to);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, Math.max(0, now - start) / GLIDE_MS);
      node[axis] = from + (to - from) * (1 - (1 - t) ** 3);
      if (t < 1) frames[axis] = requestAnimationFrame(step);
    };
    frames[axis] = requestAnimationFrame(step);
  }
  function scrollerOf(node) {
    for (let at = node.parentElement; at; at = at.parentElement) {
      if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
    }
    return null;
  }
  function bring(node) {
    if (node.closest(".mg-bar")) return;
    const cards = node.closest(".mg-row-cards");
    if (cards) {
      const box2 = node.getBoundingClientRect();
      const row = cards.getBoundingClientRect();
      const gutter = parseFloat(getComputedStyle(cards).paddingLeft);
      const over = box2.right - (row.right - gutter);
      const under = box2.left - (row.left + gutter);
      if (under < 0) glide(cards, "scrollLeft", cards.scrollLeft + under);
      else if (over > 0) glide(cards, "scrollLeft", cards.scrollLeft + over);
    }
    const board = scrollerOf(cards ?? node);
    if (!board) return;
    if (node.closest(".mg-hero, .mg-tv-keys")) return glide(board, "scrollTop", 0);
    const box = (node.closest(".mg-row") ?? node).getBoundingClientRect();
    const view = board.getBoundingClientRect();
    glide(board, "scrollTop", board.scrollTop + box.top + box.height / 2 - (view.top + view.height / 2));
  }
  function focusOn(node) {
    if (!node) return;
    node.focus({ preventScroll: true });
    bring(node);
    if (node.matches(".mg-tab:not(.selected)")) node.click();
  }
  function move(way) {
    const front = page2();
    const inFront = spots(front);
    const strip = front.closest(".mg-sheet, .modals-container") ? [] : spots(bar());
    const at = document.activeElement;
    const inBar = Boolean(at && strip.includes(at));
    if (!at || !(inBar || inFront.includes(at))) return focusOn(inFront[0] ?? strip[0]);
    const from = at.getBoundingClientRect();
    if (way === "left" || way === "right") return focusOn(along(from, inBar ? strip : inFront, way === "right" ? 1 : -1));
    if (inBar) return way === "down" ? focusOn(inFront[0]) : void 0;
    const next = across(from, inFront, way === "down" ? 1 : -1);
    if (next || way === "down") return focusOn(next);
    focusOn(strip.find((node) => node.matches("input")) ?? strip.find((node) => node.matches(".mg-tab.selected")) ?? strip[0]);
  }
  function key(event) {
    if (event.metaKey || event.ctrlKey || event.altKey || document.querySelector(OWN_KEYS)) return;
    const route = routeOf();
    const take = () => {
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    if (event.key === "Escape") {
      if (route === "detail" || route === "settings" || document.querySelector(".mg-tv-search")) return;
      if (route === "player" && document.querySelector(`${byClass("player-container")} ${byClass("menu-layer")}`)) return;
      take();
      if (route !== "board") history.back();
      return;
    }
    const way = WAYS[event.key];
    if (!way || route === "player" || route === "intro") return;
    const field = event.target;
    if (field instanceof HTMLInputElement && field.type !== "checkbox" && (way === "left" || way === "right")) {
      const edge = way === "left" ? 0 : field.value.length;
      if (field.selectionStart !== edge || field.selectionEnd !== edge) return;
    }
    take();
    move(way);
  }

  // src/plugins/glass-layout/bar.ts
  var SCROLLED_PX = 16;
  var COMMAND = /Mac/.test(navigator.platform) ? "\u2318" : "Ctrl ";
  var TIP_SIDE = { top: "below", bottom: "above", side: "right" };
  var bar2 = null;
  var selected = "";
  var go = (hash) => () => {
    location.hash = hash;
  };
  function updateBar() {
    const route = document.documentElement.dataset.mgRoute;
    if (route !== "detail" && route !== "settings") selected = tabOf() ?? (route === "library" ? route : "");
    bar2?.querySelectorAll(".mg-tab").forEach((tab) => {
      const on2 = tab.dataset.tab === selected;
      tab.classList.toggle("selected", on2);
      if (on2) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
  }
  async function accountItems() {
    const inside = await signedIn().catch(() => false);
    return [
      { label: "Library", glyph: GLYPHS.library, run: go("#/library") },
      { label: "Discover", glyph: GLYPHS.discover, run: go("#/discover") },
      { label: "Calendar", glyph: GLYPHS.calendar, run: go("#/calendar") },
      { label: "Add-ons", glyph: GLYPHS.addons, run: go("#/addons") },
      {
        label: isLight() ? "Dark mode" : "Light mode",
        glyph: isLight() ? GLYPHS.moon : GLYPHS.sun,
        run: () => setPreference("appearance", isLight() ? "dark" : "light")
      },
      { label: isTv() ? "Leave TV Mode" : "TV Mode", glyph: GLYPHS.tv, run: () => setTv(!isTv()) },
      // Dragging is for the mouse.
      ...isTv() ? [] : [{ label: "Edit Home", glyph: GLYPHS.edit, run: editHome }],
      { label: "Settings", glyph: GLYPHS.settings, run: go("#/settings") },
      inside ? { label: "Log out", glyph: GLYPHS.out, run: () => void dispatch("Ctx", { action: "Logout" }) } : { label: "Log in", glyph: GLYPHS.account, run: go("#/intro") }
    ];
  }
  function buildTv(search) {
    const node = el("header", "mg-bar");
    node.dataset.mgSide = TIP_SIDE.top;
    const key2 = (name2, glyphs, className, run) => {
      const one = el("button", `mg-tv-key ${className}`);
      one.type = "button";
      one.setAttribute("aria-label", name2);
      one.append(...glyphs.map((glyph) => icon(glyph)));
      one.addEventListener("click", run);
      return one;
    };
    const account = key2("Account and more", [GLYPHS.account, GLYPHS.down], "mg-tv-account", async () => openMenu(account, await accountItems()));
    account.setAttribute("aria-haspopup", "menu");
    const tabs = el("nav", "mg-tv-tabs");
    tabs.setAttribute("aria-label", "Main");
    for (const { id, label: label2, hash } of [...TABS, { id: "library", label: "Library", hash: "#/library" }]) {
      const tab = el("a", "mg-tab");
      tab.href = hash;
      tab.dataset.tab = id;
      tab.append(el("span", "", label2));
      tabs.append(tab);
    }
    const middle2 = el("div", "mg-tv-middle");
    middle2.append(key2("Search", [GLYPHS.search], "mg-tv-find", search), tabs);
    const name = wordmark();
    name.tabIndex = -1;
    node.append(account, middle2, name);
    return node;
  }
  function wordmark() {
    const name = el("a", "mg-name", "Refract");
    name.href = "#/";
    name.append(" ", el("small", "", "for Stremio"));
    return name;
  }
  function build(search) {
    if (isTv()) return buildTv(search);
    const position = preference("barPosition");
    const node = el("header", "mg-bar");
    node.dataset.mgSide = TIP_SIDE[position];
    const name = wordmark();
    const tabs = el("nav", "mg-tabs");
    tabs.setAttribute("aria-label", "Main");
    TABS.forEach(({ id, label: label2, hash }, i) => {
      const tab = el("a", "mg-tab");
      tab.href = hash;
      tab.dataset.tab = id;
      if (position === "top") tab.append(el("span", "", label2));
      else {
        tab.append(icon(GLYPHS[id]));
        tab.setAttribute("aria-label", label2);
        tab.dataset.mgTip = label2;
        tab.dataset.mgKeys = `${COMMAND}${i + 1}`;
      }
      tabs.append(tab);
    });
    const find = button("Search", icon(GLYPHS.search), "round", search);
    find.dataset.mgKeys = `${COMMAND}K`;
    const account = button("Account and more", icon(GLYPHS.account), "round", async () => openMenu(account, await accountItems()));
    account.setAttribute("aria-haspopup", "menu");
    const end = el("div", "mg-bar-end");
    end.append(find, account);
    node.append(name, tabs, end);
    return node;
  }
  function mountBar(search) {
    let rebuild = () => {
    };
    onPreference((key2) => key2 === "barPosition" && rebuild());
    onTv(() => rebuild());
    const keys = (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey || document.documentElement.dataset.mgRoute === "player") return;
      const tab = TABS[Number(event.key) - 1];
      if (!tab || document.querySelector(".mg-intro")) return;
      event.preventDefault();
      location.hash = tab.hash;
    };
    window.addEventListener("keydown", keys);
    const stop = watch(".routes-container", (routes) => {
      const place = () => {
        document.documentElement.dataset.mgBar = isTv() ? "top" : preference("barPosition");
        const node = build(search);
        bar2?.remove();
        bar2 = node;
        routes.prepend(node);
        updateBar();
      };
      rebuild = place;
      place();
      const scroll = (event) => {
        const target = event.target;
        if (target instanceof HTMLElement && target.scrollHeight > target.clientHeight && target.clientHeight > innerHeight / 2) {
          bar2?.toggleAttribute("data-over", target.scrollTop > SCROLLED_PX);
        }
      };
      const move2 = () => bar2?.removeAttribute("data-over");
      routes.addEventListener("scroll", scroll, { capture: true, passive: true });
      window.addEventListener("hashchange", move2);
      return () => {
        routes.removeEventListener("scroll", scroll, true);
        window.removeEventListener("hashchange", move2);
        bar2?.remove();
        bar2 = null;
        rebuild = () => {
        };
      };
    });
    return () => {
      window.removeEventListener("keydown", keys);
      stop();
    };
  }

  // src/plugins/glass-layout/controls.css
  var controls_default = `/* The top bar, buttons, menus and Quick Look. Every value comes from the
   Refract design system (the --ds-* and --mg-* variables). */

/* ---------- Top bar ---------- */
.mg-bar {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: var(--ds-space-24);
    align-items: center;
    height: var(--mg-top);
    padding-inline: var(--mg-gutter);
    overflow: visible;
    pointer-events: none;
}

.mg-bar > * {
    pointer-events: auto;
}

/* What scrolls under the bar fades into the page. */
.mg-bar::before {
    content: "";
    position: absolute;
    inset: 0 0 calc(-1 * var(--ds-space-24));
    background: linear-gradient(var(--mg-page) 30%, transparent);
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-bar[data-over]::before {
    opacity: 1;
}

/* Pages that bring their own way back. */
html:is([data-mg-route="player"], [data-mg-route="intro"], [data-mg-plain]) .mg-bar {
    display: none;
}

.mg-name {
    position: relative;
    justify-self: start;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-lg);
    letter-spacing: -0.02em;
    line-height: 1.1;
}

.mg-name small {
    display: block;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-sm);
    font-weight: var(--ds-font-weight-body, 400);
    line-height: 1.2;
    letter-spacing: 0;
}

.mg-tabs {
    position: relative;
    display: flex;
    padding: var(--ds-space-4);
    overflow: visible;
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-full);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-floating);
}

.mg-tab {
    display: grid;
    place-items: center;
    height: var(--ds-space-40);
    padding-inline: var(--ds-space-20);
    border-radius: var(--ds-radius-full);
    font: var(--ds-text-body-lg);
    white-space: nowrap;
}

/* Named, not inherited: the glass redraws labels and hides the page's own by making inherited colours clear. */
.mg-tab span {
    color: var(--ds-color-text-primary);
}

.mg-tab.selected {
    background: var(--mg-tint-selected);
}

.mg-tab.selected span {
    color: var(--mg-accent-text);
}

/* Live, the pill is glass and colours the label it slides over. */
[data-lg-entered]:not([data-lg-fallback]) > .mg-tab.selected {
    background: transparent;
}

[data-lg-entered]:not([data-lg-fallback]) > .mg-tab.selected span {
    color: var(--ds-color-text-primary);
}

.mg-bar-end {
    position: relative;
    display: flex;
    gap: var(--ds-space-12);
    justify-self: end;
    overflow: visible;
}

/* At the bottom and down the side it is icons, which the tooltip names. */
:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar {
    display: flex;
    gap: var(--ds-space-12);
    justify-content: center;
    height: auto;
    padding: 0;
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar::before,
:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-name {
    display: none;
}

[data-mg-bar="bottom"] .mg-bar {
    inset: auto 0 var(--ds-space-24);
}

[data-mg-bar="side"] .mg-bar {
    inset: 0 auto 0 0;
    flex-direction: column;
    width: calc(var(--mg-side) + var(--ds-space-8));
}

[data-mg-bar="side"] :is(.mg-tabs, .mg-bar-end) {
    flex-direction: column;
    justify-self: center;
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    padding: 0;
    color: var(--ds-color-text-primary);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab.selected {
    color: var(--mg-accent-text);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-tab:not(.selected):hover {
    background: var(--mg-tint-hover);
}

:is([data-mg-bar="bottom"], [data-mg-bar="side"]) .mg-bar .mg-round {
    width: calc(var(--ds-space-48) + var(--ds-space-8));
    height: calc(var(--ds-space-48) + var(--ds-space-8));
}

.mg-tab svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

/* ---------- Tooltip ----------
 * One for the app: it slides from control to control while its words roll over. */
.mg-tip {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 2147483600;
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    font-size: var(--ds-font-size-13);
    pointer-events: none;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-tooltip) var(--ds-motion-easing-hover);
}

.mg-tip[data-on] {
    opacity: 1;
}

.mg-tip[data-moving] {
    transition:
        transform var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing),
        width var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing),
        opacity var(--ds-motion-duration-tooltip) var(--ds-motion-easing-hover);
}

.mg-tip-text {
    position: absolute;
    top: 0;
    left: 0;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    height: var(--ds-space-32);
    padding-inline: var(--ds-space-16);
    white-space: nowrap;
}

.mg-tip kbd {
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    color: color-mix(in srgb, var(--ds-color-white) 62%, transparent);
    font: inherit;
}

/* ---------- Confetti and snow ---------- */
.mg-effect {
    position: fixed;
    inset: 0;
    z-index: 2147483500;
    width: 100%;
    height: 100%;
    pointer-events: none;
}

/* ---------- Buttons ---------- */
.mg-button {
    position: relative;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    gap: var(--ds-space-8);
    height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-20);
    overflow: visible;
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-full);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    white-space: nowrap;
    cursor: pointer;
}

.mg-button svg {
    flex: none;
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-button.mg-round {
    width: var(--ds-size-target-touch);
    padding: 0;
}

.mg-bar .mg-round {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    box-shadow: var(--ds-elevation-floating);
}

/* White on this blue reads in both modes, so it does not change with them. */
.mg-button.mg-primary {
    border-color: transparent;
    background: var(--mg-action);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
}

.mg-button.mg-primary:hover {
    background: var(--mg-action-hover);
}

.mg-select {
    padding-inline: var(--ds-space-16) var(--ds-space-12);
    border-color: transparent;
    background: var(--mg-tint-hover);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

:is(.mg-button, .mg-tab, .mg-name, .mg-card, .mg-dot, .mg-menu-item, .mg-episode, .mg-source, .mg-row-title a, .mg-note a, .mg-switch):focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-12);
    overflow: visible;
}

/* The button has become the menu. */
[data-mg-swollen] {
    visibility: hidden !important;
}

/* ---------- Menus ---------- */
.mg-menu {
    position: fixed;
    z-index: 1100;
    min-width: calc(var(--ds-space-96) * 2.25);
    max-height: calc(100vh - 2 * var(--ds-space-12));
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-32);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    overflow: visible;
}

/* With live glass the drop is the menu; there is nothing to see until it swells. */
[data-mg-live] .mg-menu {
    border-color: transparent;
    background: none;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    box-shadow: none;
}

.mg-menu[data-closing] {
    pointer-events: none;
}

.mg-menu-clip {
    max-height: inherit;
    border-radius: inherit;
}

.mg-menu-face {
    position: relative;
    max-height: inherit;
    padding: var(--ds-space-12);
    border-radius: inherit;
    overflow: auto;
    scrollbar-width: none;
}

.mg-menu-heading {
    padding: var(--ds-space-6) var(--ds-space-12);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
}

.mg-menu-item {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    width: 100%;
    min-height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-12) var(--ds-space-20);
    border: 0;
    border-radius: var(--ds-radius-20);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-md);
    text-align: start;
    white-space: nowrap;
    cursor: pointer;
}

.mg-menu:not([data-lg-entered]) .mg-menu-item:is(:hover, :focus-visible) {
    background: var(--mg-tint-hover);
}

/* The sliding pill marks the row; a ring as well would say it twice. */
.mg-menu[data-lg-entered] .mg-menu-item:focus-visible {
    outline: none;
}

.mg-menu-mark {
    display: grid;
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-menu-mark svg {
    width: 100%;
    height: 100%;
}

/* ---------- Quick Look ---------- */
.mg-peek-veil {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
}

.mg-peek-veil::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--ds-color-overlay-scrim);
}

.mg-peek {
    position: relative;
    width: min(32rem, calc(100vw - 2 * var(--ds-space-32)));
    padding: var(--ds-space-12);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-32);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
}

.mg-peek-art {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border-radius: var(--ds-radius-20);
}

.mg-peek-body {
    padding: var(--ds-space-16) var(--ds-space-12) var(--ds-space-12);
    overflow: visible;
}

.mg-peek-title {
    font: var(--ds-text-title-lg);
}

.mg-peek-facts {
    margin-top: var(--ds-space-2);
    font: var(--ds-text-title-sm);
}

.mg-peek-text {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-top: var(--ds-space-8);
    font: var(--ds-text-body-md);
}

.mg-peek .mg-actions {
    margin-top: var(--ds-space-16);
}

/* ---------- Motion ---------- */
@keyframes mg-fade {
    from { opacity: 0; }
}

@keyframes mg-from-poster {
    from {
        opacity: 0;
        transform: translate(var(--mg-from-x), var(--mg-from-y)) scale(var(--mg-from-scale));
    }
}

@keyframes mg-to-poster {
    to {
        opacity: 0;
        transform: translate(var(--mg-from-x), var(--mg-from-y)) scale(var(--mg-from-scale));
    }
}

@media (prefers-reduced-motion: no-preference) {
    .mg-peek-veil[data-open]::before {
        animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
    }

    .mg-peek-veil[data-open] .mg-peek {
        animation: mg-from-poster var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
    }

    .mg-peek-veil[data-closing]::before {
        animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover) reverse forwards;
    }

    .mg-peek-veil[data-closing] .mg-peek {
        animation: mg-to-poster var(--ds-motion-duration-long) var(--ds-motion-easing-exit) forwards;
    }
}

/* Without live glass a menu fades instead of growing out of its button. */
html:not([data-mg-live]) .mg-menu {
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

html:not([data-mg-live]) .mg-menu[data-closing] {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}
`;

  // src/plugins/glass-layout/effects.ts
  var PIECES = 160;
  var FLAKES = 130;
  var CONFETTI = ["--ds-color-action-light-9", "--ds-color-decor-switch-on", "--ds-color-warning-light-9", "--ds-color-decor-wash-cool", "--ds-color-decor-wash-teal", "--ds-color-white"];
  var colour = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  function layer(draw) {
    const canvas = el("canvas", "mg-effect");
    canvas.setAttribute("aria-hidden", "true");
    const context = canvas.getContext("2d");
    const scale = Math.min(devicePixelRatio || 1, 2);
    const fit2 = () => {
      canvas.width = innerWidth * scale;
      canvas.height = innerHeight * scale;
    };
    fit2();
    window.addEventListener("resize", fit2);
    document.body.append(canvas);
    let last = 0;
    let frame = 0;
    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit2);
      canvas.remove();
    };
    const step = (now) => {
      const dt = last ? Math.min((now - last) / 1e3, 0.05) : 0;
      last = now;
      if (!context) return stop();
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, innerWidth, innerHeight);
      if (draw(context, dt, innerWidth, innerHeight)) frame = requestAnimationFrame(step);
      else stop();
    };
    frame = requestAnimationFrame(step);
    return { canvas, stop };
  }
  function confetti() {
    const colours = CONFETTI.map(colour);
    const pieces = Array.from({ length: PIECES }, (_, i) => {
      const left = i % 2 === 0;
      const angle = (left ? -62 : -118) + (Math.random() - 0.5) * 44;
      const speed = innerHeight * (1.1 + Math.random() * 0.95);
      return {
        x: left ? -10 : innerWidth + 10,
        y: innerHeight * 0.92,
        vx: Math.cos(angle * Math.PI / 180) * speed * 0.75,
        vy: Math.sin(angle * Math.PI / 180) * speed,
        size: 6 + Math.random() * 6,
        long: 0.45 + Math.random() * 0.9,
        spin: Math.random() * 6,
        turn: (Math.random() - 0.5) * 11,
        colour: colours[i % colours.length]
      };
    });
    layer((c, dt, width, height) => {
      let left = 0;
      for (const p of pieces) {
        const drag = Math.exp(-1.5 * dt);
        p.vx *= drag;
        p.vy = p.vy * drag + height * 0.85 * dt;
        p.x += p.vx * dt + Math.sin(p.spin) * 14 * dt;
        p.y += p.vy * dt;
        p.spin += p.turn * dt;
        if (p.y > height + 20 && p.vy > 0) continue;
        left += 1;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.spin * 0.6);
        c.scale(1, Math.cos(p.spin));
        c.fillStyle = p.colour;
        c.fillRect(-p.size / 2, -p.size * p.long / 2, p.size, p.size * p.long);
        c.restore();
      }
      return left > 0;
    });
  }
  var snowing = null;
  var isSnowing = () => Boolean(snowing && !snowing.ending);
  function snow() {
    if (snowing) {
      snowing.ending = !snowing.ending;
      return;
    }
    const flakes = Array.from({ length: FLAKES }, () => ({ x: Math.random(), y: -Math.random() * 1.1, depth: 0.35 + Math.random() * 0.65, sway: Math.random() * 6.3 }));
    const white = colour("--ds-color-white");
    const shade = colour("--ds-color-action-light-7");
    const mine = layer((c, dt, width, height) => {
      const light = document.documentElement.dataset.theme === "light";
      c.fillStyle = light ? shade : white;
      let air = 0;
      for (const f of flakes) {
        f.y += (0.05 + 0.1 * f.depth) * dt;
        f.sway += dt * (0.5 + f.depth * 0.6);
        if (f.y > 1.03) {
          if (snowing?.ending) continue;
          f.y = -0.03;
          f.x = Math.random();
        }
        if (snowing?.ending && f.y < 0) f.y = 2;
        air += 1;
        c.globalAlpha = 0.35 + f.depth * 0.55;
        c.beginPath();
        c.arc((f.x + Math.sin(f.sway) * 0.012) * width, f.y * height, 1.2 + f.depth * 2.6, 0, 6.3);
        c.fill();
      }
      if (air) return true;
      snowing = null;
      return false;
    });
    snowing = Object.assign(mine, { ending: false });
  }
  function clearSnow() {
    snowing?.stop();
    snowing = null;
  }

  // src/core/people.ts
  var IMDB = /^tt\d+$/;
  var CAST = 24;
  var WORK = 40;
  async function json(url, accept2 = "application/json") {
    const answer = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", headers: { Accept: accept2 } });
    if (!answer.ok) throw new Error(`${new URL(url).host} answered ${answer.status}`);
    return answer.json();
  }
  async function wikidata(query) {
    const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`;
    return (await json(url, "application/sparql-results+json")).results.bindings;
  }
  function kept(ask4) {
    const answers = /* @__PURE__ */ new Map();
    return (key2) => {
      let answer = answers.get(key2);
      if (!answer) {
        answer = ask4(key2);
        answers.set(key2, answer);
        answer.catch(() => answers.delete(key2));
      }
      return answer;
    };
  }
  var LABELS = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }';
  var photoOf = (file, width) => file && `${file.replace("http://", "https://")}?width=${width}`;
  var itemOf = (uri) => uri?.match(/Q\d+$/)?.[0];
  var plain = (name) => name.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  var mazeShow = kept((id) => json(`https://api.tvmaze.com/lookup/shows?imdb=${id}`));
  async function mazeCast(id) {
    const show = await mazeShow(id);
    const cast2 = await json(`https://api.tvmaze.com/shows/${show.id}/cast`);
    return cast2.map(({ person, character }) => ({ name: person.name, role: character.name, photo: person.image?.medium }));
  }
  var wikidataCast = kept(async (id) => {
    const rows2 = await wikidata(
      `SELECT ?p ?pLabel ?photo ?role ?fame WHERE { ?f wdt:P345 "${id}"; p:P161 ?s. ?s ps:P161 ?p. ?p wikibase:sitelinks ?fame. OPTIONAL { ?s pq:P4633 ?said } OPTIONAL { ?s pq:P453/rdfs:label ?part FILTER(LANG(?part) = "en") } BIND(COALESCE(?said, ?part) AS ?role) OPTIONAL { ?p wdt:P18 ?photo } ${LABELS} } ORDER BY DESC(?fame) LIMIT 80`
    );
    const people = /* @__PURE__ */ new Map();
    for (const row of rows2) {
      const item = itemOf(row.p?.value);
      const name = row.pLabel?.value;
      if (item && name && !/^Q\d+$/.test(name) && !people.has(item)) people.set(item, { name, item, role: row.role?.value, photo: photoOf(row.photo?.value, 240) });
    }
    return [...people.values()];
  });
  async function castOf(t) {
    const billed = linksOf(t, "Cast").map((name) => ({ name }));
    if (!IMDB.test(t.id)) return billed;
    const [show, wiki] = await Promise.all([t.type === "series" ? mazeCast(t.id).catch(() => []) : [], wikidataCast(t.id).catch(() => [])]);
    const all = /* @__PURE__ */ new Map();
    for (const one of [...billed, ...show, ...wiki]) {
      const known = all.get(plain(one.name));
      if (!known) all.set(plain(one.name), { ...one });
      else for (const key2 of ["role", "photo", "item"]) known[key2] ??= one[key2];
    }
    return [...all.values()].slice(0, CAST);
  }
  async function findItem(name) {
    const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&type=item&limit=6&search=${encodeURIComponent(name)}`;
    const found2 = (await json(url)).search;
    return (found2.find((f) => /\b(actor|actress|comedian|film|television|voice|director|singer|presenter)\b/i.test(f.description ?? "")) ?? void 0)?.id;
  }
  var dayOf = (iso) => iso ? new Date(iso).toLocaleDateString(void 0, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : void 0;
  var lifeOfItem = kept(async (item) => {
    const [facts, work] = await Promise.all([
      wikidata(
        `SELECT ?photo ?born ?died ?fromLabel ?page WHERE { VALUES ?p { wd:${item} } OPTIONAL { ?p wdt:P18 ?photo } OPTIONAL { ?p wdt:P569 ?born } OPTIONAL { ?p wdt:P570 ?died } OPTIONAL { ?p wdt:P19 ?from } OPTIONAL { ?page schema:about ?p; schema:isPartOf <https://en.wikipedia.org/> } ${LABELS} } LIMIT 1`
      ),
      wikidata(
        `SELECT ?imdb ?fLabel (MIN(?day) AS ?first) (SAMPLE(?seasons) AS ?show) ?fame WHERE { ?f wdt:P161 wd:${item}; wdt:P345 ?imdb; wikibase:sitelinks ?fame. OPTIONAL { ?f wdt:P577 ?day } OPTIONAL { ?f wdt:P580 ?day } OPTIONAL { ?f wdt:P2437|wdt:P1113 ?seasons } ${LABELS} } GROUP BY ?imdb ?fLabel ?fame ORDER BY DESC(?fame) LIMIT ${WORK}`
      )
    ]);
    const about = facts[0] ?? {};
    const title = about.page?.value.split("/wiki/")[1];
    const page3 = title ? await json(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`).catch(() => null) : null;
    return {
      photo: photoOf(about.photo?.value, 480) ?? page3?.thumbnail?.source,
      known: page3?.description,
      story: page3?.extract,
      page: about.page?.value,
      born: dayOf(about.born?.value),
      died: dayOf(about.died?.value),
      from: about.fromLabel?.value,
      work: work.flatMap((row) => {
        const id = row.imdb?.value ?? "";
        const name = row.fLabel?.value ?? "";
        if (!IMDB.test(id) || !name || /^Q\d+$/.test(name)) return [];
        return [{ id, name, type: row.show ? "series" : "movie", releaseInfo: row.first?.value.slice(0, 4), poster: `https://images.metahub.space/poster/medium/${id}/img` }];
      })
    };
  });
  async function lifeOf(person) {
    const item = person.item ?? await findItem(person.name);
    return item ? lifeOfItem(item) : null;
  }
  var critics = kept(async (id) => {
    const rows2 = await wikidata(
      `SELECT ?by ?how ?score ?day ?rt ?mc WHERE { ?f wdt:P345 "${id}". OPTIONAL { ?f wdt:P1258 ?rt } OPTIONAL { ?f wdt:P1712 ?mc } ?f p:P444 ?s. ?s ps:P444 ?score; pq:P447 ?by. OPTIONAL { ?s pq:P459 ?how } OPTIONAL { ?s pq:P585 ?day } } ORDER BY DESC(?day)`
    );
    const score = (by, shape, not) => rows2.find((r) => itemOf(r.by?.value) === by && shape.test(r.score?.value ?? "") && (!not || itemOf(r.how?.value) !== not))?.score?.value;
    const tomatoes = score("Q105584", /^\d+%$/, "Q108403540");
    const meta = score("Q150248", /^\d+\/100$/);
    const at = rows2[0] ?? {};
    return [
      ...tomatoes ? [{ source: "Rotten Tomatoes", score: tomatoes, url: `https://www.rottentomatoes.com/${at.rt?.value ?? ""}` }] : [],
      ...meta ? [{ source: "Metacritic", score: meta.replace("/100", ""), url: `https://www.metacritic.com/${at.mc?.value ?? ""}` }] : []
    ];
  });
  function ownRating(t) {
    const score = linksOf(t, "imdb")[0];
    return score && IMDB.test(t.id) ? [{ source: "IMDb", score, url: `https://www.imdb.com/title/${t.id}/` }] : [];
  }
  async function ratingsOf(t) {
    if (!IMDB.test(t.id)) return ownRating(t);
    const [found2, show] = await Promise.all([critics(t.id).catch(() => []), t.type === "series" ? mazeShow(t.id).catch(() => null) : null]);
    const maze = show?.rating?.average;
    return [...ownRating(t), ...found2, ...show && maze ? [{ source: "TVmaze", score: String(maze), url: show.url }] : []];
  }

  // src/plugins/glass-layout/people.ts
  var MARKS = {
    IMDb: "|M12 3.200l2.700 5.500 6 .900-4.350 4.250 1.030 6L12 17l-5.380 2.850 1.030-6L3.300 9.600l6-.900z",
    "Rotten Tomatoes": "M12 7.500c.200-1.800 1-3 2.500-3.800|M12.700 8.100c1.500-.700 3-.600 4.600-1.500-1.400-1.300-3.600-1.300-5.200-.200-1.700-1.200-3.900-1-5.300.400 1.300.900 2.500.700 3.700 1.200C6.700 7.600 4 10 4 13.700 4 17.700 7.300 20.500 12 20.500s8-2.800 8-6.800c0-3.300-2.500-5.900-7.300-5.600z",
    Metacritic: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 15.500V9.200l4 4 4-4v6.300",
    TVmaze: "M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500"
  };
  var outside = (link, url) => {
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
  };
  function badge({ source, score, url }) {
    const node = el("a", "mg-rating");
    outside(node, url);
    node.dataset.source = source;
    node.setAttribute("aria-label", `${score} on ${source}. Opens ${source}`);
    node.append(icon(MARKS[source]), el("strong", "", score), el("span", "", source));
    return node;
  }
  function ratings(t) {
    const node = el("div", "mg-ratings");
    const show = (list) => node.replaceChildren(...list.map(badge));
    show(ownRating(t));
    if (preference("people")) void ratingsOf(t).then(show, () => {
    });
    return node;
  }
  function face(p) {
    const node = el("span", "mg-person-face", p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(""));
    if (p.photo) {
      const shot = picture(p.photo, "");
      shot.loading = "lazy";
      node.append(shot);
    }
    return node;
  }
  function cast(t, open4) {
    const node = el("section", "mg-cast");
    node.hidden = true;
    void castOf(t).then((people) => {
      if (people.length === 0) return;
      const list = el("div", "mg-cast-list");
      list.append(
        ...people.map((p) => {
          const one = el("button", "mg-person");
          one.type = "button";
          one.append(face(p), el("strong", "", p.name), el("span", "", p.role ?? ""));
          one.addEventListener("click", () => open4(p));
          return one;
        })
      );
      node.replaceChildren(el("h2", "", "Cast"), list);
      node.hidden = false;
    }, () => {
    });
    return node;
  }
  var poster = (t) => {
    const node = el("a", "mg-poster");
    node.href = detailsOf(t);
    const art2 = el("span", "mg-poster-art", t.name);
    const shot = picture(t.poster, "");
    shot.loading = "lazy";
    art2.append(shot);
    node.append(art2, el("strong", "", t.name), el("span", "", t.releaseInfo ?? ""));
    bindTitle(node, t);
    return node;
  };
  function openPerson(sheet, p) {
    const returnFocus = document.activeElement;
    const node = el("div", "mg-person-page");
    node.setAttribute("role", "region");
    node.setAttribute("aria-label", p.name);
    const back = button("Back to the title", icon(GLYPHS.back), "round", () => close3());
    back.classList.add("mg-person-back");
    const head = el("div", "mg-person-head");
    const text = el("div", "mg-person-text");
    const known = el("p", "mg-person-known", p.role ? `Plays ${p.role}` : "");
    const story = el("p", "mg-person-story");
    text.append(el("h1", "", p.name), known, story);
    head.append(face(p), text);
    const work = el("section", "mg-person-work");
    work.append(el("p", "mg-note", "Looking up their life and work\u2026"));
    const scroll = el("div", "mg-sheet-scroll");
    scroll.append(head, work);
    node.append(scroll, back);
    sheet.append(node);
    back.focus({ preventScroll: true });
    void lifeOf(p).then(
      (life) => {
        if (!life) return work.replaceChildren(el("p", "mg-note", "Wikidata and Wikipedia have nothing on this person."));
        if (life.photo) head.querySelector(".mg-person-face")?.replaceWith(face({ ...p, photo: life.photo }));
        if (life.known) known.textContent = [life.known, p.role && `plays ${p.role}`].filter(Boolean).join(" \xB7 ");
        story.textContent = life.story ?? "";
        const facts = el("p", "mg-person-facts", [life.born && `Born ${life.born}${life.from ? ` in ${life.from}` : ""}`, life.died && `Died ${life.died}`].filter(Boolean).join(" \xB7 "));
        text.append(facts);
        if (life.page) {
          const link = button("Read on Wikipedia", icon(GLYPHS.out), "plain", () => window.open(life.page, "_blank", "noreferrer"));
          text.append(link);
        }
        const grid = el("div", "mg-posters");
        grid.append(...life.work.map(poster));
        work.replaceChildren(...life.work.length ? [el("h2", "", "Known for"), grid] : []);
      },
      () => work.replaceChildren(el("p", "mg-note", "Their page could not be loaded. Check the connection and open it again."))
    );
    const close3 = () => {
      if ("closing" in node.dataset) return;
      node.dataset.closing = "";
      setTimeout(() => node.remove(), 220);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    return close3;
  }

  // src/plugins/glass-layout/trailer.ts
  var SKIP_S = 6;
  var GIVE_UP_MS = 12e3;
  var HEDGE_MS = 1200;
  var SOURCE = "https://trailerio.plaio.cc/meta";
  var rank = (t) => (/\/mezzanine\//.test(t.trailers ?? "") ? 1 : 0) + (/\b(SD|240p|360p|480p)\b/.test(t.provider ?? "") ? 2 : 0) + (/4K/.test(t.provider ?? "") ? 1 : 0);
  var found = /* @__PURE__ */ new Map();
  function findTrailers(type, id) {
    if (!preference("trailers") || !/^tt\d+$/.test(id)) return Promise.resolve([]);
    let urls = found.get(id);
    if (!urls) {
      urls = ask(type, id);
      found.set(id, urls);
      urls.catch(() => found.delete(id));
    }
    return urls;
  }
  async function ask(type, id) {
    const answer = await fetch(`${SOURCE}/${type === "movie" ? "movie" : "series"}/${id}.json`, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) return [];
    const links = (await answer.json()).meta?.links ?? [];
    return links.filter((t) => t.trailers?.startsWith("https://")).sort((a, b) => rank(a) - rank(b)).map((t) => t.trailers);
  }
  function mountTrailer(box, type, id) {
    let gone = false;
    let shown = null;
    let timer = 0;
    let rest = [];
    const tries = /* @__PURE__ */ new Set();
    const seen2 = new IntersectionObserver(([entry]) => {
      const film4 = shown && box.querySelector(".mg-trailer video");
      if (!film4) return;
      if (entry.isIntersecting) void film4.play().catch(() => {
      });
      else film4.pause();
    }, { threshold: 0.25 });
    seen2.observe(box);
    const next = () => {
      clearTimeout(timer);
      const url = rest.shift();
      if (gone || shown || !url) return;
      start(url);
      timer = window.setTimeout(next, HEDGE_MS);
    };
    const start = (url) => {
      const holder = el("div", "mg-trailer");
      const film4 = el("video", "");
      film4.muted = true;
      film4.autoplay = true;
      film4.playsInline = true;
      film4.disablePictureInPicture = true;
      film4.setAttribute("aria-label", "Trailer");
      const sound = button("Sound on", icon(GLYPHS.mute), "round", () => {
        film4.muted = !film4.muted;
        film4.volume = 0.7;
        sound.replaceChildren(icon(film4.muted ? GLYPHS.mute : GLYPHS.sound));
        sound.dataset.mgTip = film4.muted ? "Sound on" : "Sound off";
        sound.setAttribute("aria-label", sound.dataset.mgTip);
      });
      sound.classList.add("mg-trailer-sound");
      holder.append(film4);
      const one = {
        drop(slowly) {
          clearTimeout(limit);
          tries.delete(one);
          const end = () => {
            film4.pause();
            film4.removeAttribute("src");
            film4.load();
            holder.remove();
          };
          if (shown === one) {
            delete box.dataset.mgTrailer;
            sound.remove();
          }
          if (slowly) setTimeout(end, 700);
          else end();
        }
      };
      const over = () => {
        const was = shown === one;
        one.drop(was);
        if (!was && tries.size === 0) next();
      };
      const limit = window.setTimeout(over, GIVE_UP_MS);
      film4.addEventListener("error", over);
      film4.addEventListener("ended", over);
      film4.addEventListener("loadedmetadata", () => {
        if (film4.duration > 40 && film4.currentTime < SKIP_S) film4.currentTime = SKIP_S;
      });
      film4.addEventListener("timeupdate", () => {
        if (shown || film4.seeking || film4.paused || film4.currentTime === 0) return;
        shown = one;
        clearTimeout(limit);
        clearTimeout(timer);
        for (const other of [...tries]) if (other !== one) other.drop(false);
        box.dataset.mgTrailer = "";
        box.append(sound);
      });
      tries.add(one);
      const picture2 = box.querySelector(".mg-sheet-picture");
      if (picture2) picture2.after(holder);
      else box.prepend(holder);
      film4.src = `${url}#t=${SKIP_S}`;
    };
    void findTrailers(type, id).then((urls) => {
      rest = [...urls];
      next();
    }, () => {
    });
    return () => {
      gone = true;
      clearTimeout(timer);
      seen2.disconnect();
      for (const one of [...tries]) one.drop(false);
    };
  }

  // src/plugins/glass-layout/hover-card.ts
  var REST_MS = 480;
  var LEAVE_MS = 180;
  var EDGE3 = 16;
  var SLIP_MS = 90;
  function mountHoverCards() {
    const mouse = matchMedia("(hover: hover) and (pointer: fine)");
    let timer = 0;
    let slip = 0;
    let from = null;
    let node = null;
    const shut3 = (instant = false) => {
      clearTimeout(timer);
      clearTimeout(slip);
      from = null;
      const old = node;
      node = null;
      if (!old) return;
      if (instant) return old.remove();
      old.dataset.closing = "";
      setTimeout(() => old.remove(), LEAVE_MS);
    };
    const open4 = async (card2, t) => {
      void findTrailers(t.type, t.id);
      const full = await fullTitle(t);
      if (from !== card2 || !card2.isConnected || !card2.matches(":hover") || document.querySelector(".mg-menu, .mg-peek, .mg-categories, .mg-palette")) return;
      const box = el("div", "mg-hover");
      const art2 = el("a", "mg-hover-art");
      art2.href = detailsOf(full);
      art2.setAttribute("aria-label", `${full.name}, details`);
      art2.append(artwork(full, "mg-hover-picture", "card"), logo(full, "span", "mg-hover-logo"));
      const body = el("div", "mg-hover-body");
      const actions = el("div", "mg-actions");
      const go4 = (hash) => () => {
        shut3(true);
        location.hash = hash;
      };
      actions.append(button(full.progress ? "Resume" : "Play", icon(GLYPHS.play, true), "primary", go4(playOf(full))), listButton(full), button("Details", icon(GLYPHS.info), "round", go4(detailsOf(full))));
      const facts = factsOf({ ...full, links: full.links?.filter((l) => l.category !== "imdb") });
      body.append(el("p", "mg-hover-facts", [facts, full.left].filter(Boolean).join(" \xB7 ")), ratings(full), el("p", "mg-hover-story", full.description ?? ""), actions);
      box.append(art2, body);
      bindTitle(box, full);
      document.body.append(box);
      const a = card2.getBoundingClientRect();
      const [w, h] = [box.offsetWidth, box.offsetHeight];
      const x = Math.max(EDGE3, Math.min(a.x + a.width / 2 - w / 2, innerWidth - w - EDGE3));
      const y = Math.max(EDGE3, Math.min(a.y + a.height / 2 - h / 2, innerHeight - h - EDGE3));
      box.style.left = `${x}px`;
      box.style.top = `${y}px`;
      box.style.transformOrigin = `${a.x + a.width / 2 - x}px ${a.y + a.height / 2 - y}px`;
      box.style.setProperty("--mg-from-scale", String(Math.max(0.8, Math.min(a.width / w, 1))));
      node = box;
    };
    const over = (event) => {
      if (event.pointerType !== "mouse" || !mouse.matches || event.buttons || isTv() || !(event.target instanceof Element)) return;
      if (node?.contains(event.target)) return clearTimeout(slip);
      const card2 = event.target.closest(TITLE);
      if (card2 && card2 === from) return clearTimeout(slip);
      if (node) {
        clearTimeout(slip);
        slip = window.setTimeout(shut3, SLIP_MS);
        return;
      }
      clearTimeout(timer);
      from = null;
      if (!card2 || card2.closest("[data-editing], .mg-palette")) return;
      const t = titleOf(card2);
      if (!t) return;
      from = card2;
      timer = window.setTimeout(() => void open4(card2, t), REST_MS);
    };
    const away = () => shut3(true);
    const scrolled = (event) => {
      if (node?.contains(event.target)) return;
      if (node) shut3();
      else clearTimeout(timer);
    };
    const key2 = (event) => event.key === "Escape" && node && shut3();
    const left = (event) => !event.relatedTarget && shut3();
    document.addEventListener("pointerover", over, { passive: true });
    document.addEventListener("pointerout", left, { passive: true });
    document.addEventListener("scroll", scrolled, { capture: true, passive: true });
    document.addEventListener("wheel", scrolled, { passive: true });
    window.addEventListener("keydown", key2);
    window.addEventListener("hashchange", away);
    window.addEventListener("blur", away);
    return () => {
      away();
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", left);
      document.removeEventListener("scroll", scrolled, { capture: true });
      document.removeEventListener("wheel", scrolled);
      window.removeEventListener("keydown", key2);
      window.removeEventListener("hashchange", away);
      window.removeEventListener("blur", away);
    };
  }

  // src/plugins/glass-layout/introduction.css
  var introduction_default = `/* The introduction. Every value comes from the Refract design system. */

.mg-intro {
    position: fixed;
    inset: 0;
    z-index: 2147483200;
    display: grid;
    place-items: center;
    box-sizing: border-box;
    padding-bottom: var(--ds-space-80); /* What is at the foot. */
    overflow: hidden;
    outline: none;
    color: var(--ds-color-white);
    text-align: center;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-intro[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-drawer) var(--ds-motion-easing-hover) forwards;
}

/* The page stays in sight at the edges and is lost in mist behind the words. */
.mg-intro-mist {
    position: absolute;
    inset: 0;
    background: radial-gradient(
        closest-side,
        color-mix(in srgb, var(--ds-color-neutral-dark-1) 94%, transparent) 45%,
        color-mix(in srgb, var(--ds-color-neutral-dark-1) 76%, transparent)
    );
    -webkit-backdrop-filter: blur(var(--ds-space-12));
    backdrop-filter: blur(var(--ds-space-12));
}

.mg-intro-stage {
    position: relative;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-32);
    width: min(100% - 2 * var(--ds-space-32), calc(var(--ds-space-96) * 7));
    overflow: visible;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        filter var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro-stage[data-leaving] {
    opacity: 0;
    filter: blur(var(--ds-space-8));
}

.mg-intro-line em {
    font-style: italic;
}

.mg-intro-line {
    overflow: visible;
    font: var(--ds-text-display-md);
    font-family: var(--mg-font-story);
    font-weight: 400;
    letter-spacing: -0.01em;
}

.mg-intro-line > * {
    display: inline-block;
    font: inherit;
    overflow: visible;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(var(--mg-turn) * var(--ds-motion-duration-micro));
}

@keyframes mg-word {
    from {
        opacity: 0;
        filter: blur(var(--ds-space-8));
        transform: translateY(var(--ds-space-8));
    }
}

/* ---------- Keys ---------- */
.mg-intro-keys {
    display: flex;
    gap: var(--ds-space-20);
    overflow: visible;
}

.mg-intro-key {
    display: grid;
    gap: var(--ds-space-12);
    overflow: visible;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-key small {
    font: var(--ds-text-label-md);
}

.mg-intro-cap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: start;
    justify-content: space-between;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) * 1.5);
    height: var(--ds-space-96);
    padding: var(--ds-space-16);
    overflow: hidden;
    border: var(--ds-border-width-default) solid color-mix(in srgb, var(--ds-color-white) 12%, transparent);
    border-radius: var(--ds-radius-16);
    background: var(--ds-color-neutral-dark-3);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-white);
    transition: scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-keys > :last-child .mg-intro-cap {
    align-items: end;
}

.mg-intro-cap b {
    position: relative;
    font: var(--ds-text-title-lg);
}

.mg-intro-cap span {
    position: relative;
    font: var(--ds-text-title-sm);
}

/* The keys take turns asking to be pressed. */
.mg-intro-cap::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-action);
    opacity: 0;
    animation: mg-ask 2.4s var(--ds-motion-easing-hover) infinite;
}

.mg-intro-key:last-child .mg-intro-cap::before {
    animation-delay: 1.2s;
}

@keyframes mg-ask {
    0%, 50%, 100% { opacity: 0; }
    20% { opacity: 0.6; }
}

.mg-intro-key[data-down] .mg-intro-cap,
[data-done] .mg-intro-cap {
    scale: var(--ds-motion-scale-press);
}

.mg-intro-key[data-down] .mg-intro-cap::before,
[data-done] .mg-intro-cap::before {
    opacity: 1;
    animation: none;
}

.mg-intro-hint {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    font: var(--ds-text-body-md);
}

/* Only for who needs it: it comes when no key was pressed for a while. */
.mg-late-hint {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-late-hint[data-on] {
    opacity: 1;
}

[data-done] > .mg-late-hint {
    visibility: hidden;
}

.mg-intro-foot {
    position: absolute;
    bottom: var(--ds-space-32);
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: var(--ds-space-24);
    align-items: center;
    overflow: visible;
}

.mg-intro-foot > .mg-button {
    justify-self: end;
    border-color: transparent;
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-foot > .mg-button:last-child {
    justify-self: start;
    color: var(--ds-color-white);
}

/* During the welcome there is only Skip. */
.mg-intro-foot:not([data-on]) {
    display: block;
}

.mg-intro-foot:not([data-on]) > :not(:first-child) {
    display: none;
}

.mg-intro-dots {
    display: flex;
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-intro-dots > span {
    width: var(--ds-space-6);
    height: var(--ds-space-6);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.32;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-dots > span[data-now] {
    opacity: 1;
    scale: 1.35;
}

.mg-intro:has(.mg-intro-demo) .mg-intro-foot {
    display: none;
}

/* ---------- The steps ---------- */
.mg-intro-step {
    box-sizing: border-box;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: var(--ds-motion-duration-toast);
}

.mg-intro-step ~ .mg-intro-hint {
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(2 * var(--ds-motion-duration-toast));
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro :focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-white);
    outline-offset: var(--ds-focus-ring-offset);
}

/* Home's rows. The first one shows how it goes until one is taken. */
.mg-intro-rows {
    display: grid;
    gap: var(--ds-space-8);
    width: min(100%, calc(var(--ds-space-96) * 6));
    overflow: visible;
}

.mg-intro-row {
    position: relative;
    display: grid;
    grid-template-columns: auto 1fr;
    gap: var(--ds-space-8) var(--ds-space-12);
    align-items: center;
    padding: var(--ds-space-12) var(--ds-space-16);
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--ds-color-neutral-dark-3);
    font: var(--ds-text-label-lg);
    text-align: left;
    cursor: grab;
    touch-action: none;
    transform: translateY(var(--mg-shift, 0));
    transition:
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing),
        scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

[data-still] > .mg-intro-row {
    transition: none;
}

.mg-intro-row[data-held] {
    z-index: 1;
    background: var(--ds-color-neutral-dark-5);
    box-shadow: var(--ds-elevation-overlay);
    cursor: grabbing;
    scale: 1.03;
    transition: scale var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-intro-rows:not([data-touched]) > :first-child {
    z-index: 1;
    animation: mg-nudge 2.8s var(--ds-motion-easing-standard) 1.4s infinite;
}

@keyframes mg-nudge {
    0%, 60%, 100% { translate: 0; }
    25%, 35% { translate: 0 var(--ds-space-24); scale: 1.03; }
}

.mg-intro-grip {
    display: grid;
    place-items: center;
    width: var(--ds-space-24);
    height: var(--ds-space-24);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-6);
    background: none;
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    cursor: inherit;
}

.mg-intro-grip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-intro-row-cards {
    display: grid;
    grid-column: 2;
    grid-template-columns: repeat(6, 1fr);
    gap: var(--ds-space-8);
}

.mg-intro-row-cards > .mg-mode-art {
    aspect-ratio: 16 / 9;
}

/* A card, held until it opens. */
.mg-intro-hold {
    display: grid;
    place-items: center;
    width: min(100%, calc(var(--ds-space-96) * 4.5), 62vh);
    overflow: visible;
}

.mg-intro-hold > * {
    grid-area: 1 / 1;
}

.mg-intro-card {
    position: relative;
    width: 74%;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: var(--ds-radius-16);
    background: none;
    color: inherit;
    cursor: pointer;
    touch-action: none;
    transition:
        scale var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-intro-card > .mg-mode-art {
    aspect-ratio: 16 / 9;
    border-radius: inherit;
    pointer-events: none;
}

/* It asks to be held the way the keys ask to be pressed. */
.mg-intro-card::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--ds-space-8));
    border: var(--ds-focus-ring-width) solid var(--mg-action);
    border-radius: var(--ds-radius-24);
    opacity: 0;
    animation: mg-ask 2.4s var(--ds-motion-easing-hover) infinite;
}

.mg-intro-card[data-held] {
    scale: 0.94;
}

.mg-intro-card[data-held]::before {
    opacity: 1;
    animation: none;
}

.mg-intro-logo {
    position: absolute;
    bottom: 9%;
    left: 7%;
    overflow: visible;
    font: var(--ds-text-title-md);
}

.mg-intro-logo img {
    display: block;
    max-width: calc(var(--ds-space-96) * 1.25);
    max-height: var(--ds-space-40);
}

.mg-intro-peek {
    width: 100%;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-3);
    box-shadow: var(--ds-elevation-overlay);
    text-align: left;
    opacity: 0;
    pointer-events: none;
    transform: scale(0.6);
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-intro-hold[data-open] > .mg-intro-peek {
    opacity: 1;
    transform: none;
}

.mg-intro-hold[data-open] > .mg-intro-card {
    opacity: 0;
}

.mg-intro-peek > img {
    display: block;
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
}

.mg-intro-peek-body {
    display: grid;
    gap: var(--ds-space-4);
    padding: var(--ds-space-16) var(--ds-space-20) var(--ds-space-20);
    font: var(--ds-text-label-md);
}

.mg-intro-peek-body > b {
    font: var(--ds-text-title-md);
}

.mg-intro-peek-body > :not(b) {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
    font: inherit;
}

.mg-intro-peek-body > p {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
}

/* The two choices from Settings. It is dark here in light mode too. */
.mg-intro-looks {
    display: grid;
    gap: var(--ds-space-20);
    width: min(100%, 88vh);
    overflow: visible;
}

.mg-intro-looks .mg-mode {
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-looks .mg-mode[aria-checked="true"] {
    color: var(--ds-color-white);
}

.mg-intro-looks .mg-mode:focus-visible {
    outline: none;
}

.mg-intro-looks .mg-mode:focus-visible .mg-mode-screen {
    outline-color: var(--ds-color-white);
}

/* A film, at its intro. */
.mg-intro-film,
.mg-intro-set {
    position: relative;
    box-sizing: border-box;
    width: min(100%, calc(var(--ds-space-96) * 6), 84vh);
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
}

.mg-intro-film > .mg-mode-art {
    position: absolute;
    inset: 0;
    border-radius: 0;
    transition: transform calc(var(--ds-motion-duration-reveal) * 3) var(--ds-motion-easing-enter);
}

.mg-intro-film[data-open] > .mg-mode-art {
    transform: scale(1.12);
}

.mg-intro-widgets {
    position: absolute;
    inset: 0;
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    justify-content: center;
}

.mg-intro-widget {
    display: grid;
    align-content: center;
    box-sizing: border-box;
    width: 21%;
    height: 34%;
    padding: var(--ds-space-12);
    border-radius: var(--ds-radius-20);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 78%, transparent);
    font: var(--ds-text-label-md);
    text-align: left;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: calc(3 * var(--ds-motion-duration-toast));
}

.mg-intro-widget:last-child {
    animation-delay: calc(3.5 * var(--ds-motion-duration-toast));
}

.mg-intro-widget > span {
    overflow: hidden;
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-intro-widget > .mg-mode-big {
    font: var(--ds-text-title-lg);
}

.mg-intro-controls {
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    width: 34%;
    animation-delay: calc(2 * var(--ds-motion-duration-toast));
}

.mg-intro-controls svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-intro-film > .mg-mode-track {
    position: absolute;
    inset: auto 5% 7%;
}

.mg-intro-film > .mg-button {
    position: absolute;
    right: 5%;
    bottom: 13%;
    border-color: transparent;
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-intro-film[data-open] > .mg-button {
    opacity: 0;
    pointer-events: none;
}

/* The television, and the arrow keys. */
.mg-intro-tv {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-32);
    align-items: center;
    justify-content: center;
    width: 100%;
    overflow: visible;
}

.mg-intro-set {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--ds-space-16);
    align-content: center;
    width: min(100%, calc(var(--ds-space-96) * 4.75), 70vh);
    padding: var(--ds-space-20);
}

.mg-intro-set > .mg-mode-art {
    aspect-ratio: 16 / 9;
    overflow: visible;
    border-radius: var(--ds-radius-8);
}

.mg-intro-set > .mg-mode-art > img {
    border-radius: inherit;
}

.mg-intro-set > .mg-mode-art::after {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--ds-space-6));
    border: var(--ds-focus-ring-width) solid var(--ds-color-white);
    border-radius: var(--ds-radius-12);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-short) var(--ds-motion-easing-hover);
}

.mg-intro-set > [data-at]::after {
    opacity: 1;
}

.mg-intro-pad {
    display: grid;
    grid-template-columns: repeat(3, auto);
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-intro-pad > :first-child {
    grid-column: 1 / -1;
    justify-self: center;
}

.mg-intro-pad .mg-intro-cap {
    align-items: center;
    justify-content: center;
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    padding: 0;
    border-radius: var(--ds-radius-12);
    cursor: pointer;
}

/* ---------- The command bar, at work ---------- */
.mg-intro-demo {
    display: grid;
    justify-items: center;
    gap: var(--ds-space-24);
    width: 100%;
    overflow: visible;
    animation: mg-word var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter) both;
    animation-delay: var(--ds-motion-duration-toast);
}

.mg-intro-demo-bar {
    position: relative;
    display: flex;
    gap: var(--ds-space-16);
    align-items: center;
    box-sizing: border-box;
    width: min(100%, calc(var(--ds-space-96) * 5.5));
    height: var(--ds-space-64);
    padding-inline: var(--ds-space-20);
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--ds-color-neutral-dark-2);
    box-shadow: var(--ds-elevation-overlay);
    font: var(--ds-text-body-lg);
}

/* A light goes round its edge. */
.mg-intro-demo-bar::before {
    content: "";
    position: absolute;
    top: 50%;
    left: 50%;
    width: 120%;
    aspect-ratio: 1;
    background: conic-gradient(transparent 70%, var(--mg-accent-text), transparent);
    translate: -50% -50%;
    animation: mg-round 3.6s linear infinite;
}

.mg-intro-demo-bar::after {
    content: "";
    position: absolute;
    inset: var(--ds-border-width-default);
    border-radius: inherit;
    background: var(--ds-color-neutral-dark-2);
}

.mg-intro-demo-bar > * {
    position: relative;
    z-index: 1;
}

@keyframes mg-round {
    to { rotate: 1turn; }
}

.mg-intro-demo-icon svg {
    display: block;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--mg-accent-text);
}

.mg-intro-demo-text {
    font: inherit;
}

.mg-intro-demo-text::after {
    content: "";
    display: inline-block;
    width: var(--ds-space-2);
    height: 1em;
    margin-left: var(--ds-space-2);
    background: var(--mg-accent-text);
    vertical-align: -0.12em;
}

.mg-intro-demo-icons {
    display: flex;
    gap: var(--ds-space-24);
    color: color-mix(in srgb, var(--ds-color-white) 72%, transparent);
}

.mg-intro-demo-icons svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

@media (prefers-reduced-motion: reduce) {
    .mg-intro-line > *,
    .mg-intro-demo,
    .mg-intro-step,
    .mg-intro-step ~ .mg-intro-hint,
    .mg-intro-widget,
    .mg-intro-rows > :first-child,
    .mg-intro-card::before,
    .mg-intro-cap::before,
    .mg-intro-demo-bar::before {
        animation: none;
    }
}
`;

  // src/core/net.ts
  function readable(url) {
    const { origin, pathname, search } = new URL(url, location.href);
    if (!location.pathname.startsWith("/proxy/") || origin === location.origin) return url;
    return `${location.origin}/proxy/d=${encodeURIComponent(origin)}${pathname}${search}`;
  }

  // src/plugins/glass-layout/glow.ts
  var WIDTH = 96;
  var HEIGHT = 64;
  var clamp = (n) => Math.min(255, Math.max(0, n));
  function paint(image, light) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return "";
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
    const main = [0, 0, 0];
    let weight = 0;
    for (let i = 0; i < data.length; i += 4) {
      const spread = Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) + 1;
      weight += spread;
      main.forEach((_, k) => main[k] += data[i + k] * spread);
    }
    const keep = light ? 0.35 : 0.45;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b] = main.map((sum, k) => sum / weight * (1 - keep) + data[i + k] * keep);
      const grey = 0.3 * r + 0.59 * g + 0.11 * b;
      const peak = Math.max(r, g, b, 1);
      [r, g, b].forEach((c, k) => {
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
  function createGlow() {
    const node = el("div", "mg-glow");
    node.setAttribute("aria-hidden", "true");
    let wanted2 = null;
    const show = async () => {
      const url = wanted2;
      if (!url) return;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = readable(url);
      try {
        await image.decode();
        if (url !== wanted2) return;
        const next = el("img", "");
        next.alt = "";
        next.src = paint(image, document.documentElement.dataset.theme === "light");
        const old = [...node.children];
        node.append(next);
        next.addEventListener("animationend", () => old.forEach((n) => n.remove()), { once: true });
      } catch {
      }
    };
    const theme = new MutationObserver(() => {
      if (node.isConnected) void show();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return {
      node,
      light(url) {
        wanted2 = url;
        void show();
      }
    };
  }

  // src/plugins/glass-layout/previews.ts
  var CLOSED_MS = 1400;
  var OPEN_MS = 3200;
  var CARDS = 4;
  var bit = (className, ...inside) => {
    const node = el("span", className);
    node.append(...inside);
    return node;
  };
  var art = (t, className = "") => {
    const name = `mg-mode-art ${className}`.trim();
    return t ? artwork(t, name, "card") : el("div", name);
  };
  function home(titles, featured = titles[CARDS + 1] ?? titles[0]) {
    const node = el("div", "mg-mode-home");
    const cards = el("div", "mg-mode-cards");
    for (let i = 1; i <= CARDS; i++) cards.append(art(titles[i]));
    node.append(art(featured, "mg-mode-hero"), cards);
    return node;
  }
  var bar3 = (side) => {
    const node = bit("mg-mode-bar", ...Array.from({ length: 4 }, () => bit("")));
    node.dataset.side = side;
    return node;
  };
  function film(t, ...over) {
    const node = el("div", "mg-mode-film");
    node.append(art(t), ...over);
    return node;
  }
  var track = () => bit("mg-mode-track", bit("mg-mode-head"));
  var controls = () => bit("mg-mode-card", bit("mg-mode-keys", icon(GLYPHS.behind), icon(GLYPHS.pause), icon(GLYPHS.ahead)), track());
  var tiles = () => ["one", "two", "three", "four"].map((at) => bit(`mg-mode-tile mg-mode-${at}`));
  function widget(t, label2, big, small2) {
    return film(t, bit("mg-mode-widget", bit("", label2), bit("mg-mode-big", big), bit("", small2)));
  }
  var clock = (at) => new Date(at).toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" });
  var short = (at) => clock(at).replace(/\s*[ap]\.?m\.?$/i, "");
  var SCENES = {
    appearance: (titles, value) => {
      const half = (look2) => {
        const node = el("div", "mg-mode-look");
        node.dataset.look = look2;
        node.append(bar3("top"), home(titles));
        return node;
      };
      return value === "auto" ? [half("dark"), half("light")] : [half(value)];
    },
    barPosition: (titles, value) => [home(titles), bar3(value)],
    ambient: (titles) => {
      const glow = createGlow();
      if (titles[0]) glow.light(artOf(titles[0]));
      return [glow.node, home(titles, titles[0])];
    },
    rotateFeatured: (titles) => {
      const node = home(titles, titles[0]);
      node.firstElementChild?.append(art(titles[5], "mg-mode-second"), bit("mg-mode-dots", bit(""), bit("")));
      return [node];
    },
    titleView: (titles, value) => {
      const title = el("div", "mg-mode-title");
      title.dataset.view = value;
      const picture2 = art(titles[0]);
      if (titles[0]) picture2.append(logo(titles[0], "span", "mg-mode-logo"));
      title.append(picture2, bit("mg-mode-play"), bit("mg-mode-line"), bit("mg-mode-line"));
      return [home(titles), title];
    },
    trailers: (titles) => {
      const node = film(titles[2], bit("mg-mode-corner", icon(GLYPHS.mute)), track());
      node.classList.add("mg-mode-trailer");
      return [node];
    },
    quickLook: (titles) => [home(titles), bit("mg-mode-peek", art(titles[2]), bit("mg-mode-line"), bit("mg-mode-line"))],
    hoverDetails: (titles) => [home(titles), bit("mg-mode-peek", art(titles[4]), bit("mg-mode-line"), bit("mg-mode-line"))],
    people: (titles) => [film(titles[2], bit("mg-mode-people", bit(""), bit(""), bit(""), bit("")))],
    skipIntro: (titles, value) => {
      const played = track();
      played.dataset.skip = value;
      return [film(titles[4], ...value === "off" ? [] : [bit("mg-mode-skip", value === "auto" ? "Skipped" : "Skip intro")], played)];
    },
    pauseScreen: (titles) => {
      const words = bit("mg-mode-paused", bit("mg-mode-line"), bit("mg-mode-line"));
      if (titles[5]) words.prepend(logo(titles[5], "span", "mg-mode-logo"));
      return [film(titles[5], words)];
    },
    playerWidgets: (titles) => [film(titles[3], controls(), ...tiles())],
    widgetsPlaying: (titles) => [film(titles[1], controls(), ...tiles())],
    widgetClock: (titles) => [widget(titles[2], (/* @__PURE__ */ new Date()).toLocaleDateString(void 0, { weekday: "long" }), String((/* @__PURE__ */ new Date()).getDate()), clock(Date.now()))],
    widgetEnds: (titles) => [widget(titles[3], "Ends at", short(Date.now() + 42 * 6e4), "42 min left")],
    widgetNext: (titles) => [widget(titles[4], "Up next", "E5", "Season 1")],
    widgetSleep: (titles) => [widget(titles[5], "Sleep timer", "30", "min to go")],
    widgetWeather: (titles) => [widget(titles[1], "Weather", "18\xB0", "Clear")]
  };
  var shots = null;
  var pictures = () => shots ??= boardRows().then(({ rows: rows2 }) => {
    const titles = rows2.slice(0, 2).flatMap((row) => row.titles.slice(0, 12)).filter(artOf);
    if (titles.length === 0) shots = null;
    return titles;
  });
  var DRAW_MS = 4;
  var undrawn = [];
  function drawSoon(draw) {
    if (undrawn.push(draw) > 1) return;
    const some = () => {
      const until = performance.now() + DRAW_MS;
      do
        undrawn.shift()?.();
      while (undrawn.length && performance.now() < until);
      if (undrawn.length) requestAnimationFrame(some);
    };
    requestAnimationFrame(some);
  }
  function screen2(key2, value) {
    const node = el("div", "mg-mode-screen");
    node.setAttribute("aria-hidden", "true");
    const from = Object.keys(SCENES).indexOf(key2) * 3 % 12;
    let titles = [];
    let drawn = false;
    const draw = () => {
      drawn = true;
      node.replaceChildren(...SCENES[key2]([...titles.slice(from), ...titles.slice(0, from)], value));
    };
    drawSoon(draw);
    void pictures().then((found2) => {
      titles = found2;
      if (drawn && titles.length) drawSoon(draw);
    });
    return node;
  }
  function play(node) {
    let timer = 0;
    const turn = (open4) => {
      node.toggleAttribute("data-open", open4);
      timer = window.setTimeout(() => turn(!open4), open4 ? OPEN_MS : CLOSED_MS);
    };
    new IntersectionObserver(([seen2]) => {
      clearTimeout(timer);
      if (!seen2?.isIntersecting || matchMedia("(prefers-reduced-motion: reduce)").matches) node.dataset.open = "";
      else turn(false);
    }).observe(node);
  }
  function choicePreview(p, now, changed) {
    const node = el("div", "mg-modes");
    node.setAttribute("role", "radiogroup");
    node.setAttribute("aria-label", p.label);
    const modes = (p.options ?? []).map(({ value, label: label2 }) => {
      const mode = el("button", "mg-mode");
      mode.type = "button";
      mode.setAttribute("role", "radio");
      const words = el("span", "mg-mode-name");
      words.append(icon(GLYPHS.check), label2);
      mode.append(screen2(p.key, value), words);
      mode.addEventListener("click", () => pick(value));
      return { value, mode };
    });
    const pick = (chosen2, tell = true) => {
      for (const { value, mode } of modes) {
        mode.setAttribute("aria-checked", String(value === chosen2));
        mode.tabIndex = value === chosen2 ? 0 : -1;
      }
      if (tell) changed(chosen2);
    };
    pick(now, false);
    node.addEventListener("keydown", (event) => {
      const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
      if (!by) return;
      event.preventDefault();
      const next = modes[(modes.findIndex(({ mode }) => mode === document.activeElement) + by + modes.length) % modes.length];
      next?.mode.focus();
      if (next) pick(next.value);
    });
    node.append(...modes.map(({ mode }) => mode));
    play(node);
    return node;
  }
  function switchPreview(key2, on2) {
    const node = el("div", "mg-shown");
    node.toggleAttribute("data-on", on2);
    node.dataset.shows = key2;
    node.append(screen2(key2, ""));
    play(node);
    return node;
  }

  // src/plugins/glass-layout/introduction-steps.ts
  var HOLD_MS = 420;
  var DRAG_PX = 4;
  var MOVES = 3;
  function cap(sign, name, where2, code3) {
    const node = el("div", "mg-intro-key");
    node.dataset.code = code3;
    const face2 = el("div", "mg-intro-cap");
    face2.append(el("b", "", sign));
    if (name) face2.append(el("span", "", name));
    node.append(face2);
    if (where2) node.append(el("small", "", where2));
    return node;
  }
  function rows(titles, done) {
    const node = el("div", "mg-intro-rows");
    const names = ["Continue watching", "Trending movies", "Trending shows"];
    const all = () => [...node.children];
    const shift = (row, by) => row.style.setProperty("--mg-shift", `${by}px`);
    const place = (row, to) => {
      const from = new Map(all().map((one) => [one, one.getBoundingClientRect().top]));
      const changed = all().indexOf(row) !== to;
      const others = all().filter((one) => one !== row);
      node.dataset.still = "";
      others.splice(to, 0, row);
      others.slice(0, to).forEach((one) => row.before(one));
      others.slice(to + 1).reverse().forEach((one) => row.after(one));
      all().forEach((one) => shift(one, 0));
      all().forEach((one) => shift(one, (from.get(one) ?? 0) - one.getBoundingClientRect().top));
      void node.offsetHeight;
      delete node.dataset.still;
      all().forEach((one) => shift(one, 0));
      if (changed) done();
    };
    names.forEach((name, n) => {
      const row = el("div", "mg-intro-row");
      const grip = el("button", "mg-intro-grip");
      grip.type = "button";
      grip.setAttribute("aria-label", `Move ${name}: up or down arrow`);
      grip.append(icon(GLYPHS.grip));
      const cards = el("div", "mg-intro-row-cards");
      cards.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 6; i++) cards.append(art(titles[(n * 6 + i) % (titles.length || 1)]));
      row.append(grip, el("span", "", name), cards);
      row.addEventListener("pointerdown", (down) => {
        if (down.button !== 0) return;
        down.preventDefault();
        const from = all().indexOf(row);
        const room = all()[1].offsetTop - all()[0].offsetTop;
        let to = from;
        const move2 = (event) => {
          const by = event.clientY - down.clientY;
          if (!("held" in row.dataset) && Math.abs(by) < DRAG_PX) return;
          row.dataset.held = node.dataset.touched = "";
          to = Math.min(Math.max(from + Math.round(by / room), 0), names.length - 1);
          shift(row, by);
          all().forEach((one, i) => {
            if (one !== row) shift(one, i > from && i <= to ? -room : i < from && i >= to ? room : 0);
          });
        };
        const up = () => {
          window.removeEventListener("pointermove", move2);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          if (!("held" in row.dataset)) return;
          delete row.dataset.held;
          place(row, to);
        };
        window.addEventListener("pointermove", move2);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      });
      node.append(row);
    });
    const key2 = (event) => {
      const by = { ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!by) return false;
      const row = document.activeElement?.closest(".mg-intro-row") ?? all()[0];
      const to = all().indexOf(row) + by;
      node.dataset.touched = "";
      if (to >= 0 && to < names.length) place(row, to);
      return true;
    };
    return { node, key: key2 };
  }
  function hold(titles, done) {
    const t = titles.find((one) => one.description) ?? titles[0];
    const node = el("div", "mg-intro-hold");
    const card2 = el("button", "mg-intro-card");
    card2.type = "button";
    card2.setAttribute("aria-label", `Look closer at ${t?.name ?? "this title"}`);
    const face2 = art(t);
    if (t) face2.append(logo(t, "span", "mg-intro-logo"));
    card2.append(face2);
    const peek = el("div", "mg-intro-peek");
    peek.setAttribute("aria-hidden", "true");
    const about = el("div", "mg-intro-peek-body");
    about.append(el("b", "", t?.name ?? ""), el("span", "", t ? factsOf(t) : ""), el("p", "", t?.description ?? ""));
    peek.append(picture(t && artOf(t), ""), about);
    node.append(card2, peek);
    let timer = 0;
    const open4 = () => {
      if ("open" in node.dataset) return;
      node.dataset.open = "";
      done();
    };
    const letGo = () => {
      clearTimeout(timer);
      delete card2.dataset.held;
    };
    card2.addEventListener("pointerdown", () => {
      card2.dataset.held = "";
      timer = window.setTimeout(open4, HOLD_MS);
    });
    for (const type of ["pointerup", "pointerleave", "pointercancel"]) card2.addEventListener(type, letGo);
    card2.addEventListener("click", (event) => event.detail === 0 && open4());
    const key2 = (event) => {
      if (event.key !== " " || document.activeElement?.closest(".mg-intro-foot")) return false;
      open4();
      return true;
    };
    return { node, key: key2 };
  }
  function looks() {
    const node = el("div", "mg-intro-looks");
    for (const p of PREFERENCES) {
      if (p.key !== "appearance" && p.key !== "barPosition") continue;
      node.append(choicePreview(p, preference(p.key), (value) => setPreference(p.key, value)));
    }
    return { node };
  }
  function film2(titles, done) {
    const now = /* @__PURE__ */ new Date();
    const time = (at) => new Date(at).toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" });
    const node = el("div", "mg-intro-film");
    const over = el("div", "mg-intro-widgets");
    over.setAttribute("aria-hidden", "true");
    const widget2 = (label2, big, small2) => bit("mg-intro-widget", bit("", label2), bit("mg-mode-big", big), bit("", small2));
    over.append(
      widget2(now.toLocaleDateString(void 0, { weekday: "long" }), String(now.getDate()), time(now.getTime())),
      bit("mg-intro-widget mg-intro-controls", icon(GLYPHS.behind), icon(GLYPHS.pause), icon(GLYPHS.ahead)),
      widget2("Up next", "E2", "Season 1")
    );
    const line2 = track();
    line2.dataset.skip = "auto";
    line2.setAttribute("aria-hidden", "true");
    const skip = button("Skip intro", icon(GLYPHS.skip), "plain", () => {
      if ("open" in node.dataset) return;
      node.dataset.open = "";
      done();
    });
    node.append(art(titles[3] ?? titles[0]), over, line2, skip);
    return { node };
  }
  function tv(titles, done) {
    const ACROSS = 3;
    const node = el("div", "mg-intro-tv");
    const set = el("div", "mg-intro-set");
    set.setAttribute("aria-hidden", "true");
    for (let i = 0; i < ACROSS * 2; i++) set.append(art(titles[(i + 6) % (titles.length || 1)]));
    const pad = el("div", "mg-intro-pad");
    const caps = [["\u2191", "ArrowUp"], ["\u2190", "ArrowLeft"], ["\u2193", "ArrowDown"], ["\u2192", "ArrowRight"]].map(([sign, code3]) => {
      const node2 = cap(sign, "", "", code3);
      node2.addEventListener("click", () => go4(code3));
      return node2;
    });
    pad.append(...caps);
    node.append(set, pad);
    let at = 0;
    let moves = 0;
    const show = () => [...set.children].forEach((one, i) => one.toggleAttribute("data-at", i === at));
    const go4 = (key2) => {
      const column = at % ACROSS;
      const to = { ArrowLeft: column ? at - 1 : at, ArrowRight: column < ACROSS - 1 ? at + 1 : at, ArrowUp: at - ACROSS, ArrowDown: at + ACROSS }[key2];
      if (to === void 0) return false;
      if (to !== at && to >= 0 && to < set.children.length) {
        at = to;
        show();
        if (++moves === MOVES) done();
      }
      return true;
    };
    show();
    return { node, key: (event) => go4(event.key) };
  }
  var STEPS = [
    { words: "Put Home in your *order*", praise: "Just like *that*", hint: "Drag a row. On Home, the dots show when you point at one.", build: rows },
    { words: "Hold a card for a *closer* *look*", praise: "No need to *leave* *the* *page*", hint: "Or press Space on it.", build: hold },
    { words: "Make it *yours*", hint: "Go on, pick. The app changes right away, and Settings has the rest.", build: looks },
    { words: "Never sit through an *intro*", praise: "Straight to the *good* *part*", hint: "In the player, drag the clock and the other widgets wherever you want them.", build: film2 },
    { words: "Lean back with *TV* *Mode*", praise: "Made for the *sofa*", hint: "Move with the arrow keys. TV Mode is in the account menu.", build: tv }
  ];

  // src/plugins/glass-layout/commands.ts
  var go2 = (hash) => () => {
    location.hash = hash;
  };
  var PAGES = [
    ...TABS.map((t) => [t.label, t.hash, GLYPHS[t.id]]),
    ["Library", "#/library", GLYPHS.library, "saved my list"],
    ["Discover", "#/discover", GLYPHS.discover, "browse catalogs"],
    ["Calendar", "#/calendar", GLYPHS.calendar, "upcoming episodes"],
    ["Add-ons", "#/addons", GLYPHS.addons, "addons extensions"],
    ["Settings", "#/settings", GLYPHS.settings, "preferences options"]
  ];
  var SETTINGS = [
    ["Player settings", "#/settings/player"],
    ["Streaming settings", "#/settings/streaming"],
    ["Shortcuts", "#/settings/shortcuts"]
  ];
  var ENHANCED = [
    ["Themes", "themes"],
    ["Plugins", "plugins"],
    ["Marketplace", "marketplace"]
  ];
  var GLYPH_OF = {
    appearance: GLYPHS.moon,
    barPosition: GLYPHS.bar,
    rotateFeatured: GLYPHS.next,
    ambient: GLYPHS.sun,
    quickLook: GLYPHS.info,
    titleView: GLYPHS.picture,
    trailers: GLYPHS.movies,
    skipIntro: GLYPHS.skip,
    pauseScreen: GLYPHS.pause,
    playerWidgets: GLYPHS.widgets,
    hoverDetails: GLYPHS.info,
    people: GLYPHS.account,
    widgetsPlaying: GLYPHS.widgets,
    widgetClock: GLYPHS.calendar,
    widgetEnds: GLYPHS.pause,
    widgetNext: GLYPHS.episodes,
    widgetSleep: GLYPHS.moon,
    widgetWeather: GLYPHS.sun
  };
  var WORDS = {
    appearance: "light dark theme appearance",
    barPosition: "top bottom side dock navigation tabs",
    titleView: "full screen sheet details",
    trailers: "video autoplay preview",
    skipIntro: "auto skip intro recap credits",
    ambient: "glow colours",
    playerWidgets: "video player widgets clock sleep timer weather",
    people: "actors cast ratings imdb rotten tomatoes metacritic",
    hoverDetails: "card hover preview"
  };
  var recent = [];
  async function refreshRecent() {
    recent = (await continueWatching().catch(() => [])).slice(0, 3).map((t) => ({
      section: "Continue watching",
      title: t.name,
      subtitle: t.left,
      poster: t.poster ?? "",
      verb: "Resume",
      run: go2(t.deepLinks?.player || t.deepLinks?.metaDetailsStreams || detailsOf(t))
    }));
  }
  var recentCommands = () => recent;
  function commands() {
    return [
      {
        section: "Do",
        title: isTv() ? "Leave TV Mode" : "TV Mode",
        glyph: GLYPHS.tv,
        words: "television full screen couch remote big",
        verb: isTv() ? "Leave" : "Start",
        run: () => setTv(!isTv())
      },
      ...isTv() ? [] : [{ section: "Do", title: "Edit Home", glyph: GLYPHS.edit, words: "layout rows order customize rearrange hide rename", verb: "Edit", run: editHome }],
      ...PREFERENCES.map((p) => {
        const now = preference(p.key);
        return {
          section: "Settings",
          title: p.label,
          glyph: GLYPH_OF[p.key],
          words: WORDS[p.key],
          state: p.options ? p.options.find((o) => o.value === now)?.label ?? "" : now,
          verb: p.options ? "Change" : now ? "Turn off" : "Turn on",
          stays: true,
          run: () => turnPreference(p)
        };
      }),
      ...PAGES.map(([title, hash, glyph, words]) => ({ section: "Go to", title, glyph, words, verb: "Open", run: go2(hash) })),
      ...SETTINGS.map(([title, hash]) => ({ section: "Go to", title, glyph: GLYPHS.settings, words: "settings", verb: "Open", run: go2(hash) })),
      // Only where the app has put them.
      ...("__STREMIO_SHELL__" in window ? ENHANCED : []).map(([title, page3]) => ({
        section: "Go to",
        title,
        glyph: GLYPHS.addons,
        words: "settings enhanced",
        verb: "Open",
        run: go2(`#/settings/enhanced/${page3}`)
      })),
      { section: "Fun", title: "Confetti", glyph: GLYPHS.party, words: "party celebrate", verb: "Throw", run: confetti },
      { section: "Fun", title: isSnowing() ? "Stop the snow" : "Let it snow", glyph: GLYPHS.snow, words: "winter christmas snow", verb: isSnowing() ? "Stop" : "Start", run: snow },
      { section: "Help", title: "Show the introduction", glyph: GLYPHS.keyboard, words: "tutorial onboarding shortcut help", verb: "Show", run: () => introduce() }
    ];
  }
  function fit(command, query) {
    const q = query.trim().toLowerCase();
    const title = command.title.toLowerCase();
    if (!q || title.startsWith(q)) return 3;
    if (` ${title}`.includes(` ${q}`)) return 2;
    return title.includes(q) || q.length > 1 && ` ${command.words ?? ""}`.includes(` ${q}`) ? 1 : 0;
  }

  // src/plugins/glass-layout/suggestions.ts
  var SUGGESTIONS = ["Search titles, pages and settings", "Try \u201CDune\u201D", "Try \u201Clight mode\u201D", "Try \u201Clet it snow\u201D", "Try \u201Cbar position\u201D", "Try \u201Cconfetti\u201D"];
  var TURN_MS = 2600;
  var FADE_MS = 180;
  function mountShimmer(input, words) {
    let at = 0;
    input.placeholder = words[0];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {
    };
    let fade = 0;
    const timer = window.setInterval(() => {
      if (input.value) return;
      input.dataset.turning = "";
      fade = window.setTimeout(() => {
        at = (at + 1) % words.length;
        input.placeholder = words[at];
        delete input.dataset.turning;
      }, FADE_MS);
    }, TURN_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(fade);
    };
  }

  // src/plugins/glass-layout/palette.ts
  var SEARCH_DELAY_MS = 180;
  var TITLES_PER_TYPE = 4;
  var go3 = (hash) => () => {
    location.hash = hash;
  };
  var shut = null;
  var closePalette = () => shut?.();
  function openPalette() {
    if (shut) return;
    const returnFocus = document.activeElement;
    let items = [];
    let titles = [];
    let active = 0;
    let searchTimer = 0;
    let searchAbort;
    const backdrop = el("div", "mg-palette-backdrop");
    const dialog = el("div", "mg-palette");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Command bar");
    const field = el("label", "mg-palette-field");
    const lead = el("span", "mg-palette-lead");
    lead.append(icon(GLYPHS.search));
    const entry = el("span", "mg-palette-entry");
    const ghost = el("span", "mg-palette-ghost");
    ghost.setAttribute("aria-hidden", "true");
    const input = el("input", "mg-palette-input");
    input.type = "text";
    input.setAttribute("aria-label", "Search titles, pages and settings");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "true");
    input.setAttribute("aria-autocomplete", "both");
    input.setAttribute("aria-controls", "mg-palette-list");
    input.autocomplete = "off";
    input.spellcheck = false;
    entry.append(ghost, input);
    field.append(lead, entry);
    const chips = el("div", "mg-palette-chips");
    for (const [label2, glyph, run] of [
      ["Home", GLYPHS.home, go3("#/")],
      ["Movies", GLYPHS.movies, go3("#/?tab=movies")],
      ["Shows", GLYPHS.shows, go3("#/?tab=shows")],
      ["Library", GLYPHS.library, go3("#/library")],
      ["Settings", GLYPHS.settings, go3("#/settings")],
      ["Confetti", GLYPHS.party, confetti],
      ["Snow", GLYPHS.snow, snow]
    ]) {
      const chip = el("button", "mg-palette-chip");
      chip.type = "button";
      chip.tabIndex = -1;
      chip.setAttribute("aria-label", label2);
      chip.dataset.mgTip = label2;
      chip.append(icon(glyph));
      chip.addEventListener("click", () => {
        close3();
        run();
      });
      chips.append(chip);
    }
    const list = el("ul", "mg-palette-list");
    list.id = "mg-palette-list";
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Results");
    const indexAt = (event) => Number(event.target.closest?.('[role="option"]')?.id.replace("mg-palette-item-", "") ?? -1);
    list.addEventListener("pointermove", (event) => {
      const index = indexAt(event);
      if (index >= 0 && index !== active) setActive(index);
    });
    list.addEventListener("click", (event) => choose(indexAt(event)));
    const footer = el("div", "mg-palette-footer");
    const hint = (key2, label2) => {
      const node = el("span", "");
      node.append(label2, el("kbd", "", key2));
      return node;
    };
    const completed = () => {
      const typed = input.value;
      if (!typed) return void 0;
      return [items[active], ...items].find((i) => i?.title.toLowerCase().startsWith(typed.toLowerCase()) && i.title.length > typed.length);
    };
    const showGhost = () => {
      const rest = completed()?.title.slice(input.value.length) ?? "";
      const typed = el("span", "", input.value);
      ghost.replaceChildren(...rest ? [typed, rest] : []);
      const item = items[active];
      footer.replaceChildren(
        ...rest ? [hint("\u21E5", "Fill in")] : [],
        hint("esc", "Close"),
        ...item ? [hint("\u21B5", item.verb)] : []
      );
    };
    const collect = () => {
      const query = input.value.trim();
      if (!query) return [...recentCommands(), ...commands()];
      const found2 = commands().map((c) => ({ c, score: fit(c, query) })).filter((f) => f.score > 0).sort((a, b) => b.score - a.score);
      const sure = query.length > 1 ? found2.filter((f) => f.score === 3) : [];
      return [
        ...sure.map(({ c }) => ({ ...c, section: "Best match" })),
        ...titles,
        ...found2.filter((f) => !sure.includes(f)).map(({ c }) => c),
        { section: "Search", title: `Search Stremio for \u201C${query}\u201D`, glyph: GLYPHS.search, verb: "Search", run: go3(`#/search?search=${encodeURIComponent(query)}`) }
      ];
    };
    const draw = () => {
      items = collect();
      active = Math.min(active, Math.max(items.length - 1, 0));
      list.replaceChildren();
      let section = "";
      items.forEach((item, index) => {
        if (item.section !== section) {
          section = item.section;
          const header = el("li", "mg-palette-section", section);
          header.setAttribute("role", "presentation");
          list.append(header);
        }
        const row = el("li", "mg-palette-item");
        row.id = `mg-palette-item-${index}`;
        row.setAttribute("role", "option");
        row.setAttribute("aria-selected", String(index === active));
        if (item.poster !== void 0) {
          const img = el("img", "mg-palette-poster");
          img.alt = "";
          img.loading = "lazy";
          if (item.poster) img.src = item.poster;
          row.append(img);
        } else if (item.glyph) {
          const glyph = el("span", "mg-palette-glyph");
          glyph.append(icon(item.glyph));
          row.append(glyph);
        }
        const text = el("span", "mg-palette-text");
        text.append(el("span", "mg-palette-title", item.title));
        if (item.subtitle) text.append(el("span", "mg-palette-subtitle", item.subtitle));
        row.append(text);
        if (typeof item.state === "boolean") {
          const mark2 = el("span", "mg-palette-switch");
          mark2.toggleAttribute("data-on", item.state);
          mark2.setAttribute("role", "img");
          mark2.setAttribute("aria-label", item.state ? "On" : "Off");
          row.append(mark2);
        } else if (item.state) row.append(el("span", "mg-palette-state", item.state));
        list.append(row);
      });
      input.setAttribute("aria-activedescendant", `mg-palette-item-${active}`);
      chips.hidden = input.value !== "";
      showGhost();
    };
    const setActive = (index) => {
      if (items.length === 0) return;
      active = (index + items.length) % items.length;
      list.querySelectorAll('[role="option"]').forEach((row) => row.setAttribute("aria-selected", String(row.id === `mg-palette-item-${active}`)));
      input.setAttribute("aria-activedescendant", `mg-palette-item-${active}`);
      document.getElementById(`mg-palette-item-${active}`)?.scrollIntoView({ block: "nearest" });
      showGhost();
    };
    const choose = (index) => {
      const item = items[index];
      if (!item) return;
      if (item.stays) {
        item.run();
        const top = list.scrollTop;
        draw();
        list.scrollTop = top;
        return;
      }
      close3();
      item.run();
    };
    const search = () => {
      clearTimeout(searchTimer);
      searchAbort?.abort();
      const query = input.value.trim();
      if (query.length < 2) return;
      searchTimer = window.setTimeout(async () => {
        const abort = searchAbort = new AbortController();
        try {
          const [movies, series] = await Promise.all(["movie", "series"].map((type) => findTitles(type, query, abort.signal)));
          if (abort.signal.aborted) return;
          titles = [...movies.slice(0, TITLES_PER_TYPE), ...series.slice(0, TITLES_PER_TYPE)].map((m) => ({
            section: "Titles",
            title: m.name,
            subtitle: [m.type === "series" ? "Show" : "Movie", m.releaseInfo, m.imdbRating && `IMDb ${m.imdbRating}`].filter(Boolean).join(" \xB7 "),
            poster: m.poster ?? "",
            verb: "Open",
            run: go3(`#/detail/${m.type}/${encodeURIComponent(m.id)}`)
          }));
          draw();
        } catch (error) {
          if (!abort.signal.aborted) StremioEnhancedAPI.logger.warn(`Search failed: ${error}`);
        }
      }, SEARCH_DELAY_MS);
    };
    const fill = () => {
      const whole2 = completed();
      if (!whole2) return false;
      input.value = whole2.title;
      changed();
      return true;
    };
    const changed = () => {
      active = 0;
      titles = [];
      draw();
      list.scrollTop = 0;
      search();
    };
    input.addEventListener("input", changed);
    input.addEventListener("keydown", (event) => {
      const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
      if (event.key === "ArrowDown") setActive(active + 1);
      else if (event.key === "ArrowUp") setActive(active - 1);
      else if (event.key === "Enter" && !event.isComposing) choose(active);
      else if (event.key === "Escape") close3();
      else if (event.key === "Tab") fill();
      else if (event.key === "ArrowRight" && atEnd && fill()) {
      } else return event.stopPropagation();
      event.preventDefault();
      event.stopPropagation();
    });
    backdrop.addEventListener("mousedown", (event) => {
      if (event.target === backdrop) close3();
    });
    dialog.append(field, chips, list, footer);
    backdrop.append(dialog);
    document.body.append(backdrop);
    const stopShimmer = mountShimmer(input, SUGGESTIONS);
    const close3 = () => {
      shut = null;
      clearTimeout(searchTimer);
      searchAbort?.abort();
      stopShimmer();
      backdrop.dataset.closing = "";
      setTimeout(() => backdrop.remove(), 160);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    shut = close3;
    draw();
    input.focus();
    void refreshRecent().then(() => shut === close3 && input.value === "" && active === 0 && draw());
  }
  function mountPaletteKeys() {
    const held = /* @__PURE__ */ new Set();
    const flip = () => shut ? closePalette() : openPalette();
    const busy = () => document.querySelector(".mg-intro") !== null;
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.code === "MetaLeft" || event.code === "MetaRight") {
          held.add(event.code);
          if (held.size === 2 && !event.repeat && !busy()) flip();
          return;
        }
        if ((event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "k" && !busy()) {
          event.preventDefault();
          event.stopPropagation();
          flip();
        }
      },
      true
    );
    window.addEventListener("keyup", (event) => void held.delete(event.code), true);
    window.addEventListener("blur", () => held.clear());
  }

  // src/plugins/glass-layout/introduction.ts
  var SEEN = "mg-introduced";
  var EDITION = "2";
  var PRAISE_MS = 2e3;
  var HINT_MS = 3e3;
  var MAC = COMMAND === "\u2318";
  var wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  function line(text) {
    const node = el("h1", "mg-intro-line");
    node.setAttribute("aria-label", text.replace(/\*/g, ""));
    text.split(" ").forEach((word, i) => {
      const part = el(word.startsWith("*") ? "em" : "span", "", word.replace(/\*/g, ""));
      part.setAttribute("aria-hidden", "true");
      part.style.setProperty("--mg-turn", String(i));
      node.append(part, " ");
    });
    return node;
  }
  var DEMOS = [
    [GLYPHS.search, "Dune: Part Two"],
    [GLYPHS.moon, "Light mode"],
    [GLYPHS.bar, "Bar position"],
    [GLYPHS.snow, "Let it snow"]
  ];
  var open = false;
  function introduce() {
    if (open) return;
    open = true;
    const returnFocus = document.activeElement;
    const root3 = el("div", "mg-intro");
    root3.setAttribute("role", "dialog");
    root3.setAttribute("aria-modal", "true");
    root3.setAttribute("aria-label", "Introduction");
    root3.tabIndex = -1;
    const stage = el("div", "mg-intro-stage");
    stage.setAttribute("aria-live", "polite");
    const foot = el("div", "mg-intro-foot");
    const dots = el("div", "mg-intro-dots");
    dots.setAttribute("role", "img");
    dots.append(...Array.from({ length: STEPS.length + 1 }, () => el("span", "")));
    foot.append(button("Skip", null, "plain", () => end()), dots, button("Next", null, "plain", () => next(false)));
    root3.append(el("div", "mg-intro-mist"), stage, foot);
    document.body.append(root3);
    root3.focus({ preventScroll: true });
    let gone = false;
    let pressed = () => {
    };
    let next = () => {
    };
    let stepKey;
    const reach = (n) => {
      foot.dataset.on = "";
      dots.setAttribute("aria-label", `Step ${n + 1} of ${dots.childElementCount}`);
      [...dots.children].forEach((dot, i) => dot.toggleAttribute("data-now", i === n));
    };
    const show = async (...nodes) => {
      if (stage.childElementCount) {
        stage.dataset.leaving = "";
        await wait(360);
        delete stage.dataset.leaving;
      }
      if (gone) return;
      stage.replaceChildren(...nodes);
      if (!root3.contains(document.activeElement)) root3.focus({ preventScroll: true });
    };
    const praise = async (words, ms) => {
      stage.dataset.done = "";
      stage.firstElementChild?.replaceWith(line(words));
      await wait(ms);
      delete stage.dataset.done;
    };
    const caps = MAC ? [cap("\u2318", "command", "Left", "MetaLeft"), cap("\u2318", "command", "Right", "MetaRight")] : [cap("\u2303", "ctrl", "Hold", "Control"), cap("K", "", "Press", "KeyK")];
    const light = (event, on2) => {
      for (const c of root3.querySelectorAll(".mg-intro-key")) if (event.code.startsWith(c.dataset.code ?? "-")) c.toggleAttribute("data-down", on2);
    };
    const down = (event) => {
      light(event, true);
      const chord = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (chord || caps.every((c) => c.hasAttribute("data-down"))) pressed();
      if (event.key.startsWith("Arrow") && document.activeElement?.closest(".mg-modes")) return;
      const inButton = document.activeElement instanceof HTMLButtonElement;
      if (event.key === "Escape") end();
      else if (stepKey?.(event)) ;
      else if (event.key === "Enter" && !inButton && !stage.querySelector(".mg-intro-demo")) next(false);
      else if (event.key === "Enter" && !inButton) tryIt();
      else if (event.key === "Tab") {
        const stops = [...root3.querySelectorAll("button")].filter((stop) => stop.tabIndex >= 0 && stop.checkVisibility({ visibilityProperty: true }));
        const at = stops.indexOf(document.activeElement);
        stops[(at + (event.shiftKey ? stops.length - 1 : 1) + (at < 0 && event.shiftKey ? 1 : 0)) % stops.length]?.focus();
      } else if (inButton && (event.key === "Enter" || event.key === " ")) return event.stopPropagation();
      event.preventDefault();
      event.stopPropagation();
    };
    const up = (event) => light(event, false);
    const release = () => root3.querySelectorAll(".mg-intro-key").forEach((c) => c.removeAttribute("data-down"));
    root3.addEventListener("keydown", (event) => event.stopPropagation());
    window.addEventListener("keydown", down, true);
    window.addEventListener("keyup", up, true);
    window.addEventListener("blur", release);
    const end = () => {
      if (gone) return;
      gone = true;
      open = false;
      localStorage.setItem(SEEN, EDITION);
      window.removeEventListener("keydown", down, true);
      window.removeEventListener("keyup", up, true);
      window.removeEventListener("blur", release);
      root3.dataset.closing = "";
      setTimeout(() => root3.remove(), 500);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    const tryIt = () => {
      end();
      openPalette();
    };
    const demo = () => {
      const node = el("div", "mg-intro-demo");
      const mark2 = el("span", "mg-intro-demo-icon");
      const typed = el("span", "mg-intro-demo-text");
      const bar4 = el("div", "mg-intro-demo-bar");
      bar4.setAttribute("aria-hidden", "true");
      bar4.append(mark2, typed);
      const icons = el("div", "mg-intro-demo-icons");
      icons.setAttribute("aria-hidden", "true");
      icons.append(...[GLYPHS.home, GLYPHS.movies, GLYPHS.shows, GLYPHS.library, GLYPHS.settings, GLYPHS.party, GLYPHS.snow].map((g) => icon(g)));
      const choices = el("div", "mg-actions");
      choices.append(button("Try it", null, "primary", tryIt), button("Start watching", null, "plain", end));
      node.append(bar4, icons, el("p", "mg-intro-hint", `Titles, pages and settings, always ${COMMAND}K away.`), choices);
      void (async () => {
        const calm5 = matchMedia("(prefers-reduced-motion: reduce)").matches;
        for (let i = 0; !gone; i = (i + 1) % DEMOS.length) {
          const [glyph, words] = DEMOS[i];
          mark2.replaceChildren(icon(glyph));
          for (let n = calm5 ? words.length : 1; n <= words.length && !gone; n += 1) {
            typed.textContent = words.slice(0, n);
            await wait(55);
          }
          await wait(1500);
        }
      })();
      return node;
    };
    void (async () => {
      await wait(500);
      await show(line("Welcome to *Refract*"));
      const [titles] = await Promise.all([pictures().catch(() => []), wait(1900)]);
      for (const [n, step] of STEPS.entries()) {
        if (gone) return;
        const over = new Promise((resolve) => next = resolve);
        const { node, key: key2 } = step.build(titles, () => next(true));
        node.classList.add("mg-intro-step");
        reach(n);
        await show(line(step.words), node, el("p", "mg-intro-hint", step.hint));
        stepKey = key2;
        const done2 = await over;
        if (done2 && step.praise) await praise(step.praise, PRAISE_MS);
        stepKey = void 0;
      }
      next = () => {
      };
      reach(STEPS.length);
      await show(line("One last *thing*"));
      await wait(1700);
      const keys = el("div", "mg-intro-keys");
      keys.append(...caps);
      const hint = el("p", "mg-intro-hint mg-late-hint", MAC ? "Or \u2318K, if yours has only one." : "Together.");
      setTimeout(() => hint.dataset.on = "", HINT_MS);
      await show(line(MAC ? "Press both *command* keys" : "Press *ctrl* and K"), keys, hint);
      if (gone) return;
      const done = await new Promise((resolve) => {
        next = resolve;
        pressed = () => resolve(true);
      });
      if (gone) return;
      pressed = next = () => {
      };
      if (done) await praise("Perfect", 1200);
      await show(line("Meet the *command* *bar*"), demo());
    })();
  }
  function introduceOnce() {
    if (localStorage.getItem(SEEN) === EDITION) return;
    const timer = window.setInterval(() => {
      if (document.documentElement.dataset.mgRoute !== "board" || !document.querySelector(".mg-hero-slide") || document.querySelector(".modals-container > *, .modal-container")) return;
      clearInterval(timer);
      introduce();
    }, 500);
  }

  // src/plugins/glass-layout/categories.ts
  var LEAVE_MS2 = 200;
  function openCategories(names, now, pick) {
    const returnFocus = document.activeElement;
    const veil = el("div", "mg-categories");
    veil.setAttribute("role", "dialog");
    veil.setAttribute("aria-modal", "true");
    veil.setAttribute("aria-label", "Categories");
    const list = el("div", "mg-categories-list");
    const rows2 = ["", ...names].map((name) => {
      const row = el("button", "mg-category", name || "All categories");
      row.type = "button";
      if (name === now) {
        row.setAttribute("aria-current", "true");
        row.append(icon(GLYPHS.check));
      }
      row.addEventListener("click", () => {
        close3();
        if (name !== now) pick(name);
      });
      return row;
    });
    list.append(...rows2);
    const shut3 = button("Close", icon(GLYPHS.close), "round", () => close3());
    veil.append(list, shut3);
    veil.addEventListener("click", (event) => event.target === veil && close3());
    const stops = [...rows2, shut3];
    const key2 = (event) => {
      const at = stops.indexOf(document.activeElement);
      const to = (index) => stops[(index + stops.length) % stops.length].focus();
      if (event.key === "Escape") close3();
      else if (event.key === "ArrowDown" || event.key === "Tab" && !event.shiftKey) to(at + 1);
      else if (event.key === "ArrowUp" || event.key === "Tab") to(at < 0 ? -1 : at - 1);
      else return event.stopPropagation();
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", key2, true);
    document.body.append(veil);
    (rows2.find((row) => row.hasAttribute("aria-current")) ?? rows2[0]).focus();
    const close3 = () => {
      window.removeEventListener("keydown", key2, true);
      veil.dataset.closing = "";
      setTimeout(() => veil.remove(), LEAVE_MS2);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
  }

  // src/plugins/glass-layout/pages.ts
  var SLIDES = 7;
  var SLIDE_MS = 9e3;
  var PER_ROW = 24;
  var calm2 = matchMedia("(prefers-reduced-motion: reduce)");
  function card(t, resume = false) {
    const node = el("a", "mg-card");
    node.href = resume ? playOf(t) : detailsOf(t);
    node.setAttribute("aria-label", [t.name, resume && t.left].filter(Boolean).join(", "));
    const art2 = artwork(t, "mg-card-art", "card");
    art2.querySelector("img")?.setAttribute("loading", "lazy");
    const foot = el("div", "mg-card-foot");
    foot.append(logo(t, "span", "mg-card-logo"));
    if (resume) {
      if (t.left) foot.append(el("span", "mg-card-left", t.left));
      const track2 = el("span", "mg-progress");
      track2.style.setProperty("--mg-progress", `${t.progress ?? 0}%`);
      foot.append(track2);
    }
    art2.append(foot);
    node.append(art2);
    bindTitle(node, t);
    return node;
  }
  function rowOf(row, resume = false) {
    const node = el("section", "mg-row");
    node.dataset.key = row.key;
    const head = el("div", "mg-row-head");
    const heading = el("h2", "mg-row-title");
    const name = el("span", "mg-row-name", row.name);
    if (row.href) {
      const link = el("a", "");
      link.href = row.href;
      link.append(name, icon(GLYPHS.next));
      heading.append(link);
    } else heading.append(name);
    head.append(heading);
    const list = el("div", "mg-row-cards");
    list.append(...row.titles.slice(0, PER_ROW).map((t) => card(t, resume)));
    if (row.titles.length === 0) list.append(el("p", "mg-row-none", "Nothing here yet"));
    node.append(head, list);
    return node;
  }
  function placeholder(name) {
    const node = el("section", "mg-row mg-loading");
    node.append(el("h2", "mg-row-title", name));
    const list = el("div", "mg-row-cards");
    list.append(...Array.from({ length: 6 }, () => el("div", "mg-card")));
    node.append(list);
    return node;
  }
  function createHero() {
    const node = el("section", "mg-hero mg-loading");
    node.setAttribute("aria-label", "Featured");
    const art2 = el("div", "mg-hero-art");
    const lead = el("div", "mg-hero-lead");
    const dots = el("div", "mg-dots");
    node.append(art2, lead, dots);
    const glow = createGlow();
    let titles = [];
    let current2 = -1;
    let touched = false;
    const go4 = (index) => {
      if (index === current2 || !titles[index]) return;
      current2 = index;
      const t = titles[index];
      const old = [...art2.children];
      const next = artwork(t, "mg-hero-slide", "full");
      const arrive = () => {
        if (current2 !== index) return next.remove();
        next.dataset.on = "";
        next.addEventListener("animationend", () => old.forEach((n) => n.remove()), { once: true });
      };
      const image = [...next.querySelectorAll("img")].at(-1);
      image?.addEventListener("load", arrive, { once: true });
      image?.addEventListener("error", arrive, { once: true });
      art2.append(next);
      const text = el("div", "mg-hero-text");
      const facts = el("p", "mg-hero-facts", factsOf(t));
      facts.dataset.kind = t.type === "movie" ? "Movie" : "Show";
      text.append(logo(t, "h1", "mg-hero-logo"), facts, el("p", "mg-hero-story", t.description ?? ""), titleActions(t, "details"));
      const held = [...lead.querySelectorAll("button")].indexOf(document.activeElement);
      lead.replaceChildren(text);
      text.querySelectorAll("button")[held]?.focus({ preventScroll: true });
      [...dots.children].forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === index)));
      if (preference("ambient")) glow.light(artOf(t));
    };
    const timer = window.setInterval(() => {
      const box = node.getBoundingClientRect();
      if (!preference("rotateFeatured") || touched || calm2.matches || document.hidden || !node.offsetParent || box.bottom < box.height / 2) return;
      if (location.hash.startsWith("#/detail") || location.hash.startsWith("#/settings") || node.matches(isTv() ? ":hover" : ":hover, :focus-within")) return;
      go4((current2 + 1) % titles.length);
    }, SLIDE_MS);
    return {
      node,
      glow: glow.node,
      show(next) {
        if (next.length === 0 || titles.length > 0) return;
        titles = next;
        node.classList.remove("mg-loading");
        dots.append(
          ...titles.map((t, i) => {
            const dot = el("button", "mg-dot");
            dot.type = "button";
            dot.setAttribute("aria-label", t.name);
            dot.addEventListener("click", () => {
              touched = true;
              go4(i);
            });
            return dot;
          })
        );
        go4(0);
      },
      stop: () => clearInterval(timer)
    };
  }
  var withArt = (titles) => titles.filter((t) => artOf(t) && t.description).slice(0, SLIDES);
  var year = String((/* @__PURE__ */ new Date()).getFullYear());
  var genres = (type, names) => names.map((g) => [g, () => cinemeta(type, "top", g, g)]);
  var ROWS = {
    movies: [
      ["Trending", () => cinemeta("movie", "top", "Trending")],
      ["New", () => cinemeta("movie", "year", "New", year)],
      ["Featured", () => cinemeta("movie", "imdbRating", "Featured")],
      ...genres("movie", ["Action", "Comedy", "Drama", "Sci-Fi", "Thriller", "Animation", "Documentary"])
    ],
    shows: [
      ["Trending", () => cinemeta("series", "top", "Trending")],
      ["New", () => cinemeta("series", "year", "New", year)],
      ["Featured", () => cinemeta("series", "imdbRating", "Featured")],
      ...genres("series", ["Drama", "Comedy", "Crime", "Sci-Fi", "Mystery", "Animation", "Documentary"])
    ],
    anime: [
      ["Trending", () => cinemeta("series", "top", "Trending", "Anime")],
      ["Movies", () => cinemeta("movie", "top", "Movies", "Anime")],
      ["Featured", () => cinemeta("series", "imdbRating", "Featured", "Anime")]
    ]
  };
  var CATEGORIES = Object.fromEntries(
    ["home", "movies", "shows"].map((tab) => [
      tab,
      ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "History", "Horror", "Mystery", "Romance", "Sci-Fi", "Thriller", "War", "Western"]
    ])
  );
  var genreRows = (tab, genre) => {
    if (tab === "home") {
      return [
        [`${genre} movies`, () => cinemeta("movie", "top", `${genre} movies`, genre)],
        [`${genre} shows`, () => cinemeta("series", "top", `${genre} shows`, genre)],
        [`Featured ${genre} movies`, () => cinemeta("movie", "imdbRating", `Featured ${genre} movies`, genre)],
        [`Featured ${genre} shows`, () => cinemeta("series", "imdbRating", `Featured ${genre} shows`, genre)]
      ];
    }
    const type = tab === "movies" ? "movie" : "series";
    return [
      [`Trending in ${genre}`, () => cinemeta(type, "top", `Trending in ${genre}`, genre)],
      [`Featured in ${genre}`, () => cinemeta(type, "imdbRating", `Featured in ${genre}`, genre)]
    ];
  };
  var loaded = /* @__PURE__ */ new Map();
  function once(key2, load2) {
    let row = loaded.get(key2);
    if (!row) {
      row = load2();
      loaded.set(key2, row);
      row.catch(() => loaded.delete(key2));
    }
    return row;
  }
  function catalogPage(tab, genre, hero, rows2) {
    const pending = /* @__PURE__ */ new Map();
    const near = new IntersectionObserver(
      (entries) => entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        near.unobserve(target);
        pending.get(target)?.();
      }),
      { rootMargin: "600px" }
    );
    (genre || tab === "home" ? genreRows(tab, genre) : ROWS[tab]).forEach(([name, load2], index) => {
      const place = placeholder(name);
      rows2.append(place);
      pending.set(place, async () => {
        try {
          const row = await once(`${tab}/${name}`, load2);
          if (!place.isConnected) return;
          if (index === 0) hero.show(withArt(row.titles));
          if (row.titles.length === 0) place.remove();
          else place.replaceWith(rowOf(row));
        } catch (error) {
          place.remove();
          StremioEnhancedAPI.logger.warn(`${name} did not load: ${error}`);
        }
      });
      near.observe(place);
    });
    return () => near.disconnect();
  }
  function homePage(hero, rows2) {
    const layout = createHomeLayout(rows2);
    const waiting = [placeholder("Trending movies"), placeholder("Trending shows")];
    const more = [placeholder("Loading")];
    layout.show([], waiting);
    let gone = false;
    const show = async () => {
      const [watching, board] = await Promise.all([continueWatching().catch(() => []), boardRows().catch(() => null)]);
      if (gone) return;
      const list = myList(PER_ROW);
      const own = (row, sign, resume = false) => ({
        key: row.key,
        name: row.name,
        empty: row.titles.length === 0,
        sign: JSON.stringify(sign),
        build: () => rowOf(row, resume)
      });
      const seen2 = /* @__PURE__ */ new Map();
      const catalogs = (board?.rows ?? []).map((row) => {
        const count = (seen2.get(row.key) ?? 0) + 1;
        seen2.set(row.key, count);
        return own(count > 1 ? { ...row, key: `${row.key}/${count}` } : row, "");
      });
      layout.show(
        [
          own({ key: "watching", name: "Continue watching", titles: watching }, watching.map((t) => [t.id, t.progress, t.left]), true),
          own({ key: "list", name: "My list", href: "#/library", titles: list }, list.map((t) => t.id)),
          ...catalogs
        ],
        board && !board.loading ? [] : catalogs.length ? more : waiting
      );
      if (!board) return;
      const [movies, shows] = ["movie", "series"].map((type) => withArt(board.rows.find((r) => r.type === type)?.titles ?? []));
      if (movies.length && shows.length) hero.show(shows.flatMap((one, i) => movies[i] ? [movies[i], one] : [one]).slice(0, SLIDES));
      else if (!board.loading) hero.show([...movies, ...shows]);
    };
    let timer = 0;
    const later = () => {
      timer ||= window.setTimeout(() => {
        timer = 0;
        void show();
      }, 120);
    };
    const stops = [
      whenReady(() => {
        void loadBoard();
        later();
      }),
      onState(["board", "ctx", "continue_watching_preview", "library_items"], later)
    ];
    return () => {
      gone = true;
      clearTimeout(timer);
      layout.stop();
      stops.forEach((stop) => stop());
    };
  }
  var refresh = () => {
  };
  var updatePage = () => refresh();
  function mountPages() {
    return watch(byClass("board-content"), (board) => {
      if (!hasClass(board, "board-content")) return;
      const node = el("main", "mg-page");
      board.prepend(node);
      let shown = null;
      let genre = "";
      let stop = () => {
      };
      const show = () => {
        const tab = tabOf() ?? shown ?? "home";
        if (tab === shown) return;
        shown = tab;
        genre = "";
        build2(tab);
      };
      const build2 = (tab) => {
        stop();
        const hero = createHero();
        const names = CATEGORIES[tab];
        if (names) {
          const pick = button(
            genre || "Categories",
            null,
            "plain",
            () => openCategories(names, genre, (name) => {
              genre = name;
              build2(tab);
              node.querySelector(".mg-hero-pick")?.focus({ preventScroll: true });
            })
          );
          pick.classList.add("mg-hero-pick");
          pick.append(icon(GLYPHS.down));
          pick.setAttribute("aria-haspopup", "dialog");
          hero.node.append(pick);
        }
        const rows2 = el("div", "mg-rows");
        node.replaceChildren(hero.glow, hero.node, rows2);
        board.scrollTop = 0;
        const leave = tab === "home" && !genre ? homePage(hero, rows2) : catalogPage(tab, genre, hero, rows2);
        stop = () => {
          hero.stop();
          leave();
        };
      };
      refresh = show;
      show();
      return () => {
        stop();
        node.remove();
        if (refresh === show) refresh = () => {
        };
      };
    });
  }

  // src/plugins/glass-layout/pages.css
  var pages_default = `/* Home, Movies, Shows and Anime. Every value comes from the Refract
   design system (the --ds-* and --mg-* variables). */

/* Our pages stand in for Stremio's own Home. */
[data-mg-bar="side"] [class*="nav-content-container-"]:has(> [class*="board-content-"]),
[data-mg-bar="side"] [class*="nav-content-container-"] > [class*="board-content-"] {
    overflow: visible;
}

[class*="nav-content-container-"] > [class*="board-content-"] > :not(.mg-page) {
    display: none !important;
}

.mg-page {
    position: relative;
    display: block;
    width: 100%;
    min-height: 100%;
    padding: var(--mg-top) 0 max(var(--ds-space-64), var(--floating-nav-clearance, 0px));
    overflow: visible;
    color: var(--ds-color-text-primary);
}

/* ---------- Ambient ---------- */
.mg-glow {
    position: absolute;
    inset: 0 0 auto calc(-1 * var(--mg-side));
    height: min(110vh, calc(var(--mg-top) + var(--mg-hero-height) + var(--ds-space-96) * 2));
    overflow: hidden;
    pointer-events: none;
    opacity: var(--mg-ambient-strength);
}

.mg-glow img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

[data-mg-no-ambient] .mg-glow {
    display: none;
}

/* ---------- The featured card ---------- */
.mg-hero {
    position: relative;
    height: var(--mg-hero-height);
    margin-inline: var(--mg-gutter);
    overflow: hidden;
    border-radius: var(--ds-radius-32);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-hero-art,
.mg-hero-slide,
.mg-hero-slide img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
}

.mg-hero-slide {
    opacity: 0;
}

.mg-hero-slide[data-on] {
    opacity: 1;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-hero-slide img {
    object-fit: cover;
    object-position: 50% 20%;
}

/* Words stand on the artwork's darkened corner in either mode. */
.mg-hero-slide::after {
    content: "";
    position: absolute;
    inset: 0;
    background:
        linear-gradient(80deg, color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent), transparent 62%),
        linear-gradient(transparent 45%, color-mix(in srgb, var(--ds-color-neutral-dark-1) 55%, transparent));
}

.mg-hero-lead {
    position: absolute;
    inset: auto auto 0 0;
    width: min(100%, 46rem);
    padding: var(--ds-space-40);
    overflow: visible;
}

.mg-hero-text {
    overflow: visible;
    animation: mg-hero-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

@keyframes mg-hero-in {
    from {
        opacity: 0;
        transform: translateX(var(--ds-space-24));
    }
}

.mg-hero-logo {
    font: var(--ds-text-headline-md);
}

.mg-hero-logo img {
    display: block;
    max-width: clamp(calc(var(--ds-space-96) * 3), 32vw, calc(var(--ds-space-96) * 6));
    max-height: clamp(var(--ds-space-96), 17vh, calc(var(--ds-space-96) * 2));
    object-fit: contain;
    object-position: 0 100%;
}

.mg-hero-facts {
    margin-top: var(--ds-space-16);
    font: var(--ds-text-title-md);
}

.mg-hero-story {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-block: var(--ds-space-8) var(--ds-space-20);
    font: var(--ds-text-body-lg);
}

.mg-hero .mg-button {
    height: var(--ds-size-control-md);
    padding-inline: var(--ds-space-24);
    font: var(--ds-text-title-md);
}

/* On artwork the glass is dark in either mode. */
.mg-hero .mg-plain {
    border-color: transparent;
    background: color-mix(in srgb, var(--ds-color-white) 22%, transparent);
    color: var(--ds-color-white);
}

.mg-dots {
    position: absolute;
    inset: auto var(--ds-space-24) var(--ds-space-24) auto;
    display: flex;
}

.mg-dot {
    display: grid;
    place-items: center;
    min-width: var(--ds-size-target-pointer);
    height: var(--ds-size-target-pointer);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    cursor: pointer;
}

.mg-dot::before {
    content: "";
    width: var(--ds-space-8);
    height: var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.5;
    transition:
        width var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing),
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-dot[aria-pressed="true"]::before {
    width: var(--ds-space-24);
    margin-inline: var(--ds-space-4);
    opacity: 1;
}

/* ---------- Rows ---------- */
.mg-rows {
    position: relative;
    overflow: visible;
}

.mg-row {
    margin-top: var(--ds-space-32);
    overflow: visible;
    content-visibility: auto;
    contain-intrinsic-size: auto calc(var(--mg-card-width) * 9 / 16 + var(--ds-space-80));
}

.mg-row-title {
    padding-inline: var(--mg-gutter);
    font: var(--ds-text-title-lg);
}

.mg-row-title a {
    font: inherit;
    display: inline-flex;
    align-items: center;
    gap: var(--ds-space-4);
    border-radius: var(--ds-radius-control-sm);
    color: inherit;
}

.mg-row-title svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--ds-color-text-secondary);
    transition: translate var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-row-title a:hover svg {
    translate: var(--ds-space-4) 0;
}

/* The block padding is room for a card to grow and throw its shadow. */
.mg-row-cards {
    display: flex;
    gap: var(--mg-card-gap);
    padding: var(--ds-space-16) var(--mg-gutter) var(--ds-space-32);
    margin-bottom: calc(-1 * var(--ds-space-32));
    overflow: auto hidden;
    overscroll-behavior-x: contain;
    scroll-snap-type: x proximity;
    scroll-padding-inline: var(--mg-gutter);
    scrollbar-width: none;
}

.mg-card {
    position: relative;
    display: block;
    flex: none;
    width: var(--mg-card-width);
    aspect-ratio: 16 / 9;
    overflow: visible;
    border-radius: var(--ds-radius-20);
    scroll-snap-align: start;
    -webkit-touch-callout: none;
}

.mg-card-art {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
    transition: scale var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-card-art > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-card:is(:hover, :focus-visible) .mg-card-art {
    scale: 1.03;
    box-shadow: var(--ds-elevation-overlay);
}

.mg-card:active .mg-card-art {
    scale: var(--ds-motion-scale-press);
}

.mg-card-foot {
    position: absolute;
    inset: auto 0 0;
    display: grid;
    gap: var(--ds-space-8);
    padding: var(--ds-space-48) var(--ds-space-16) var(--ds-space-16);
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
}

.mg-card-logo {
    font: var(--ds-text-title-md);
}

.mg-card-logo img {
    display: block;
    max-width: 66%;
    max-height: calc(var(--mg-card-width) * 0.2);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-card-left {
    font: var(--ds-text-label-md);
}

.mg-progress {
    display: block;
    height: var(--ds-space-4);
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 35%, transparent);
}

.mg-progress::before {
    content: "";
    display: block;
    width: var(--mg-progress);
    height: 100%;
    border-radius: inherit;
    background: var(--ds-color-white);
}

.mg-late {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-late[data-here] {
    opacity: 1;
}

/* ---------- Loading ---------- */
.mg-row.mg-loading .mg-card {
    background: var(--mg-placeholder);
}

@media (prefers-reduced-motion: no-preference) {
    .mg-loading:is(.mg-hero, .mg-sheet-art),
    .mg-row.mg-loading .mg-row-cards {
        animation: mg-wait 1.6s var(--ds-motion-easing-hover) infinite alternate;
    }
}

@keyframes mg-wait {
    to { opacity: 0.55; }
}

/* ---------- Editing Home ---------- */
.mg-row-head {
    position: relative;
    overflow: visible;
}

/* In the gutter, beside the name; there for the mouse that comes near and for the keyboard. */
.mg-row-grip {
    position: absolute;
    top: 50%;
    left: calc(var(--mg-gutter) - var(--ds-size-target-pointer) - var(--ds-space-4));
    display: grid;
    place-items: center;
    width: var(--ds-size-target-pointer);
    height: var(--ds-space-32);
    margin-top: calc(var(--ds-space-32) / -2);
    padding: 0;
    border: 0;
    border-radius: var(--ds-radius-8);
    background: transparent;
    color: var(--ds-color-text-secondary);
    opacity: 0;
    cursor: grab;
    touch-action: none;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-row-grip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-row:hover .mg-row-grip,
.mg-row-grip:focus-visible,
[data-editing] .mg-row-grip {
    opacity: 1;
}

.mg-row-grip:focus-visible,
.mg-row-field:focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-home-edit {
    margin: var(--ds-space-48) auto 0;
    display: flex;
}

/* Said, not shown. */
.mg-spoken {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
}

.mg-row-none {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-md);
}

.mg-rows[data-editing] {
    --mg-card-width: calc(var(--ds-space-96) + var(--ds-space-32));
    --mg-card-gap: var(--ds-space-8);
    padding: var(--ds-space-24) var(--mg-gutter) calc(var(--ds-space-96) * 1.5);
}

[data-editing] > .mg-row {
    position: relative;
    margin-top: var(--ds-space-8);
    padding: var(--ds-space-12) var(--ds-space-16);
    border-radius: var(--ds-radius-24);
    background: var(--mg-sheet-fill);
    content-visibility: visible;
    transform: translateY(var(--mg-shift, 0px));
    transition: transform var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

[data-editing] > .mg-row[data-still],
[data-editing] > .mg-row[data-dragging] {
    transition: none;
}

[data-editing] > .mg-row[data-dragging] {
    z-index: 1;
    background: var(--ds-color-surface-overlay);
    box-shadow: var(--ds-elevation-overlay);
}

[data-editing] .mg-row-head {
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    cursor: grab;
    touch-action: none;
}

[data-editing] [data-dragging] :is(.mg-row-head, .mg-row-grip) {
    cursor: grabbing;
}

[data-editing] .mg-row-grip {
    position: static;
    flex: none;
    margin: 0;
}

[data-editing] .mg-row-title {
    display: none;
}

.mg-row-tools {
    display: flex;
    flex: 1;
    gap: var(--ds-space-16);
    align-items: center;
    justify-content: space-between;
    min-width: 0;
    overflow: visible;
}

.mg-row-field {
    flex: 0 1 calc(var(--ds-space-96) * 4);
    min-width: 0;
    height: var(--ds-space-40);
    padding: 0 var(--ds-space-12);
    border: 0;
    border-radius: var(--ds-radius-12);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-md);
    cursor: text;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-row-field:is(:hover, :focus) {
    background: var(--mg-tint-hover);
}

[data-editing] .mg-row-cards {
    margin: 0;
    padding: var(--ds-space-8) 0 0 var(--ds-space-32);
    overflow: hidden;
}

[data-editing] .mg-card {
    border-radius: var(--ds-radius-12);
}

[data-editing] .mg-card-foot {
    padding: var(--ds-space-8);
}

[data-editing] .mg-card-left {
    display: none;
}

[data-editing] [data-hidden] :is(.mg-row-cards, .mg-row-field) {
    opacity: 0.4;
}

.mg-home-tray {
    position: fixed;
    bottom: max(var(--ds-space-32), var(--floating-nav-clearance, 0px));
    z-index: 800;
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 82%, transparent);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
}
`;

  // src/plugins/glass-layout/palette.css
  var palette_default = `/* The command bar. Every value comes from the Refract design system
   (the --ds-* and --mg-* variables the theme defines). */

.mg-palette-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding-top: calc(var(--ds-space-96) + var(--ds-space-48));
    background: var(--ds-color-overlay-scrim);
    animation: mg-palette-fade var(--ds-motion-duration-modal) var(--ds-motion-easing-enter);
}

.mg-palette {
    width: min(calc(var(--ds-space-96) * 7), calc(100vw - 2 * var(--ds-space-32)));
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-radius: var(--ds-radius-28);
    background: var(--mg-glass-fill-dense);
    backdrop-filter: var(--mg-glass-blur);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    box-shadow: var(--mg-glass-highlight), var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    font-family: var(--ds-font-family-text);
    animation: mg-palette-enter var(--ds-motion-spring-sheet-duration) var(--ds-motion-spring-sheet-easing);
}

@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
    .mg-palette {
        background: var(--ds-color-surface-glass-fallback);
    }
}

.mg-palette-backdrop[data-closing] {
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-short) var(--ds-motion-easing-exit);
}

.mg-palette-field {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ds-space-16);
    height: calc(var(--ds-space-64) + var(--ds-space-8));
    padding-inline: var(--ds-space-24);
    color: var(--mg-accent-text);
}

.mg-palette-lead svg {
    display: block;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-palette-entry {
    position: relative;
    flex: 1;
    min-width: 0;
}

.mg-palette-input,
.mg-palette-ghost {
    box-sizing: border-box;
    width: 100%;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-lg);
    letter-spacing: 0;
}

.mg-palette-input {
    position: relative;
    caret-color: var(--mg-accent-text);
}

/* The rest of the word, waiting to be taken with Tab. */
.mg-palette-ghost {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--ds-color-text-secondary);
    white-space: pre;
}

.mg-palette-ghost span {
    font: inherit;
    visibility: hidden;
}

.mg-palette-input::placeholder {
    color: var(--ds-color-text-secondary);
    opacity: 1;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-palette-input[data-turning]::placeholder {
    opacity: 0;
}

.mg-palette-chips:not([hidden]) {
    display: flex;
    flex: none;
    gap: var(--ds-space-4);
    padding: 0 var(--ds-space-16) var(--ds-space-12);
}

.mg-palette-chip {
    display: grid;
    place-items: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-space-40);
    border: 0;
    border-radius: var(--ds-radius-control);
    background: transparent;
    color: var(--ds-color-text-secondary);
    cursor: pointer;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-palette-chip:hover {
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-primary);
}

.mg-palette-chip svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-palette-list {
    list-style: none;
    margin: 0;
    padding: 0 var(--ds-space-8) var(--ds-space-8);
    border-top: var(--ds-border-width-default) solid var(--mg-tint-hover);
    scrollbar-width: none;
    max-height: min(calc(var(--ds-space-96) * 5), 60vh);
    overflow-y: auto;
}

.mg-palette-section {
    padding: var(--ds-space-12) var(--ds-space-12) var(--ds-space-4);
    font: var(--ds-text-label-sm);
    color: var(--ds-color-text-secondary);
}

.mg-palette-item {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    min-height: var(--ds-size-target-touch);
    padding: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-control);
    cursor: pointer;
}

.mg-palette-item[aria-selected="true"] {
    background: var(--mg-tint-selected);
}

.mg-palette-poster {
    width: var(--ds-space-32);
    aspect-ratio: 2 / 3;
    flex: none;
    border-radius: var(--ds-radius-6);
    object-fit: cover;
    background: var(--mg-tint-hover);
}

.mg-palette-glyph {
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    flex: none;
    display: grid;
    place-items: center;
    border-radius: var(--ds-radius-8);
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-secondary);
}

.mg-palette-glyph svg {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

.mg-palette-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1;
}

.mg-palette-title {
    font: var(--ds-text-title-sm);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-palette-subtitle {
    font: var(--ds-text-body-sm);
    color: var(--ds-color-text-secondary);
}

/* A setting's state, turned from here. */
.mg-palette-switch {
    position: relative;
    flex: none;
    width: var(--ds-space-40);
    height: var(--ds-space-24);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-selected);
    transition: background-color var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-palette-switch::before {
    content: "";
    position: absolute;
    inset: var(--ds-space-2) auto var(--ds-space-2) var(--ds-space-2);
    width: var(--ds-space-20);
    border-radius: inherit;
    background: var(--ds-color-white);
}

.mg-palette-switch[data-on] {
    background: var(--ds-color-decor-switch-on);
}

.mg-palette-switch[data-on]::before {
    left: calc(100% - var(--ds-space-20) - var(--ds-space-2));
}

.mg-palette-state {
    flex: none;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-palette-footer {
    display: flex;
    flex: none;
    justify-content: end;
    gap: var(--ds-space-16);
    padding: var(--ds-space-12) var(--ds-space-20);
    border-top: var(--ds-border-width-default) solid var(--mg-glass-edge);
    font: var(--ds-text-label-sm);
    color: var(--ds-color-text-secondary);
}

.mg-palette-footer kbd {
    font: inherit;
    margin-left: var(--ds-space-8);
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-6);
    background: var(--mg-tint-hover);
}

@keyframes mg-palette-fade {
    from {
        opacity: 0;
    }
}

@keyframes mg-palette-enter {
    from {
        opacity: 0;
        transform: scale(var(--ds-motion-scale-enter-modal));
    }
}

@media (prefers-reduced-motion: reduce) {
    .mg-palette-backdrop,
    .mg-palette {
        animation: none;
    }
}
`;

  // src/plugins/glass-layout/film.ts
  var EVERY_MS = 1600;
  var SCALE = 0.5;
  var STEPS2 = 5;
  var STEP_MS = 50;
  var WIDTH2 = 400;
  var LIVE_WIDTH = 480;
  var CUT_MS = 100;
  var CUT_BACK_MS = 260;
  var LIVE_EVERY_MS = 1e3;
  var host3 = window;
  var post = (message) => (host3.chrome?.webview ?? host3.ipc)?.postMessage(JSON.stringify(message));
  var ask2 = (time) => post({ action: "requestThumbnail", time, maxWidth: WIDTH2 });
  function mountFilm(container, video, showing) {
    const layer2 = el("div", "mg-film");
    layer2.setAttribute("aria-hidden", "true");
    container.querySelector(":scope > [class*='video-layer-']")?.after(layer2);
    if (!layer2.isConnected) container.prepend(layer2);
    const pieces = /* @__PURE__ */ new Map();
    let picture2 = null;
    let fading = 0;
    let asked = -EVERY_MS;
    const paint2 = (canvas, box, strength) => {
      const pen = canvas.getContext("2d");
      if (!pen || !picture2) return;
      const { clientWidth: width, clientHeight: height } = container;
      const fit2 = Math.min(width / picture2.naturalWidth, height / picture2.naturalHeight);
      const w = picture2.naturalWidth * fit2;
      const h = picture2.naturalHeight * fit2;
      pen.globalAlpha = strength;
      if (strength === 1) pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(picture2, ((width - w) / 2 - box.x) * SCALE, ((height - h) / 2 - box.y) * SCALE, w * SCALE, h * SCALE);
    };
    const tell = () => document.dispatchEvent(new CustomEvent("mg-film", { detail: layer2 }));
    const place = () => {
      if (!picture2 || live) return;
      const glass = [...container.querySelectorAll("[data-mg-glass='panel'], [data-mg-glass='tile']"), ...document.querySelectorAll("body > .mg-menu")].filter((g) => !g.closest(".mg-pause") && !g.parentElement?.closest("[data-mg-glass]"));
      const kept3 = new Set(glass);
      for (const [g, canvas] of pieces) {
        if (kept3.has(g)) continue;
        canvas.remove();
        pieces.delete(g);
      }
      const boxes = glass.map((g) => g.getBoundingClientRect());
      let moved = false;
      glass.forEach((g, i) => {
        const box = boxes[i];
        let canvas = pieces.get(g);
        if (!canvas) pieces.set(g, canvas = el("canvas", g.closest(".mg-widgets") ? "mg-film-widget" : ""));
        const at = [box.x, box.y, box.width, box.height].map(Math.round).join(" ");
        if (canvas.dataset.at === at) return;
        canvas.dataset.at = at;
        moved = true;
        canvas.hidden = !box.width;
        if (!box.width) return;
        const [width, height] = [Math.ceil(box.width * SCALE), Math.ceil(box.height * SCALE)];
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
          Object.assign(canvas.style, { width: `${box.width - 2}px`, height: `${box.height - 2}px`, borderRadius: getComputedStyle(g).borderRadius });
        }
        canvas.style.left = `${box.x + 1}px`;
        canvas.style.top = `${box.y + 1}px`;
        paint2(canvas, box, 1);
        if (!canvas.isConnected) layer2.append(canvas);
      });
      if (moved) tell();
    };
    const show = (next) => {
      const first = !picture2;
      picture2 = next;
      clearInterval(fading);
      place();
      if (first) return;
      let left = STEPS2;
      fading = window.setInterval(() => {
        left -= 1;
        for (const [g, canvas] of pieces) if (!canvas.hidden) paint2(canvas, g.getBoundingClientRect(), left ? 1 / (left + 1) : 1);
        tell();
        if (!left) clearInterval(fading);
      }, STEP_MS);
    };
    const theirs = host3.__receiveThumbnailPreview;
    const receive = (frame) => {
      theirs?.(frame);
      const now = video()?.currentTime ?? -1;
      if (!frame?.dataUrl || Math.abs(frame.time - now) > 12 || !showing()) return;
      const next = new Image();
      next.src = frame.dataUrl;
      next.decode().then(() => layer2.isConnected && show(next), () => {
      });
    };
    host3.__receiveThumbnailPreview = receive;
    let live = null;
    let decoding = false;
    const receiveLive = async (jpeg) => {
      if (decoding || !showing()) return;
      decoding = true;
      try {
        const bytes = Uint8Array.from(atob(jpeg), (c) => c.charCodeAt(0));
        const frame = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
        if (layer2.isConnected) {
          if (!live) {
            clearInterval(fading);
            pieces.forEach((canvas) => canvas.remove());
            pieces.clear();
            live = el("canvas", "mg-film-live");
            layer2.append(live);
            document.documentElement.dataset.mgFilm = "live";
          }
          if (live.width !== frame.width || live.height !== frame.height) {
            live.width = frame.width;
            live.height = frame.height;
          }
          live.getContext("2d")?.drawImage(frame, 0, 0);
          tell();
        }
        frame.close();
      } finally {
        decoding = false;
      }
    };
    host3.__receiveLiveFrame = receiveLive;
    const receiveCut = () => {
      if (!live) return;
      for (const glass of container.querySelectorAll("canvas[data-lg-canvas]")) {
        if (glass.nextElementSibling?.matches("[data-mg-glass='panel'], [data-mg-glass='tile']") || glass.closest(".mg-widgets")) continue;
        glass.animate([{ opacity: 0 }, { opacity: 0, offset: CUT_MS / CUT_BACK_MS }, {}], CUT_BACK_MS);
      }
    };
    host3.__receiveLiveCut = receiveCut;
    let askedLive = -LIVE_EVERY_MS;
    const dropLive = () => {
      if (!live) return;
      live.remove();
      live = null;
      tell();
      askedLive = -LIVE_EVERY_MS;
      delete document.documentElement.dataset.mgFilm;
    };
    const timer = window.setInterval(() => {
      if (!showing()) return dropLive();
      if (Date.now() - askedLive >= LIVE_EVERY_MS) {
        askedLive = Date.now();
        post({ action: "requestLiveFrames", maxWidth: LIVE_WIDTH });
      }
      if (live) return;
      place();
      const v = video();
      if (!v || !(v.duration > 0) || Date.now() - asked < EVERY_MS || v.paused && picture2) return;
      asked = Date.now();
      ask2(v.currentTime);
    }, 200);
    return {
      place,
      stop() {
        clearInterval(timer);
        clearInterval(fading);
        if (host3.__receiveLiveFrame === receiveLive) delete host3.__receiveLiveFrame;
        if (host3.__receiveLiveCut === receiveCut) delete host3.__receiveLiveCut;
        delete document.documentElement.dataset.mgFilm;
        if (host3.__receiveThumbnailPreview === receive) host3.__receiveThumbnailPreview = theirs;
        layer2.remove();
      }
    };
  }

  // src/plugins/glass-layout/flash.ts
  var STAY_MS = 1100;
  var calm3 = matchMedia("(prefers-reduced-motion: reduce)");
  function clock2(seconds) {
    const s = Math.max(0, Math.round(seconds));
    const rest = [Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, "0")).join(":");
    return s >= 3600 ? `${Math.floor(s / 3600)}:${rest}` : rest.replace(/^0/, "");
  }
  function createFlash(shown) {
    const node = el("div", "mg-flash");
    node.setAttribute("role", "status");
    const pill = el("div", "mg-flash-pill");
    pill.dataset.mgGlass = "capsule";
    const mark2 = el("span", "mg-flash-mark");
    const big = el("strong", "");
    const small2 = el("span", "mg-flash-small");
    const track2 = el("span", "mg-flash-track");
    const face2 = el("div", "mg-flash-face");
    face2.append(mark2, big, small2, track2);
    pill.append(face2);
    node.append(pill);
    let timer = 0;
    let glyph = "";
    let sum = 0;
    let base = 0;
    const on2 = () => "on" in node.dataset;
    const show = (kind, next, words, rest, push) => {
      if (node.dataset.kind !== kind) node.dataset.kind = kind;
      if (glyph !== next) mark2.replaceChildren(icon(glyph = next));
      big.textContent = words;
      small2.textContent = rest;
      if (push && !calm3.matches) {
        mark2.animate([{ transform: `translateX(${push * 7}px) rotate(${push * 24}deg)` }, { transform: "none" }], { duration: 380, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      }
      node.dataset.on = "";
      shown();
      clearTimeout(timer);
      timer = window.setTimeout(() => delete node.dataset.on, STAY_MS);
    };
    return {
      node,
      skip(by, to, length) {
        if (!on2() || node.dataset.kind !== "skip" || Math.sign(sum) !== Math.sign(by)) {
          sum = 0;
          base = to - by;
        }
        sum += by;
        const at = Math.min(Math.max(base + sum, 0), length);
        track2.style.setProperty("--mg-progress", `${length > 0 ? at / length * 100 : 0}%`);
        show("skip", by < 0 ? GLYPHS.behind : GLYPHS.ahead, `${by < 0 ? "\u2212" : "+"}${Math.abs(sum)} s`, clock2(at), Math.sign(by));
      },
      volume(level, words, muted) {
        track2.style.setProperty("--mg-progress", `${muted ? 0 : level * 100}%`);
        show("volume", muted || level === 0 ? GLYPHS.mute : level < 0.5 ? GLYPHS.soft : GLYPHS.sound, muted ? "Muted" : words, "", 0);
      },
      speed(rate) {
        show("speed", GLYPHS.speed, `${rate}\xD7`, "Speed", 0);
      },
      stop() {
        clearTimeout(timer);
        node.remove();
      }
    };
  }

  // src/plugins/glass-layout/skip.ts
  var SEGMENT_NAMES = { recap: "recap", intro: "intro", outro: "credits" };
  var API = "https://api.introdb.app/segments";
  var KEPT_MS = 7 * 24 * 60 * 60 * 1e3;
  var KEY = "mg-skip:";
  var TIMEOUT_MS = 8e3;
  function read2(answer) {
    return ["recap", "intro", "outro"].flatMap((kind) => {
      const from = Number(answer[kind]?.start_ms ?? NaN) / 1e3;
      const to = Number(answer[kind]?.end_ms ?? NaN) / 1e3;
      return Number.isFinite(from) && Number.isFinite(to) && from >= 0 && to - from >= 2 ? [{ kind, from, to }] : [];
    });
  }
  function remembered(key2) {
    try {
      const { until, segments } = JSON.parse(localStorage.getItem(key2) ?? "null") ?? {};
      if (until > Date.now() && Array.isArray(segments)) return segments;
    } catch {
    }
    localStorage.removeItem(key2);
    return null;
  }
  async function segmentsOf(video) {
    const [, show, season, episode] = video.match(/^(tt\d+):(\d+):(\d+)$/) ?? [];
    if (!show) return [];
    const key2 = KEY + video;
    const known = remembered(key2);
    if (known) return known;
    const response = await fetch(readable(`${API}?imdb_id=${show}&season=${season}&episode=${episode}`), { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok && response.status !== 404) throw new Error(`introdb.app answered ${response.status}`);
    const segments = response.ok ? read2(await response.json()) : [];
    try {
      localStorage.setItem(key2, JSON.stringify({ until: Date.now() + KEPT_MS, segments }));
    } catch {
    }
    return segments;
  }

  // src/plugins/glass-layout/splash.ts
  var LEAST_MS = 700;
  var LEAVE_MS3 = 700;
  var PACE_MS = 5e3;
  function soften(url, onto) {
    const image = new Image();
    image.onload = () => {
      const tiny = el("canvas", "");
      [tiny.width, tiny.height] = [20, 11];
      tiny.getContext("2d")?.drawImage(image, 0, 0, 20, 11);
      [onto.width, onto.height] = [240, 135];
      const pen = onto.getContext("2d");
      if (!pen) return;
      pen.imageSmoothingQuality = "high";
      pen.drawImage(tiny, 0, 0, 240, 135);
      onto.dataset.here = "";
    };
    image.src = url;
  }
  function openSplash(container) {
    const node = el("div", "mg-splash");
    node.setAttribute("role", "status");
    const soft = el("canvas", "mg-splash-soft");
    const face2 = el("div", "mg-splash-face");
    const name = el("div", "mg-splash-logo");
    const line2 = el("p", "mg-splash-line");
    const words = el("p", "mg-splash-words", "Loading");
    face2.append(name, line2, words);
    node.append(soft, face2);
    const bar4 = container.querySelector(`:scope > ${byClass("nav-bar-layer")}`);
    if (bar4) bar4.before(node);
    else container.append(node);
    const since = performance.now();
    let shown = "";
    let filled = 0;
    let left = false;
    const fill = (part) => {
      filled = Math.max(filled, Math.min(part, 1));
      name.style.setProperty("--mg-filled", `${(filled * 100).toFixed(1)}%`);
    };
    return {
      tell(meta, episode) {
        const key2 = `${meta.id}/${episode?.id}`;
        if (shown === key2) return;
        shown = key2;
        const url = small(artOf(meta));
        node.querySelector(".mg-splash-art")?.remove();
        node.prepend(artwork(meta, "mg-splash-art", "full"));
        if (url) soften(url, soft);
        const lit = logo(meta, "span", "mg-splash-lit");
        lit.setAttribute("aria-hidden", "true");
        name.replaceChildren(logo(meta, "span", "mg-splash-dim"), lit);
        line2.textContent = episode ? [episode.season != null && `Season ${episode.season}, episode ${episode.episode}`, episode.title].filter(Boolean).join(" \xB7 ") : meta.releaseInfo ?? "";
      },
      tick() {
        if (left) return;
        const layer2 = container.querySelector(`:scope > ${byClass("buffering-layer")}`);
        const [peers, speed] = [...layer2?.querySelectorAll(byClass("stat")) ?? []].map((n) => parseFloat(n.textContent ?? ""));
        if (peers === void 0) {
          fill(0.95 * (1 - Math.exp((since - performance.now()) / PACE_MS)));
          words.textContent = performance.now() - since > 12e3 ? "Still loading. This source is slow." : "Loading";
          return;
        }
        const clip = [...layer2?.querySelectorAll("img") ?? []].map((i) => i.style.clipPath).find(Boolean);
        const percent = clip ? 100 - parseFloat(clip.split(/\s+/)[1]) : 0;
        fill(percent / 100);
        words.textContent = !peers ? "Finding peers" : [`${Math.round(percent)}%`, `${peers} ${peers === 1 ? "peer" : "peers"}`, speed ? `${speed} MB/s` : ""].filter(Boolean).join(" \xB7 ");
      },
      leave(instant = false) {
        if (left) return;
        left = true;
        if (instant) return node.remove();
        fill(1);
        setTimeout(() => {
          node.dataset.closing = "";
          setTimeout(() => node.remove(), LEAVE_MS3);
        }, Math.max(0, LEAST_MS - (performance.now() - since)));
      }
    };
  }

  // src/plugins/glass-layout/weather.ts
  var KEY2 = "mg-city";
  var KEEP_MS = 30 * 6e4;
  var SKIES = [
    [0, "Clear"],
    [2, "Partly cloudy"],
    [3, "Cloudy"],
    [48, "Fog"],
    [57, "Drizzle"],
    [67, "Rain"],
    [77, "Snow"],
    [82, "Showers"],
    [86, "Snow showers"],
    [99, "Thunderstorm"]
  ];
  var cityNow = () => localStorage.getItem(KEY2) ?? "";
  function setCity(name) {
    if (name.trim()) localStorage.setItem(KEY2, name.trim());
    else localStorage.removeItem(KEY2);
  }
  var kept2 = null;
  var ask3 = async (url, query) => {
    const answer = await fetch(`${url}?${new URLSearchParams(query)}`, { credentials: "omit", referrerPolicy: "no-referrer" });
    if (!answer.ok) throw new Error(`Open-Meteo answered ${answer.status}`);
    return answer.json();
  };
  async function load(city) {
    const place = (await ask3("https://geocoding-api.open-meteo.com/v1/search", { name: city, count: "1" })).results?.[0];
    if (!place) return null;
    const w = await ask3("https://api.open-meteo.com/v1/forecast", {
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      timezone: "auto",
      forecast_days: "1",
      current: "temperature_2m,weather_code",
      daily: "temperature_2m_max,temperature_2m_min",
      temperature_unit: place.country_code === "US" ? "fahrenheit" : "celsius"
    });
    return {
      city: place.name,
      now: Math.round(w.current.temperature_2m),
      high: Math.round(w.daily.temperature_2m_max[0]),
      low: Math.round(w.daily.temperature_2m_min[0]),
      sky: SKIES.find(([code3]) => w.current.weather_code <= code3)?.[1] ?? ""
    };
  }
  function weatherNow() {
    const city = cityNow();
    if (!kept2 || kept2.city !== city || Date.now() - kept2.at > KEEP_MS) {
      const weather = load(city);
      kept2 = { city, at: Date.now(), weather };
      weather.catch(() => kept2 = null);
    }
    return kept2.weather;
  }

  // src/plugins/glass-layout/widgets.ts
  var KEYS = { clock: "widgetClock", ends: "widgetEnds", next: "widgetNext", sleep: "widgetSleep", weather: "widgetWeather" };
  var NAMES = { clock: "Clock", ends: "Time left", next: "Up next", sleep: "Sleep timer", weather: "Weather" };
  var IDS = Object.keys(KEYS);
  var ROW = { clock: [-2, 0], ends: [-1, 0], next: [1, 0], sleep: [2, 0], weather: [0, 1] };
  var STACK = { clock: [-1, -0.5], ends: [-1, 0.5], next: [1, -0.5], sleep: [1, 0.5], weather: [0, 1.13] };
  var ROW_FITS = 1008;
  var TILE = 128;
  var STEP = TILE + 16;
  var MIDDLE = 400;
  var BELOW = 160;
  var PLACES = "mg-widgets";
  var EDGE4 = 16;
  var SNAP = 10;
  var DRAG2 = 6;
  var SLEEP_MIN = [15, 30, 45, 60];
  var ICONS = { sleep: GLYPHS.moon };
  var readPlaces = () => {
    try {
      return JSON.parse(localStorage.getItem(PLACES) ?? "{}");
    } catch {
      return {};
    }
  };
  function mountWidgets(scene) {
    const { container } = scene;
    const layer2 = el("div", "mg-widgets");
    const tiles2 = /* @__PURE__ */ new Map();
    const stops = [];
    let places = readPlaces();
    let arranging = false;
    const home2 = (id) => {
      const spot = (innerWidth >= ROW_FITS ? ROW : STACK)[id];
      if (!spot) return [0, 0];
      const [x, y] = spot;
      return [x && Math.sign(x) * (MIDDLE / 2 + EDGE4 + TILE / 2 + (Math.abs(x) - 1) * STEP), y === 1 || y > 1 ? y * BELOW : y * STEP];
    };
    const put = (node, id, [x, y]) => {
      const sideways = Math.max(0, container.clientWidth / 2 - node.offsetWidth / 2 - EDGE4);
      const upright = Math.max(0, container.clientHeight / 2 - node.offsetHeight / 2 - EDGE4);
      const at = [Math.min(Math.max(x, -sideways), sideways), Math.min(Math.max(y, -upright), upright)];
      node.style.setProperty("--mg-x", `${Math.round(at[0])}px`);
      node.style.setProperty("--mg-y", `${Math.round(at[1])}px`);
      node.dataset.mgAt = at.map(Math.round).join(" ");
      node.dataset.mgWidget = id;
      return at;
    };
    const placeAll = () => {
      for (const [id, node] of tiles2) {
        put(node, id, places[id] ?? home2(id));
        node.toggleAttribute("data-free", !places[id]);
      }
      scene.moved();
    };
    const keep = (id, at) => {
      places[id] = at.map(Math.round);
      tiles2.get(id)?.removeAttribute("data-free");
      localStorage.setItem(PLACES, JSON.stringify(places));
    };
    const spotOf = (node) => (node.dataset.mgAt ?? "0 0").split(" ").map(Number);
    const snapped = (node, [x, y]) => {
      const others = [...tiles2.values()].filter((n) => n !== node);
      const along2 = (value, half, axis) => {
        const lines = [0];
        for (const o of others) {
          const middle2 = spotOf(o)[axis];
          const reach = (axis ? o.offsetHeight : o.offsetWidth) / 2;
          lines.push(middle2, middle2 - reach + half, middle2 + reach - half, middle2 - reach - EDGE4 - half, middle2 + reach + EDGE4 + half);
        }
        const near = lines.reduce((best, line2) => Math.abs(line2 - value) < Math.abs(best - value) ? line2 : best);
        return Math.abs(near - value) <= SNAP ? near : value;
      };
      return [along2(x, node.offsetWidth / 2, 0), along2(y, node.offsetHeight / 2, 1)];
    };
    const draggable = (node, id) => {
      const down = (event) => {
        if (event.button !== 0 || event.target.closest('button, input, [class*="slider-"], [class*="button-container-"]')) return;
        const from = spotOf(node);
        let moved = false;
        let frame = 0;
        let by = [0, 0];
        const follow = () => {
          frame = 0;
          put(node, id, snapped(node, [from[0] + by[0], from[1] + by[1]]));
          scene.moved();
        };
        const move2 = (e) => {
          const [dx, dy] = [e.clientX - event.clientX, e.clientY - event.clientY];
          if (!moved && Math.hypot(dx, dy) < DRAG2) return;
          moved = true;
          node.dataset.mgDragging = "";
          by = [dx, dy];
          frame ||= requestAnimationFrame(follow);
        };
        const up = () => {
          window.removeEventListener("pointermove", move2);
          window.removeEventListener("pointerup", up);
          window.removeEventListener("pointercancel", up);
          delete node.dataset.mgDragging;
          if (frame) {
            cancelAnimationFrame(frame);
            follow();
          }
          if (!moved) return;
          keep(id, spotOf(node));
          const swallow = (e) => {
            e.stopPropagation();
            e.preventDefault();
          };
          window.addEventListener("click", swallow, { capture: true, once: true });
          setTimeout(() => window.removeEventListener("click", swallow, true));
        };
        window.addEventListener("pointermove", move2);
        window.addEventListener("pointerup", up);
        window.addEventListener("pointercancel", up);
      };
      const key2 = (event) => {
        const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
        const step = by[event.key];
        if (!arranging || !step || event.target !== node) return;
        event.preventDefault();
        event.stopPropagation();
        const [x, y] = spotOf(node);
        keep(id, put(node, id, [x + step[0] * EDGE4, y + step[1] * EDGE4]));
        scene.moved();
      };
      node.addEventListener("pointerdown", down);
      node.addEventListener("keydown", key2);
      return () => {
        node.removeEventListener("pointerdown", down);
        node.removeEventListener("keydown", key2);
      };
    };
    let sleepAt = 0;
    let sleepEnd = false;
    let sleepFor = -1;
    const turnSleep = () => {
      sleepFor = sleepFor + 1 > SLEEP_MIN.length ? -1 : sleepFor + 1;
      sleepEnd = sleepFor === SLEEP_MIN.length;
      sleepAt = SLEEP_MIN[sleepFor] ? Date.now() + SLEEP_MIN[sleepFor] * 6e4 : 0;
      draw();
    };
    const rest = () => {
      const f = scene.film();
      return f && f.duration > 0 ? (f.duration - f.currentTime) * 1e3 / (f.playbackRate || 1) : null;
    };
    const clock3 = (at) => new Date(at).toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" });
    const short2 = (at) => new Intl.DateTimeFormat(void 0, { hour: "numeric", minute: "2-digit" }).formatToParts(at).filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
    let sky = { label: "Weather", big: "\u2013", line: "" };
    const faces = {
      clock: () => {
        const today = /* @__PURE__ */ new Date();
        return {
          label: today.toLocaleDateString(void 0, { weekday: "long" }),
          big: String(today.getDate()),
          line: clock3(Date.now()),
          small: today.toLocaleDateString(void 0, { month: "long" })
        };
      },
      ends: () => {
        const left = rest();
        const f = scene.film();
        return left === null || !f ? { label: "Ends at", big: "\u2013", line: "" } : { label: "Ends at", big: short2(Date.now() + left), line: `${minutes(left)} left`, progress: f.currentTime / f.duration * 100 };
      },
      next: () => {
        const { meta, next } = scene.now();
        if (next) {
          return {
            label: "Up next",
            big: next.episode != null ? `E${next.episode}` : "Next",
            line: next.title,
            small: next.season != null ? `Season ${next.season}` : "",
            picture: next.thumbnail,
            act: scene.playNext,
            says: `Play the next episode, ${next.title}`
          };
        }
        const rating = meta?.links?.find((l) => l.category === "imdb")?.name;
        return { label: rating ? "IMDb rating" : "Now playing", big: rating ?? (meta?.releaseInfo ?? "\u2013"), line: meta?.name ?? "", small: meta?.links?.find((l) => l.category === "Genres")?.name };
      },
      sleep: () => ({
        label: "Sleep timer",
        big: sleepAt ? `${Math.max(1, Math.ceil((sleepAt - Date.now()) / 6e4))}` : sleepEnd ? "End" : "Off",
        line: sleepAt ? "minutes to go" : sleepEnd ? "then it pauses" : "Click to set",
        small: sleepAt ? `Pauses at ${clock3(sleepAt)}` : "",
        glyph: ICONS.sleep,
        act: turnSleep,
        says: "Change the sleep timer"
      }),
      weather: () => sky
    };
    const readSky = () => {
      const city = cityNow();
      if (!city) sky = { label: "Weather", big: "\u2013", line: "" };
      else {
        weatherNow().then((w) => {
          sky = w ? { label: w.city, big: `${w.now}\xB0`, line: w.sky, small: `H: ${w.high}\xB0  L: ${w.low}\xB0` } : { label: city, big: "\u2013", line: "City not found" };
          draw();
        }).catch(() => {
          sky = { label: city, big: "\u2013", line: "No weather now" };
          draw();
        });
      }
    };
    const cityField = () => {
      const field = el("input", "mg-tile-city");
      field.placeholder = "Your city";
      field.setAttribute("aria-label", "City for the weather");
      field.value = cityNow();
      for (const type of ["keydown", "keyup", "keypress"]) field.addEventListener(type, (event) => event.stopPropagation());
      field.addEventListener("change", () => {
        setCity(field.value);
        readSky();
        tiles2.get("weather")?.removeAttribute("data-key");
        draw();
      });
      field.addEventListener("keydown", (event) => event.key === "Enter" && field.blur());
      return field;
    };
    const draw = () => {
      for (const [id, node] of tiles2) {
        const face2 = faces[id]();
        const asks = id === "weather" && (arranging || !cityNow());
        const key2 = JSON.stringify([face2.label, face2.big, face2.line, face2.small, face2.picture, Math.round(face2.progress ?? 0), Boolean(face2.act), asks, arranging]);
        if (node.dataset.key === key2) continue;
        if (asks && node.contains(document.activeElement)) continue;
        node.dataset.key = key2;
        const tile = node.firstElementChild;
        const side = el("div", "mg-tile-face");
        const big = el("strong", "mg-tile-big", face2.big);
        if (face2.glyph) big.append(icon(face2.glyph));
        side.append(el("span", "mg-tile-label", face2.label), big);
        if (asks) side.append(cityField());
        else side.append(el("span", "mg-tile-line", face2.line), el("span", "mg-tile-small", face2.small ?? ""));
        if (face2.progress !== void 0) {
          const track2 = el("span", "mg-tile-track");
          track2.style.setProperty("--mg-progress", `${face2.progress}%`);
          side.append(track2);
        }
        if (face2.picture) {
          const shot = el("div", "mg-tile-picture");
          shot.append(picture(face2.picture, ""));
          side.prepend(shot);
        }
        tile.querySelector(".mg-tile-face")?.remove();
        tile.append(side);
        const acts = Boolean(face2.act) && !arranging;
        tile.toggleAttribute("data-acts", acts);
        for (const [name, value] of Object.entries({ role: "button", tabindex: "0", "aria-label": `${face2.says}. ${face2.label}: ${face2.big} ${face2.line}` })) {
          if (acts) tile.setAttribute(name, value);
          else tile.removeAttribute(name);
        }
      }
    };
    const add = (id) => {
      const node = el("div", "mg-spot");
      const tile = el("div", "mg-tile");
      tile.dataset.mgGlass = "tile";
      tile.addEventListener("click", () => !arranging && faces[id]().act?.());
      tile.addEventListener("keydown", (event) => {
        if (arranging || event.target !== tile || event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        event.stopPropagation();
        faces[id]().act?.();
      });
      const remove = button(`Remove ${NAMES[id].toLowerCase()}`, icon("M6 12h12"), "round", () => setPreference(KEYS[id], false));
      remove.classList.add("mg-tile-remove");
      node.append(tile, remove);
      layer2.append(node);
      tiles2.set(id, node);
      stops.push(draggable(node, id));
    };
    const tray = el("div", "mg-tray");
    tray.dataset.mgGlass = "panel";
    const drawTray = () => {
      const off = IDS.filter((id) => !preference(KEYS[id]));
      tray.querySelector(".mg-tray-face")?.remove();
      const face2 = el("div", "mg-tray-face");
      face2.append(
        el("span", "", off.length ? "Drag to move" : "Drag to move. Every widget is on."),
        ...off.map((id) => button(NAMES[id], icon(GLYPHS.plus), "plain", () => setPreference(KEYS[id], true))),
        button(
          preference("widgetsPlaying") ? "Hide while playing" : "Show while playing",
          icon(preference("widgetsPlaying") ? GLYPHS.hide : GLYPHS.eye),
          "plain",
          () => setPreference("widgetsPlaying", !preference("widgetsPlaying"))
        ),
        button("Reset", null, "plain", () => {
          places = {};
          localStorage.removeItem(PLACES);
          placeAll();
        }),
        button("Done", null, "primary", () => arrange(false))
      );
      tray.append(face2);
    };
    const escape = (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      arrange(false);
    };
    const arrange = (on2) => {
      arranging = on2;
      container.toggleAttribute("data-mg-arranging", on2);
      for (const [id, node] of tiles2) {
        if (on2) {
          node.tabIndex = 0;
          node.setAttribute("aria-label", `${NAMES[id]}. Move it with the arrow keys.`);
          node.setAttribute("role", "group");
        } else ["tabindex", "aria-label", "role"].forEach((name) => node.removeAttribute(name));
      }
      if (on2) {
        drawTray();
        layer2.append(tray);
        window.addEventListener("keydown", escape, true);
      } else {
        tray.remove();
        window.removeEventListener("keydown", escape, true);
      }
      draw();
      scene.moved();
    };
    const sync = () => {
      if (!container.isConnected) return;
      for (const id of IDS) {
        const on2 = preference("playerWidgets") && Boolean(preference(KEYS[id]));
        if (on2 && !tiles2.has(id)) add(id);
        else if (!on2 && tiles2.has(id)) {
          tiles2.get(id)?.remove();
          tiles2.delete(id);
        }
      }
      if (tiles2.has("weather")) readSky();
      draw();
      placeAll();
      if (arranging) arrange(true);
    };
    onPreference((key2) => (key2.startsWith("widget") || key2 === "playerWidgets") && sync());
    container.append(layer2);
    for (const type of ["mousedown", "click", "dblclick"]) layer2.addEventListener(type, (event) => event.stopPropagation());
    const resized = new ResizeObserver(placeAll);
    resized.observe(container);
    sync();
    return {
      arrange: () => arrange(!arranging),
      tick() {
        draw();
        const left = rest();
        if (sleepAt && Date.now() >= sleepAt || sleepEnd && left !== null && left < 1500) {
          sleepAt = 0;
          sleepEnd = false;
          sleepFor = -1;
          scene.pause();
        }
      },
      stop() {
        window.removeEventListener("keydown", escape, true);
        resized.disconnect();
        stops.forEach((stop) => stop());
        layer2.remove();
      }
    };
  }

  // src/plugins/glass-layout/player.ts
  var TICK_MS = 250;
  var STEP_S = 10;
  var PAUSE_MS = 900;
  var UNDO_MS = 6e3;
  var ARRIVE_MS = 4e3;
  var PART_OF = [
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
    [/^more-horizontal$/, "options"]
  ];
  var NAMES2 = {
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
    options: "More options"
  };
  var KEYS2 = { play: "Space", next: "\u21E7N", volume: "M", subtitles: "S", audio: "A", episodes: "I" };
  var LOOKS = {
    next: GLYPHS.skip,
    subtitles: GLYPHS.captions,
    audio: GLYPHS.audio,
    episodes: GLYPHS.episodes,
    speed: GLYPHS.speed,
    cast: GLYPHS.cast,
    pip: GLYPHS.pip
  };
  var MENU_GLYPHS = { scale: GLYPHS.scale, cast: GLYPHS.cast, pip: GLYPHS.pip, stats: GLYPHS.stats, options: GLYPHS.settings };
  function iconOf(node) {
    const key2 = Object.keys(node).find((k) => k.startsWith("__reactProps$"));
    const children = key2 ? node[key2]?.children : void 0;
    const found2 = [children].flat(3).find((c) => typeof c?.props?.name === "string");
    return found2?.props?.name ?? "";
  }
  function levelOf(slider) {
    const thumb = slider.querySelector(byClass("thumb"));
    const numbers = (thumb?.style.marginLeft.match(/[\d.]+/g) ?? ["0"]).map(Number);
    return Math.min(1, Math.max(0, numbers.reduce((a, b) => a * b, 1) / 100));
  }
  function mist(t) {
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
  var code = (v) => v?.season != null && v.episode != null ? `S${v.season} E${v.episode}` : "";
  var film3 = () => document.querySelector(`#stremio-shell-bridge-video, ${byClass("player-container")} video`);
  function mountPlayer(container) {
    const stops = [];
    let controls2 = null;
    let state;
    let meta;
    let episode;
    let video = "";
    let segments = [];
    let skipped = /* @__PURE__ */ new Set();
    const part = (name2) => controls2?.querySelector(`[data-mg-part="${name2}"]`) ?? null;
    const usable = (name2) => {
      const node = part(name2);
      return node && !node.classList.contains("disabled") ? node : null;
    };
    const seek = (to) => {
      const f = film3();
      if (f && Number.isFinite(f.duration)) f.currentTime = Math.max(0, Math.min(to, f.duration - 1));
    };
    const step = (by) => {
      const f = film3();
      if (!f) return;
      const to = Math.max(0, Math.min(f.currentTime + by, f.duration || 0));
      flash.skip(by, to, f.duration || 0);
      seek(to);
    };
    const now = el("div", "mg-now");
    const text = el("div", "mg-now-text");
    now.append(text);
    const behind = button(`Back ${STEP_S} seconds`, icon(GLYPHS.behind), "round", () => step(-STEP_S));
    const ahead = button(`Ahead ${STEP_S} seconds`, icon(GLYPHS.ahead), "round", () => step(STEP_S));
    for (const b of [behind, ahead]) b.append(el("span", "mg-ten", String(STEP_S)));
    behind.dataset.mgPart = "behind";
    ahead.dataset.mgPart = "ahead";
    const more = button("More", icon(GLYPHS.more), "round", () => {
      const through = ["scale", "cast", "pip", "stats", "options"].flatMap((name2) => {
        const node = usable(name2);
        if (!node || node.getClientRects().length) return [];
        return [{ label: NAMES2[name2], glyph: MENU_GLYPHS[name2], run: () => node.click() }];
      });
      const on2 = preference("playerWidgets");
      const sources = sourcesHash();
      openMenu(more, [
        ...sources ? [{ label: "Change source", glyph: GLYPHS.sources, run: () => void (location.hash = sources) }] : [],
        ...through,
        ...on2 ? [{ label: "Edit widgets", glyph: GLYPHS.edit, run: () => widgets.arrange() }] : [],
        { label: on2 ? "Hide widgets" : "Show widgets", glyph: GLYPHS.widgets, run: () => setPreference("playerWidgets", !on2) }
      ]);
    });
    more.dataset.mgPart = "more";
    more.setAttribute("aria-haspopup", "menu");
    const sourcesHash = () => {
      const path = state?.selected?.streamRequest?.path;
      return path && meta ? `#/detail/${path.type}/${encodeURIComponent(meta.id)}/${encodeURIComponent(path.id)}` : "";
    };
    const fill = el("span", "mg-level-fill");
    const percent = el("span", "mg-level-value");
    const wear = (node, glyph) => {
      if (!node || !glyph || node.dataset.mgLook === glyph) return;
      node.dataset.mgLook = glyph;
      node.querySelector(":scope > .mg-look")?.remove();
      const look2 = icon(glyph);
      look2.classList.add("mg-look");
      node.append(look2);
    };
    const dress = () => {
      const f = film3();
      wear(part("play"), f?.paused === false ? GLYPHS.pause : GLYPHS.play);
      for (const [name2, glyph] of Object.entries(LOOKS)) wear(part(name2), glyph);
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
    const name = (bar4) => {
      for (const node of bar4.querySelectorAll(byClass("control-bar-button"))) {
        const found2 = PART_OF.find(([pattern]) => pattern.test(iconOf(node)))?.[1];
        if (!found2 || found2 === "level") continue;
        node.dataset.mgPart = found2;
        node.dataset.mgTip = NAMES2[found2];
        node.setAttribute("aria-label", NAMES2[found2]);
        node.removeAttribute("title");
        if (KEYS2[found2]) node.dataset.mgKeys = KEYS2[found2];
      }
      const level = bar4.querySelector(byClass("volume-slider"));
      if (level) level.dataset.mgPart = "level";
      dress();
    };
    const start = () => seek(0);
    const flash = createFlash(() => picture2.place());
    container.append(flash.node);
    stops.push(flash.stop);
    const chips = el("div", "mg-chips");
    const capsules = ["tools", "words"].map((name2) => {
      const node = el("div", "mg-capsule");
      node.dataset.for = name2;
      node.dataset.mgGlass = "capsule";
      return node;
    });
    const showing = () => !screen3 && (!container.className.includes("overlayHidden") || "mgArranging" in container.dataset || container.querySelector("[data-mg-open]") !== null || offer.hasAttribute("data-on") || flash.node.hasAttribute("data-on"));
    const fit2 = () => {
      const groups = { tools: ["pip", "cast"], words: ["subtitles", "audio", "speed", "more"] };
      for (const capsule of capsules) {
        const nodes = groups[capsule.dataset.for].map((name2) => {
          const node = name2 === "more" ? more : part(name2);
          node?.toggleAttribute("data-mg-off", capsule.dataset.for === "tools" && !usable(name2));
          return node;
        });
        const there = nodes.filter((n) => n !== null && !n.hasAttribute("data-mg-off"));
        there.forEach((n, i) => n.style.setProperty("--mg-at", String(i)));
        capsule.hidden = there.length === 0;
        for (const n of [capsule, ...there]) n.style.setProperty("--mg-count", String(there.length));
      }
    };
    const picture2 = mountFilm(container, film3, showing);
    const widgets = mountWidgets({
      container,
      film: film3,
      now: () => ({ meta, next: state?.nextVideo ?? void 0 }),
      playNext: () => usable("next")?.click(),
      pause: () => {
        if (!film3()?.paused) part("play")?.click();
      },
      moved: () => picture2.place()
    });
    stops.push(picture2.stop, widgets.stop);
    const glass = (node, kind) => {
      if (!(node instanceof HTMLElement)) return;
      if ((node.dataset.mgGlass ?? null) === kind) return;
      if (kind) node.dataset.mgGlass = kind;
      else delete node.dataset.mgGlass;
    };
    const lay = () => {
      container.toggleAttribute("data-mg-tiles-wait", !preference("widgetsPlaying"));
      glass(part("level"), "level");
      for (const node of [behind, ahead, part("play")]) glass(node, "orb");
      for (const node of container.querySelectorAll(`${byClass("nav-bar-layer")} ${byClass("player-button")}, ${byClass("nav-bar-layer")} ${byClass("back-button-container")}`)) glass(node, "orb");
      fit2();
      const has = `${Boolean(usable("episodes"))} ${Boolean(usable("next"))}`;
      if (chips.dataset.has !== has) {
        chips.dataset.has = has;
        chips.replaceChildren(
          ...[
            button("From the start", icon(GLYPHS.behind), "plain", start),
            usable("episodes") && button("Episodes", icon(GLYPHS.episodes), "plain", () => usable("episodes")?.click()),
            usable("next") && button("Next episode", icon(GLYPHS.skip, true), "plain", () => usable("next")?.click())
          ].filter((n) => n instanceof HTMLElement)
        );
        for (const chip of chips.children) glass(chip, "orb");
      }
      picture2.place();
    };
    const marks = el("div", "mg-marks");
    const drawMarks = () => {
      const length = film3()?.duration ?? 0;
      const slider = controls2?.querySelector(`${byClass("seek-bar-container")} ${byClass("slider-container")}`);
      if (!slider || !(length > 0) || preference("skipIntro") === "off") return marks.remove();
      const key3 = `${length}|${segments.map((s) => [s.kind, s.from, s.to])}`;
      if (marks.parentElement !== slider) slider.append(marks);
      if (marks.dataset.key === key3) return;
      marks.dataset.key = key3;
      marks.replaceChildren(
        ...segments.filter((s) => s.from < length).map((s) => {
          const mark2 = el("span", "mg-mark");
          mark2.dataset.kind = s.kind;
          mark2.style.left = `${s.from / length * 100}%`;
          mark2.style.width = `${(Math.min(s.to, length) - s.from) / length * 100}%`;
          mark2.append(el("span", "mg-mark-name", SEGMENT_NAMES[s.kind]));
          return mark2;
        })
      );
    };
    const offer = el("div", "mg-skip");
    let offered = null;
    let undone = 0;
    let left = 0;
    const forget = () => {
      if (!undone) return;
      clearTimeout(undone);
      undone = 0;
      showOffer(null);
    };
    const showOffer = (segment, label2 = "", run = () => {
    }) => {
      if (offered === segment) return;
      offered = segment;
      offer.toggleAttribute("data-on", Boolean(segment));
      offer.inert = !segment;
      if (!segment) return;
      const act = button(label2, icon(GLYPHS.skip, true), "plain", () => {
        run();
        showOffer(null);
      });
      act.dataset.mgGlass = "orb";
      offer.replaceChildren(act);
    };
    const checkSegments = (time) => {
      const how = preference("skipIntro");
      if (undone && offered && time >= offered.from && time - offered.to < UNDO_MS / 500 && (time >= offered.to - 2 || Date.now() - left < ARRIVE_MS)) return;
      forget();
      const own = container.querySelector(byClass("intro-outro-popup"));
      const at = how === "off" || own ? void 0 : segments.find((s) => time >= s.from && time < s.to - 1);
      if (!at) return showOffer(null);
      const what = SEGMENT_NAMES[at.kind];
      if (at.kind !== "outro" && how === "auto" && !skipped.has(at)) {
        skipped.add(at);
        left = Date.now();
        seek(at.to);
        showOffer(at, `Skipped the ${what} \xB7 Undo`, () => seek(at.from));
        undone = window.setTimeout(forget, UNDO_MS);
        return;
      }
      const next = at.kind === "outro" ? usable("next") : null;
      showOffer(at, next ? "Next episode" : `Skip ${what}`, () => next ? next.click() : seek(at.to));
    };
    let screen3 = null;
    let dismissed = false;
    const resume = () => {
      closeScreen();
      if (film3()?.paused) part("play")?.click();
    };
    const closeScreen = () => {
      const old = screen3;
      if (!old) return;
      screen3 = null;
      delete container.dataset.mgPaused;
      old.dataset.closing = "";
      setTimeout(() => old.remove(), 420);
    };
    const openScreen = () => {
      const f = film3();
      if (screen3 || !f || !meta) return;
      const node = el("div", "mg-pause");
      node.setAttribute("role", "region");
      node.setAttribute("aria-label", "Paused");
      node.dataset.mgSide = "above";
      const art2 = artwork(meta, "mg-pause-art", "full");
      const glow = createGlow();
      glow.node.className = "mg-pause-glow";
      glow.light(art2.querySelector("img")?.src ?? null);
      const face2 = el("div", "mg-pause-face");
      const pill = el("div", "mg-pause-pill");
      const heading = episode ? el("h1", "mg-pause-title", episode.title) : logo(meta, "h1", "mg-pause-title");
      pill.append(icon(GLYPHS.shows), el("span", "", episode ? [meta.name, code(episode)].filter(Boolean).join(" \xB7 ") : "Paused"));
      const row = el("div", "mg-pause-controls");
      const control = (label2, glyph, run, filled = false) => {
        const b = button(label2, icon(glyph, filled), "round", run);
        b.dataset.mgGlass = "orb";
        if (glyph === GLYPHS.behind || glyph === GLYPHS.ahead) b.append(el("span", "mg-ten", String(STEP_S)));
        return b;
      };
      const through = (which, glyph) => {
        const target = usable(which);
        if (!target || which === "level") return null;
        return control(NAMES2[which], glyph, () => {
          if (which !== "volume") {
            dismissed = true;
            closeScreen();
          }
          target.click();
        });
      };
      const side = (...nodes) => {
        const group2 = el("div", "mg-pause-side");
        group2.append(...nodes.filter((n) => n !== null));
        return group2;
      };
      const play3 = control("Play", GLYPHS.play, resume, true);
      play3.classList.add("mg-pause-play");
      play3.dataset.mgKeys = "Space";
      row.append(
        side(through("episodes", GLYPHS.episodes), through("subtitles", GLYPHS.captions)),
        side(control(`Back ${STEP_S} seconds`, GLYPHS.behind, () => step(-STEP_S)), play3, control(`Ahead ${STEP_S} seconds`, GLYPHS.ahead, () => step(STEP_S))),
        side(through("next", GLYPHS.skip), through("volume", GLYPHS.sound))
      );
      const note = el("p", "mg-pause-note");
      const line2 = el("div", "mg-pause-line");
      face2.append(pill, heading, row, line2, note);
      const look2 = button("Show the picture", icon(GLYPHS.picture), "round", () => {
        dismissed = true;
        closeScreen();
      });
      look2.classList.add("mg-pause-look");
      look2.dataset.mgGlass = "orb";
      look2.dataset.mgSide = "below";
      node.append(glow.node, art2, mist(meta), face2, look2);
      node.addEventListener("click", (event) => {
        event.stopPropagation();
        if (!(event.target instanceof Element && event.target.closest("button"))) resume();
      });
      container.append(node);
      container.dataset.mgPaused = "";
      screen3 = node;
      drawRest();
    };
    const drawRest = () => {
      const f = film3();
      const note = screen3?.querySelector(".mg-pause-note");
      const line2 = screen3?.querySelector(".mg-pause-line");
      if (!f || !note || !line2 || !(f.duration > 0)) return;
      const rest = Math.max(0, f.duration - f.currentTime);
      const ends = new Date(Date.now() + rest * 1e3 / (f.playbackRate || 1)).toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" });
      const words = `${minutes(rest * 1e3)} left`;
      if (note.firstChild?.textContent !== words) note.replaceChildren(el("strong", "", words), el("span", "", `Ends at ${ends} if you go on now.`));
      line2.style.setProperty("--mg-progress", `${f.currentTime / f.duration * 100}%`);
    };
    let jump = { long: STEP_S, short: 3 };
    void playerJumps().then((found2) => jump = found2, () => {
    });
    let rate = 1;
    const key2 = (event) => {
      const f = film3();
      if (event.metaKey || event.ctrlKey || event.altKey || !f || !(f.duration > 0) || busy()) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, [contenteditable]")) return;
      const by = event.shiftKey ? jump.short : jump.long;
      if (event.key === "ArrowLeft") flash.skip(-by, f.currentTime - by, f.duration);
      else if (event.key === "ArrowRight") flash.skip(by, f.currentTime + by, f.duration);
      else if (event.key === "ArrowUp" || event.key === "ArrowDown" || event.key.toLowerCase() === "m") {
        setTimeout(() => {
          dress();
          const level = part("level");
          if (level) flash.volume(levelOf(level), percent.textContent ?? "", film3()?.muted ?? false);
        }, 60);
      }
    };
    window.addEventListener("keydown", key2, true);
    const paced = () => {
      const now2 = film3()?.playbackRate ?? 1;
      if (now2 === rate) return;
      rate = now2;
      flash.speed(now2);
    };
    container.addEventListener("ratechange", paced, true);
    stops.push(
      () => window.removeEventListener("keydown", key2, true),
      () => container.removeEventListener("ratechange", paced, true)
    );
    const busy = () => "mgArranging" in container.dataset || Boolean(
      container.querySelector(`${byClass("menu-layer")}:not(${byClass("next-video-popup-container")}), ${byClass("side-drawer")}:not(${byClass("side-drawer-button")}):not(${byClass("side-drawer-button-layer")})`) || document.querySelector(".mg-menu, .mg-palette, .mg-intro")
    );
    const read3 = async () => {
      state = await playing().catch(() => void 0);
      const item = state?.metaItem;
      meta = item?.type === "Ready" ? item.content : void 0;
      const id = state?.selected?.streamRequest?.path.id ?? "";
      episode = meta?.type === "series" ? meta.videos?.find((v) => v.id === id) : void 0;
      const key3 = JSON.stringify([meta?.id, id]);
      if (now.dataset.key !== key3) {
        now.dataset.key = key3;
        const title = meta?.name ?? state?.title ?? "";
        text.replaceChildren(el("strong", "", title), el("span", "", episode ? [code(episode), episode.title].filter(Boolean).join(" \xB7 ") : meta?.releaseInfo ?? ""));
      }
      if (meta) splash?.tell(meta, episode);
      if (id === video) return;
      video = id;
      segments = [];
      skipped = /* @__PURE__ */ new Set();
      dismissed = false;
      closeScreen();
      try {
        const found2 = await segmentsOf(id);
        if (video === id) segments = found2;
      } catch (error) {
        StremioEnhancedAPI.logger.warn(`No skip times: ${error}`);
      }
    };
    stops.push(onState(["player"], () => void read3()));
    void read3();
    let splash = null;
    let last = -1;
    let moved = false;
    let pausedFor = 0;
    const tick = () => {
      const f = film3();
      const waiting = !(f && f.duration > 0);
      container.toggleAttribute("data-mg-waiting", waiting);
      const failed = container.querySelector(`:scope > ${byClass("error-layer")}`) !== null;
      if (waiting && !failed && !splash) {
        splash = openSplash(container);
        if (meta) splash.tell(meta, episode);
      }
      splash?.tick();
      if (splash && (failed || !waiting && !container.querySelector(`:scope > ${byClass("buffering-layer")}`))) {
        splash.leave(failed);
        splash = null;
      }
      if (!f || !(f.duration > 0)) return;
      container.toggleAttribute("data-mg-still", f.paused);
      dress();
      const time = f.currentTime;
      if (!f.paused && time !== last && last >= 0) moved = true;
      checkSegments(time);
      drawMarks();
      widgets.tick();
      const resting = f.paused && moved && !busy() && !f.ended && f.duration - time > 1;
      pausedFor = resting ? pausedFor + TICK_MS : 0;
      if (!f.paused) dismissed = false;
      if (!resting) closeScreen();
      else if (!dismissed && preference("pauseScreen") && pausedFor >= PAUSE_MS) openScreen();
      if (screen3) drawRest();
      last = time;
    };
    const timer = window.setInterval(tick, TICK_MS);
    onPreference(() => {
      if (!container.isConnected) return;
      drawMarks();
      lay();
    });
    tick();
    stops.push(watch(`${byClass("player-container")} > ${byClass("menu-layer")}`, (menu) => glass(menu, "panel")));
    stops.push(watch(`${byClass("player-container")} > ${byClass("side-drawer-layer")}`, (drawer) => glass(drawer, "panel")));
    container.append(offer);
    offer.inert = true;
    stops.push(
      watch(`${byClass("player-container")} ${byClass("control-bar-container")}`, (bar4) => {
        controls2 = bar4;
        bar4.dataset.mgSide = "above";
        name(bar4);
        bar4.append(...capsules, now, behind, ahead, more, chips);
        lay();
        const changes = new MutationObserver((records) => {
          if (records.every((r) => [...r.addedNodes, ...r.removedNodes].every((n) => !(n instanceof HTMLElement) || n.matches("canvas, [class^='mg-']")))) return;
          name(bar4);
          lay();
        });
        changes.observe(bar4, { childList: true, subtree: true });
        const levels = new MutationObserver(dress);
        const level = part("level");
        if (level) levels.observe(level, { subtree: true, attributes: true, attributeFilter: ["style"] });
        return () => {
          changes.disconnect();
          levels.disconnect();
          [...capsules, now, behind, ahead, more, chips].forEach((n) => n.remove());
          if (controls2 === bar4) controls2 = null;
        };
      })
    );
    return () => {
      clearInterval(timer);
      clearTimeout(undone);
      stops.forEach((stop) => stop());
      splash?.leave(true);
      [offer, marks, screen3].forEach((n) => n?.remove());
    };
  }
  var mountPlayers = () => watch(`${byClass("player-container")}:has(${byClass("control-bar-container")})`, mountPlayer);

  // src/plugins/glass-layout/player.css
  var player_default = `/* The player: its controls over the picture, what a key just did, the loading
 * screen, Stremio's menus and drawer, widgets and the pause screen. Every value
 * comes from the Refract design system. */

/* ---------- The controls ----------
 * Stremio's buttons and seek bar, each sent to its place over the picture. */
[class*="player-container-"] [class*="control-bar-layer-"][class]::before {
    content: none;
}

[class*="control-bar-container-"] > [class*="control-bar-buttons-container-"],
[class*="control-bar-container-"] [class*="control-bar-buttons-menu-container-"][class] {
    display: contents;
}

[class*="control-bar-container-"] :is([class*="spacing-"], [class*="control-bar-buttons-menu-button-"]),
[class*="control-bar-container-"] :is([data-mg-part="scale"], [data-mg-part="stats"], [data-mg-part="options"]) {
    display: none !important;
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class] {
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round)[class]:not([data-mg-glass]):hover {
    background: color-mix(in srgb, var(--ds-color-white) 14%, transparent);
}

[class*="control-bar-container-"] :is([class*="control-bar-button-"], .mg-round):not([data-mg-glass]):active {
    scale: var(--ds-motion-scale-press);
}

[class*="control-bar-container-"] [class*="control-bar-button-"][class] > svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: inherit;
}

/* Glass that is not live, or not there yet, is a tint. */
[class*="player-container-"] [data-mg-glass]:not([data-lg-entered]),
[class*="player-container-"] [data-mg-glass][data-lg-fallback] {
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 62%, transparent);
}

[class*="player-container-"] [data-mg-glass][data-lg-entered]:not([data-lg-fallback])[class] {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
}

/* Clear glass over a bright film: the symbols and words on it bring their own shade. */
:is([class*="control-bar-container-"], [class*="player-container-"] [data-mg-glass]:not([data-mg-glass="panel"], [data-mg-glass="tile"])) svg {
    filter: drop-shadow(0 0 var(--ds-space-2) var(--ds-color-shadow-key));
}

[class*="player-container-"] [data-mg-glass]:not([data-mg-glass="panel"], [data-mg-glass="tile"]) {
    text-shadow: 0 0 var(--ds-space-4) var(--ds-color-shadow-key);
}

/* The film again, under each piece of glass. */
.mg-film,
.mg-widgets {
    position: absolute;
    inset: 0;
    overflow: visible;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-film .mg-film-live {
    inset: 0;
    width: 100%;
    height: 100%;
}

.mg-film canvas {
    position: absolute;
    /* For the glass, which reads it all the same; the eye gets the film itself. */
    clip-path: inset(50%);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

/* Asked to keep out of the way of the film, the widgets wait for a pause. */
[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-widgets,
[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-film .mg-film-widget {
    opacity: 0;
}

[data-mg-tiles-wait]:not([data-mg-still], [data-mg-arranging]) > .mg-widgets * {
    pointer-events: none;
}

html:not([class*="active-slider-within-"]) [class*="overlayHidden-"]:not([data-mg-paused], [data-mg-arranging], :has([data-mg-open])) > :is(.mg-film, .mg-widgets) {
    opacity: 0;
}

html:not([class*="active-slider-within-"]) [class*="overlayHidden-"]:not([data-mg-paused], [data-mg-arranging], :has([data-mg-open])) > .mg-widgets * {
    pointer-events: none;
}

/* A menu lies outside the player, so Stremio takes the pointer for gone: its controls stay while it is open. */
[class*="overlayHidden-"]:has([data-mg-open]) > [class*="control-bar-layer-"] {
    opacity: 1 !important;
}

[class*="player-container-"][data-mg-waiting] > :is([class*="control-bar-layer-"], .mg-film, .mg-widgets)[class] {
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
}

[class*="player-container-"][data-mg-waiting] > :is([class*="control-bar-layer-"], .mg-widgets) * {
    pointer-events: none !important;
}

[data-mg-paused] > .mg-film {
    display: none;
}

[data-mg-paused] > .mg-widgets {
    z-index: 5;
}

/* Stremio's buttons in the player's own icons. */
[class*="control-bar-container-"] [data-mg-look] > svg:not(.mg-look) {
    display: none;
}

/* ---------- Volume ----------
 * Stremio's slider, unseen, over a glass capsule that fills up; its button is the speaker in it. */
[class*="control-bar-container-"] [data-mg-part="level"][class] {
    display: block !important;
    width: calc(var(--ds-space-96) + var(--ds-space-16));
    height: var(--ds-space-32);
    margin: 0;
    border-radius: var(--ds-radius-full);
}

[data-mg-part="level"] > [class*="layer-"] {
    opacity: 0;
}

.mg-level-fill {
    position: absolute;
    inset-block: var(--ds-space-2);
    left: var(--ds-space-2);
    width: max(var(--ds-space-32) - 2 * var(--ds-space-2), var(--mg-level, 0) * 100% - 2 * var(--ds-space-2));
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 26%, transparent);
    pointer-events: none;
}

/* The Glass Engine draws the fill as a lens. */
[data-lg-entered]:not([data-lg-fallback]) > .mg-level-fill {
    visibility: hidden;
}

.mg-level-value {
    position: absolute;
    inset-block: 0;
    left: calc(var(--ds-space-32) + var(--ds-space-2));
    display: grid;
    align-items: center;
    font: var(--ds-text-label-lg);
    font-variant-numeric: tabular-nums;
    pointer-events: none;
}

[class*="control-bar-container-"] [data-mg-part="volume"][class] {
    z-index: 2;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
}

[class*="control-bar-container-"] [data-mg-part="volume"][class]:not([data-mg-glass]):hover {
    background: transparent;
}

[class*="control-bar-container-"] [data-mg-part="volume"][class] > svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="track-"]:not([class*="track-before-"], [class*="track-after-"]) {
    background: var(--ds-color-white);
    opacity: 0.28;
}

[class*="control-bar-container-"] .mg-round svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

/* How many seconds, inside the arrow. */
.mg-ten {
    position: absolute;
    inset: var(--ds-space-2) 0 0;
    display: grid;
    place-items: center;
    font: var(--ds-text-label-sm);
    pointer-events: none;
}

[class*="player-container-"] :is(.mg-round, [data-mg-part]):has(> .mg-ten) svg {
    width: calc(var(--ds-size-icon-lg) + var(--ds-space-12));
    height: calc(var(--ds-size-icon-lg) + var(--ds-space-12));
}

/* The episodes button opens the same drawer. */
[class*="player-container-"] > [class*="side-drawer-button-layer-"] {
    display: none;
}

/* What is loaded ahead, under what has been played. */
[class*="control-bar-container-"] [class*="seek-bar-container-"] [class*="track-before-"] {
    background: color-mix(in srgb, var(--ds-color-white) 30%, transparent);
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="track-after-"][class] {
    background: var(--ds-color-white);
}

/* Held, the handle lifts into a lens (Glass Engine) and its face gives way. */
[class*="control-bar-container-"] [class*="slider-container-"] [class*="thumb-"][class] {
    overflow: visible;
    background: color-mix(in srgb, var(--ds-color-white) calc((1 - var(--mg-lift, 0)) * 100%), transparent);
    transform: translateX(-50%);
}

[class*="control-bar-container-"] [class*="slider-container-"] > [class*="layer-"] {
    overflow: visible;
}

/* The handle passes over the marks. */
[class*="control-bar-container-"] [class*="slider-container-"] > [class*="layer-"]:has(> [class*="thumb-"]) {
    z-index: 4;
}

[class*="control-bar-container-"] [class*="slider-container-"] [class*="thumb-"][class]::after {
    content: none;
    box-shadow: none;
}

[class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
    --track-size: var(--ds-space-6);
    --thumb-size: var(--ds-space-20);
    z-index: 1;
    overflow: visible;
}

[class*="control-bar-container-"] [class*="seek-bar-container-"][class*="seek-bar-container-"] [class*="label-"][class] {
    width: auto;
    min-width: 0;
    padding: 0;
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
    font-variant-numeric: tabular-nums;
    opacity: 1;
}

.mg-now-text {
    min-width: 0;
}

.mg-now-text :is(strong, span) {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-now-text strong {
    font: var(--ds-text-headline-sm);
}

.mg-now-text span {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
}

/* ---------- The card ---------- */
.mg-spot {
    position: absolute;
    top: 50%;
    right: auto;
    bottom: auto;
    left: 50%;
    translate: calc(-50% + var(--mg-x, 0px)) calc(-50% + var(--mg-y, 0px));
    touch-action: none;
}


/* ---------- Widgets ---------- */
.mg-spot {
    overflow: visible;
    pointer-events: auto;
}

/* Paused, the title takes the middle, so what was never moved makes way for it. */
[data-mg-paused] .mg-spot[data-free] {
    top: 24%;
}

.mg-tile {
    position: relative;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) + var(--ds-space-32));
    aspect-ratio: 1;
    overflow: visible;
    border-radius: var(--ds-radius-28);
    color: var(--ds-color-white);
    cursor: grab;
}

.mg-tile[data-acts] {
    cursor: pointer;
}

.mg-tile:focus-visible,
.mg-spot:focus-visible {
    border-radius: var(--ds-radius-28);
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

[data-mg-dragging][class] {
    z-index: 1;
    cursor: grabbing;
}

.mg-tile-face {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: var(--ds-space-12) var(--ds-space-16);
    overflow: hidden;
    border-radius: inherit;
}

.mg-tile-face > span {
    position: relative;
    flex: none;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-tile-label {
    font: var(--ds-text-label-md);
    color: color-mix(in srgb, var(--ds-color-white) 80%, transparent);
}

.mg-tile-big {
    position: relative;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    margin-bottom: auto;
    font: var(--ds-text-display-md);
    font-size: calc(var(--ds-space-24) + var(--ds-space-4));
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.mg-tile-big svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-tile-line {
    font: var(--ds-text-title-sm);
}

.mg-tile-small {
    font: var(--ds-text-body-sm);
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

.mg-tile-track {
    height: var(--ds-space-4);
    margin-top: var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

/* The next episode's picture, fading in from the right so the words stay clear. */
.mg-tile-picture {
    position: absolute;
    inset: 0;
    opacity: 0.55;
    -webkit-mask-image: linear-gradient(200deg, var(--ds-color-neutral-dark-1), transparent 72%);
    mask-image: linear-gradient(200deg, var(--ds-color-neutral-dark-1), transparent 72%);
}

.mg-tile-picture img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-tile-city {
    width: 100%;
    height: var(--ds-space-32);
    padding: 0 var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-8);
    background: color-mix(in srgb, var(--ds-color-white) 18%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
}

.mg-tile-city::placeholder {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

.mg-spot .mg-tile-remove {
    position: absolute;
    top: calc(-1 * var(--ds-space-8));
    left: calc(-1 * var(--ds-space-8));
    z-index: 2;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    background: var(--ds-color-neutral-dark-5);
    color: var(--ds-color-white);
}

[class*="player-container-"]:not([data-mg-arranging]) .mg-tile-remove {
    display: none;
}

[data-mg-arranging] > .mg-widgets {
    z-index: 5;
    pointer-events: auto;
}

[data-mg-arranging] [class*="control-bar-layer-"][class] {
    z-index: 6;
    opacity: 1;
}


.mg-tray {
    position: absolute;
    bottom: var(--ds-space-32);
    left: 50%;
    width: max-content;
    max-width: calc(100% - 2 * var(--ds-space-32));
    overflow: visible;
    border-radius: calc(var(--ds-radius-24) + var(--ds-space-8));
    translate: -50% 0;
    color: var(--ds-color-white);
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-tray-face {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-8);
    align-items: center;
    justify-content: center;
    padding: var(--ds-space-12);
    font: var(--ds-text-body-md);
}

.mg-tray-face > span {
    padding-inline: var(--ds-space-12);
    font: inherit;
}

.mg-tray .mg-plain {
    border-color: transparent;
    background: color-mix(in srgb, var(--ds-color-white) 16%, transparent);
    color: var(--ds-color-white);
}

/* ---------- Where the controls stand ---------- */
[class*="player-container-"] {
    --mg-side: var(--ds-space-40);
    --mg-slot: var(--ds-size-target-touch);
}

[class*="player-container-"] [class*="control-bar-container-"][class] {
    position: absolute;
    inset: 0;
    display: block;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: 0;
    background: linear-gradient(color-mix(in srgb, var(--ds-color-neutral-dark-1) 42%, transparent), transparent 22%, transparent 58%, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
    box-shadow: none;
    color: var(--ds-color-white);
    pointer-events: none;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part], .mg-chips, [class*="seek-bar-container-"]) {
    pointer-events: auto;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part], .mg-capsule)[class] {
    position: absolute;
}

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part][class*="disabled"] {
    opacity: 0.4;
}

[class*="control-bar-container-"] [data-mg-part] {
    z-index: 1;
}

.mg-capsule {
    z-index: 0;
    box-sizing: border-box;
    height: var(--ds-space-48);
    border-radius: var(--ds-radius-full);
}

[class*="player-container-"] :is(.mg-capsule[data-for="tools"], [data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="volume"], [data-mg-part="level"]) {
    top: var(--ds-space-24);
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    margin-block: calc((var(--ds-space-48) - var(--mg-slot)) / 2);
}

/* As wide as the buttons in it (--mg-count, player.ts); one alone sits in a circle. */
.mg-capsule {
    width: calc(var(--mg-slot) * var(--mg-count, 1) + 2 * var(--ds-space-8));
}

.mg-capsule[style*="--mg-count: 1"] {
    width: var(--ds-space-48);
}

.mg-capsule[data-for="tools"] {
    left: calc(var(--mg-side) + var(--ds-space-64));
}

[class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"]) {
    left: calc(var(--mg-side) + var(--ds-space-64) + var(--ds-space-8) + var(--mg-slot) * var(--mg-at, 0));
}

[class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"])[style*="--mg-count: 1"] {
    left: calc(var(--mg-side) + var(--ds-space-64) + (var(--ds-space-48) - var(--mg-slot)) / 2);
}

[class*="control-bar-container-"] :is([data-mg-off], .mg-capsule[hidden])[class] {
    display: none;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="volume"], [data-mg-part="level"])[class] { height: var(--ds-space-48); }
[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="level"][class] { right: calc(var(--mg-side) + var(--ds-space-64)); width: calc(var(--ds-space-96) + var(--ds-space-64)); }
[class*="player-container-"] [data-mg-part="volume"] { right: calc(var(--mg-side) + var(--ds-space-96) * 2 - var(--ds-space-6)); }
[class*="player-container-"] .mg-level-value { left: var(--ds-space-48); }
[class*="player-container-"] .mg-level-fill { width: max(var(--ds-space-48) - 2 * var(--ds-space-2), var(--mg-level, 0) * 100% - 2 * var(--ds-space-2)); }

[class*="player-container-"] :is([data-mg-part="behind"], [data-mg-part="play"], [data-mg-part="ahead"]) {
    top: 50%;
    left: 50%;
    translate: -50% -50%;
}

[class*="player-container-"] [class*="control-bar-container-"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class] {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
}

[class*="player-container-"] :is([data-mg-part="behind"], [data-mg-part="ahead"])[class]:has(> .mg-ten) svg {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

[class*="player-container-"] [data-mg-part="behind"] { margin-left: calc(-1 * (var(--ds-space-96) + var(--ds-space-40))); }
[class*="player-container-"] [data-mg-part="ahead"] { margin-left: calc(var(--ds-space-96) + var(--ds-space-40)); }

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] {
    width: var(--ds-space-96);
    height: var(--ds-space-96);
}

[class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] > svg {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
}

[class*="player-container-"] :is([data-mg-part="next"], [data-mg-part="episodes"]) {
    display: none !important;
}

[class*="player-container-"] .mg-now {
    position: absolute;
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
    left: var(--mg-side);
    width: 50%;
}

[class*="player-container-"] .mg-now-text {
    display: flex;
    flex-direction: column-reverse;
}

.mg-capsule[data-for="words"],
[class*="player-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    bottom: calc(var(--ds-space-96) + var(--ds-space-40));
}

.mg-capsule[data-for="words"] {
    right: var(--mg-side);
}

[class*="player-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"]) {
    right: calc(var(--mg-side) + var(--ds-space-8) + var(--mg-slot) * (var(--mg-count, 4) - 1 - var(--mg-at, 0)));
}

[class*="player-container-"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
    position: absolute;
    right: var(--mg-side);
    bottom: calc(var(--ds-space-96) - var(--ds-space-4));
    left: var(--mg-side);
    height: var(--ds-space-24);
    margin: 0;
}

.mg-chips {
    position: absolute;
    bottom: var(--ds-space-32);
    left: var(--ds-space-40);
    display: flex;
    gap: var(--ds-space-12);
    overflow: visible;
}

.mg-chips .mg-button {
    height: var(--ds-size-target-touch);
    border-color: transparent;
    color: var(--ds-color-white);
}

/* Back and full screen, in either. */
[class*="player-container-"] [class*="nav-bar-layer-"] [data-mg-glass][class] {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    margin: var(--ds-space-12) var(--ds-space-20);
    border-radius: var(--ds-radius-full);
    opacity: 1;
}

/* ---------- Intros, recaps and credits ---------- */
.mg-marks {
    position: absolute;
    inset: 0;
    z-index: 3;
    overflow: visible;
    pointer-events: none;
}

.mg-mark {
    position: absolute;
    top: calc(50% - var(--ds-space-8) / 2);
    height: var(--ds-space-8);
    min-width: var(--ds-space-4);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-warning-dark-9);
}

.mg-mark[data-kind="recap"] {
    background: var(--ds-color-decor-wash-teal);
}

.mg-mark[data-kind="outro"] {
    background: var(--ds-color-decor-wash-cool);
}

.mg-mark-name {
    position: absolute;
    bottom: calc(100% + var(--ds-space-2));
    left: 50%;
    translate: -50% 0;
    padding-inline: var(--ds-space-6);
    border-radius: var(--ds-radius-6);
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-mark-name::first-letter {
    text-transform: uppercase;
}

[class*="slider-wrapper-"]:hover .mg-mark-name {
    opacity: 1;
}

.mg-skip {
    position: absolute;
    right: var(--ds-space-40);
    bottom: calc(var(--ds-space-96) * 2 + var(--ds-space-16));
    z-index: 2;
    overflow: visible;
    opacity: 0;
    transform: translateY(var(--ds-space-12));
    pointer-events: none;
    transition:
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

/* A menu opens in the same corner. */
[class*="player-container-"]:has([class*="menu-layer-"]) > .mg-skip {
    visibility: hidden;
}

.mg-skip[data-on] {
    opacity: 1;
    transform: none;
    pointer-events: auto;
}

.mg-skip .mg-button {
    height: var(--ds-space-48);
    border-color: color-mix(in srgb, var(--ds-color-white) 32%, transparent);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 84%, transparent);
    color: var(--ds-color-white);
}

.mg-skip .mg-button:hover {
    background: var(--ds-color-neutral-dark-5);
}

/* ---------- What a key just did ---------- */
[class*="volume-change-indicator-"][class] {
    display: none;
}

.mg-flash {
    position: absolute;
    top: var(--ds-space-32);
    left: 50%;
    z-index: 3;
    overflow: visible;
    translate: -50% 0;
    opacity: 0;
    transform: translateY(calc(-1 * var(--ds-space-24))) scale(var(--ds-motion-scale-enter));
    pointer-events: none;
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-flash[data-on] {
    opacity: 1;
    transform: none;
}

.mg-flash-pill {
    position: relative;
    overflow: visible;
    border-radius: var(--ds-radius-full);
    color: var(--ds-color-white);
}

.mg-flash-face {
    position: relative;
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    height: var(--ds-space-48);
    padding-inline: var(--ds-space-16) var(--ds-space-20);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
}

.mg-flash-mark {
    display: grid;
    place-items: center;
}

.mg-flash-mark svg {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
}

.mg-flash strong {
    min-width: var(--ds-space-48);
    font: var(--ds-text-title-md);
}

.mg-flash-small {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
}

.mg-flash-small:empty,
.mg-flash[data-kind="speed"] .mg-flash-track {
    display: none;
}

.mg-flash-track {
    width: var(--ds-space-96);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

/* ---------- Until the film starts ---------- */
[class*="player-container-"]:has(> .mg-splash) > :is([class*="background-layer-"], [class*="buffering-layer-"]) {
    visibility: hidden;
}

.mg-splash {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    text-align: center;
}

.mg-splash > :is(.mg-splash-art, .mg-splash-soft),
.mg-splash-art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-splash-art {
    opacity: 0.8;
    animation:
        mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover),
        mg-splash-near 14s var(--ds-motion-easing-enter) both;
}

/* The picture sinks into its own colours. */
.mg-splash-soft {
    opacity: 0;
}

.mg-splash-soft[data-here] {
    opacity: 0.86;
    animation: mg-splash-sink 1.8s var(--ds-motion-easing-hover) both; /* od-ignore: a slow, illustrative move behind the logo */
}

.mg-splash::after {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(color-mix(in srgb, var(--ds-color-neutral-dark-1) 30%, transparent), color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent));
}

.mg-splash-face {
    position: relative;
    z-index: 1;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-12);
    width: min(80%, calc(var(--ds-space-96) * 6));
    overflow: visible;
    animation: mg-page-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

.mg-splash-logo {
    display: grid;
    justify-items: center;
    margin-bottom: var(--ds-space-12);
    font: var(--ds-text-display-lg);
    letter-spacing: -0.035em;
}

.mg-splash-logo > * {
    grid-area: 1 / 1;
    font: inherit;
}

.mg-splash-logo img {
    display: block;
    max-width: min(100%, calc(var(--ds-space-96) * 4.5));
    max-height: calc(var(--ds-space-96) * 1.6);
    object-fit: contain;
}

.mg-splash-dim {
    opacity: 0.24;
}

/* The light runs in with a soft edge. */
@property --mg-filled {
    syntax: "<percentage>";
    inherits: true;
    initial-value: 0%;
}

.mg-splash-logo {
    transition: --mg-filled var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-splash-lit {
    -webkit-mask-image: linear-gradient(to right, var(--ds-color-neutral-dark-1) calc(var(--mg-filled) * 1.15 - 15%), transparent calc(var(--mg-filled) * 1.15));
    mask-image: linear-gradient(to right, var(--ds-color-neutral-dark-1) calc(var(--mg-filled) * 1.15 - 15%), transparent calc(var(--mg-filled) * 1.15));
}

.mg-splash-line {
    font: var(--ds-text-title-sm);
    text-wrap: balance;
}

.mg-splash-words {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    font: var(--ds-text-body-md);
    font-variant-numeric: tabular-nums;
}

.mg-splash[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover) forwards;
}

.mg-splash[data-closing] .mg-splash-face {
    transform: scale(1.06);
    opacity: 0;
    transition:
        transform var(--ds-motion-duration-reveal) var(--ds-motion-easing-enter),
        opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

@keyframes mg-splash-near {
    from { transform: scale(1.08); }
}

@keyframes mg-splash-sink {
    from { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
    .mg-splash :is(.mg-splash-art, .mg-splash-soft, .mg-splash-face),
    .mg-splash > * {
        animation: none;
    }

    .mg-flash:not([data-on]) {
        transform: none;
    }
}

/* ---------- Panels over the film ----------
 * Stremio's own menus, the next episode and the drawer, on the same glass as the controls. */
[class*="player-container-"] > :is([class*="menu-layer-"], [class*="side-drawer-layer-"])[class] {
    --mg-soft: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
    --mg-tint: color-mix(in srgb, var(--ds-color-white) 12%, transparent);
    --mg-tint-strong: color-mix(in srgb, var(--ds-color-white) 20%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-body-md);
}

[class*="player-container-"] > [class*="menu-layer-"][class] {
    right: var(--mg-side);
    max-height: calc(100% - var(--ds-space-96) * 3);
    overflow: hidden;
    border-radius: var(--ds-radius-28);
    transform-origin: 100% 100%;
    animation: mg-panel-in var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

@keyframes mg-panel-in {
    from {
        opacity: 0;
        transform: translateY(var(--ds-space-12)) scale(var(--ds-motion-scale-enter));
    }
}

/* The next episode */
[class*="next-video-popup-container-"][class][class] {
    display: flex;
    gap: var(--ds-space-16);
    align-items: stretch;
    width: calc(var(--ds-space-96) * 5);
    max-width: calc(100% - 2 * var(--mg-side));
    min-height: 0;
    padding: var(--ds-space-12);
}

[class*="next-video-popup-container-"][class] [class*="poster-container-"] {
    position: relative;
    flex: none;
    width: calc(var(--ds-space-96) * 1.9);
    aspect-ratio: 16 / 9;
    align-self: center;
    overflow: hidden;
    border-radius: var(--ds-radius-16);
    background: var(--mg-tint);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ds-space-12);
    justify-content: center;
    min-width: 0;
    padding-right: var(--ds-space-4);
    overflow: visible;
}

[class*="next-video-popup-container-"][class] [class*="details-container-"] {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ds-space-2);
    padding: 0;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="details-container-"] > [class],
[class*="next-video-popup-container-"][class] [class*="details-container-"] [class*="label-"] {
    display: block;
    max-height: none;
    overflow: hidden;
    color: var(--mg-soft);
    font: var(--ds-text-label-md);
    text-overflow: ellipsis;
    white-space: nowrap;
}

[class*="next-video-popup-container-"][class] [class*="details-container-"] [class*="label-"] {
    display: inline;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="details-container-"] > [class*="title-"][class] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    color: var(--ds-color-white);
    font: var(--ds-text-title-md);
    white-space: normal;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] {
    display: flex;
    flex-direction: row-reverse;
    gap: var(--ds-space-8);
    justify-content: flex-end;
    padding: 0;
    overflow: visible;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class] {
    flex: none;
    gap: var(--ds-space-6);
    height: var(--ds-space-40);
    padding: 0 var(--ds-space-16);
    border: 0;
    border-radius: var(--ds-radius-full);
    outline-offset: calc(-1 * var(--ds-focus-ring-width));
    background: var(--mg-tint);
    opacity: 1;
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:hover {
    background: var(--mg-tint-strong);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:active {
    scale: var(--ds-motion-scale-press);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="button-container-"] :is([class*="label-"], [class*="icon-"]) {
    display: block;
    max-height: none;
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    opacity: 1;
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="dismiss-"][class] [class*="icon-"] {
    display: none;
}

/* Stremio puts the focus on it, which is no reason to look different. */
[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="play-button-"][class][class]:is(*, :hover, :focus) {
    background: var(--ds-color-white);
}

[class*="next-video-popup-container-"][class] [class*="buttons-container-"] [class*="button-container-"][class]:focus:not(:focus-visible) {
    outline: none;
}

[class*="next-video-popup-container-"][class] [class*="info-container-"] [class*="buttons-container-"] [class*="play-button-"][class][class] :is([class*="label-"], [class*="icon-"]) {
    color: var(--ds-color-neutral-dark-1);
}

/* Episodes */
[class*="player-container-"] > [class*="side-drawer-layer-"][class] {
    box-sizing: border-box;
    top: var(--ds-space-20);
    right: var(--ds-space-20);
    bottom: var(--ds-space-20);
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-16);
    width: min(calc(var(--ds-space-96) * 4.4), calc(100% - 2 * var(--ds-space-20)));
    height: auto;
    margin: 0;
    padding: var(--ds-space-24) 0 0;
    overflow: hidden;
    border-radius: var(--ds-radius-32);
    transition:
        transform var(--ds-motion-spring-sheet-duration) var(--ds-motion-spring-sheet-easing),
        opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[class*="side-drawer-layer-"][class] [class*="info-"][class*="meta-preview-"] {
    flex: none;
    padding: 0 var(--ds-space-80) 0 var(--ds-space-24);
}

[class*="side-drawer-layer-"][class] [class*="meta-preview-"] [class*="body-"] {
    display: grid;
    gap: var(--ds-space-8);
    justify-items: start;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="meta-preview-"] [class*="logo-"] {
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: var(--ds-space-64);
    margin: 0;
    object-fit: contain;
    object-position: 0 50%;
}

[class*="side-drawer-layer-"][class] [class*="facts-"] {
    display: flex;
    gap: var(--ds-space-12);
    justify-content: flex-start;
    margin: 0;
    padding: 0;
    color: var(--mg-soft);
}

[class*="side-drawer-layer-"][class] [class*="fact-"] {
    padding: 0;
    color: inherit;
    font: var(--ds-text-label-lg);
}

/* What it is about is on the title's own page; here the episodes need the room. */
[class*="side-drawer-layer-"][class]:has([class*="videos-"]) [class*="meta-preview-"] [class*="description-"] {
    display: none;
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"] {
    top: var(--ds-space-20);
    right: var(--ds-space-20);
    display: grid;
    place-items: center;
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"]:hover {
    background: var(--mg-tint-strong);
}

[class*="side-drawer-layer-"][class] > [class*="close-button-"] [class*="icon-"] {
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--ds-color-white);
    opacity: 1;
}

[class*="side-drawer-layer-"][class] > [class*="seasons-bar-"] {
    display: flex;
    flex: none;
    gap: var(--ds-space-8);
    max-width: none;
    margin: 0;
    padding: 0 var(--ds-space-24);
    overflow: visible;
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] [class*="step-"][class] {
    width: var(--ds-size-target-touch);
    height: var(--ds-size-target-touch);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] > [class*="multiselect-menu-"] {
    position: relative;
    flex: 1;
    height: var(--ds-size-target-touch);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="seasons-bar-"] > [class*="multiselect-menu-"] > [class*="button-"] {
    height: 100%;
    padding-inline: var(--ds-space-20) var(--ds-space-16);
    border-radius: inherit;
    background: transparent;
    font: var(--ds-text-title-sm);
}

[class*="side-drawer-layer-"][class] [class*="multiselect-menu-"] > [role="listbox"] {
    padding: var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-24);
    background: var(--ds-color-neutral-dark-4);
    box-shadow: var(--ds-elevation-overlay);
}

[class*="side-drawer-layer-"][class] > [class*="videos-"] {
    flex: 1;
    min-height: 0;
    padding: var(--ds-space-12) var(--ds-space-12) var(--ds-space-32);
    scrollbar-width: none;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="row-"] {
    margin: 0;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="button-container-"] {
    display: flex;
    gap: var(--ds-space-16);
    align-items: center;
    padding: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-20);
    background: transparent;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="button-container-"]:hover {
    background: var(--mg-tint);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="video-"][class*="selected-"][class] {
    background: var(--mg-tint-strong);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="thumbnail-"]:not([class*="thumbnail-empty"]) {
    flex: none;
    width: calc(var(--ds-space-96) * 1.4);
    border-radius: var(--ds-radius-12);
}

/* The one that is on */
[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="selected-"] [class*="thumbnail-"]:not([class*="thumbnail-empty"])::after {
    content: "Playing";
    position: absolute;
    inset: auto auto var(--ds-space-6) var(--ds-space-6);
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    font: var(--ds-text-label-sm);
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="info-"] {
    display: grid;
    flex: 1;
    gap: var(--ds-space-2);
    min-width: 0;
    padding: 0;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="info-"] > [class*="title-"] {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    overflow: hidden;
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
    white-space: normal;
}

[class*="side-drawer-layer-"][class] [class*="videos-"] [class*="meta-"] {
    color: var(--mg-soft);
    font: var(--ds-text-body-sm);
    opacity: 1;
}

/* Subtitles */
[class*="subtitles-menu-container-"][class][class] {
    display: grid;
    grid-template-columns: calc(var(--ds-space-96) * 2.1) calc(var(--ds-space-96) * 2.5) calc(var(--ds-space-96) * 2.6);
    height: min(calc(var(--ds-space-96) * 4.4), calc(100% - var(--ds-space-96) * 3));
    padding: var(--ds-space-8);
}

[class*="subtitles-menu-container-"][class] > * {
    width: auto;
    min-width: 0;
    background: transparent;
}

[class*="subtitles-menu-container-"][class] > * + * {
    border-left: var(--ds-border-width-default) solid var(--mg-tint);
}

[class*="subtitles-menu-container-"][class] :is([class*="languages-header-"], [class*="variants-header-"], [class*="settings-header-"]) {
    padding: var(--ds-space-12) var(--ds-space-20) var(--ds-space-8);
    color: var(--mg-soft);
    font: var(--ds-text-label-lg);
}

[class*="subtitles-menu-container-"][class] :is([class*="languages-list-"], [class*="variants-list-"], [class*="settings-list-"]) {
    padding: 0 var(--ds-space-8) var(--ds-space-8);
    scrollbar-width: none;
}

[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"])[class] {
    position: relative;
    height: auto;
    min-height: var(--ds-size-target-touch);
    margin: 0;
    padding: var(--ds-space-8) var(--ds-space-12) var(--ds-space-8) var(--ds-space-40);
    border-radius: var(--ds-radius-16);
    background: transparent;
    font: var(--ds-text-body-md);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"])[class]:is(:hover, :focus-visible) {
    background: var(--mg-tint);
}

[class*="subtitles-menu-container-"][class] :is([class*="language-label-"], [class*="variant-label-"], [class*="variant-title-"]) {
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
}

[class*="subtitles-menu-container-"][class] :is([class*="variant-origin-"], [class*="variant-source-"]) {
    color: var(--mg-soft);
    font: var(--ds-text-body-sm);
}

/* Stremio's dot becomes a tick, before the name. */
[class*="subtitles-menu-container-"][class] :is([class*="language-option-"], [class*="variant-option-"]) > [class*="icon-"][class] {
    position: absolute;
    top: 50%;
    left: var(--ds-space-12);
    width: var(--ds-space-6);
    height: var(--ds-space-12);
    margin: 0;
    border: solid var(--ds-color-white);
    border-width: 0 var(--ds-space-2) var(--ds-space-2) 0;
    border-radius: 0;
    background: transparent;
    transform: translateY(-62%) rotate(42deg);
}

/* Steppers, wherever a player menu has them */
[class*="player-container-"] > [class*="menu-layer-"] [class*="stepper-"][class] {
    margin: 0;
}

[class*="player-container-"] > [class*="menu-layer-"] [class*="stepper-"] > [class*="header-"] {
    padding: 0 var(--ds-space-8);
    color: var(--mg-soft);
    font: var(--ds-text-label-md);
}

/* Speed */
[class*="speed-menu-container-"][class][class] {
    width: calc(var(--ds-space-96) * 4);
    padding: var(--ds-space-8);
}

[class*="speed-menu-container-"][class] > [class*="title-"] {
    padding: var(--ds-space-12) var(--ds-space-12) 0;
    color: var(--mg-soft);
    font: var(--ds-text-label-lg);
    text-align: left;
}

[class*="speed-menu-container-"][class] [class*="main-container-"] {
    padding: 0;
}

[class*="speed-menu-container-"][class] [class*="top-container-"] {
    align-items: stretch;
    padding: 0 var(--ds-space-12) var(--ds-space-8);
    overflow: visible;
}

[class*="speed-menu-container-"][class] [class*="speed-title-"] {
    color: var(--ds-color-white);
    font: var(--ds-text-headline-md);
    font-variant-numeric: tabular-nums;
    text-align: left;
}

[class*="speed-menu-container-"][class] [class*="slider-container-"] [class*="track-"] {
    background: var(--ds-color-white);
}

[class*="speed-menu-container-"][class] [class*="slider-container-"] [class*="track-"]:not([class*="track-after-"], [class*="track-before-"]) {
    opacity: 0.28;
}

[class*="speed-menu-container-"][class] [class*="options-container-"] {
    display: flex;
    flex-wrap: nowrap;
    gap: 0;
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint);
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class] {
    flex: 1;
    display: grid;
    place-items: center;
    height: var(--ds-space-32);
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
    font-variant-numeric: tabular-nums;
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class]:hover {
    background: var(--mg-tint);
}

[class*="speed-menu-container-"][class] [class*="speed-button-"][class*="active-"][class] {
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
}

@media (prefers-reduced-motion: reduce) {
    [class*="player-container-"] > [class*="menu-layer-"][class] {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }
}

/* ---------- Around it ---------- */
/* The bar names what is playing. */
[class*="player-container-"] [class*="nav-bar-layer-"] [class*="title-"] {
    visibility: hidden;
}

[class*="player-container-"] > [class*="menu-layer-"][class*="layer-"][class] {
    bottom: calc(var(--ds-space-96) * 2 + var(--ds-space-8));
}

/* ---------- The pause screen ----------
 * The artwork, steeped in its own colour and lost in mist towards the foot. */
.mg-pause {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: grid;
    align-items: end;
    justify-items: center;
    overflow: hidden;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
    text-align: center;
    animation: mg-fade var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-pause[data-closing] {
    pointer-events: none;
    animation: mg-fade-out var(--ds-motion-duration-toast) var(--ds-motion-easing-hover) forwards;
}

[data-mg-paused] > :is([class*="control-bar-layer-"], .mg-skip) {
    visibility: hidden;
}

.mg-pause > :is(.mg-pause-art, .mg-pause-mist, .mg-pause-glow) {
    position: absolute;
    inset: 0;
}

.mg-pause :is(.mg-pause-art, .mg-pause-glow) img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-pause-art {
    animation: mg-settle calc(var(--ds-motion-duration-reveal) * 2) var(--ds-motion-easing-enter);
}

/* One colour over all of it: the artwork's own. */
.mg-pause > .mg-pause-glow {
    z-index: 1;
    mix-blend-mode: color;
    opacity: 0.72;
}

.mg-pause > .mg-pause-mist {
    z-index: 1;
    width: 100%;
    height: 100%;
}

.mg-pause-face {
    position: relative;
    z-index: 2;
    display: grid;
    justify-items: center;
    gap: var(--ds-space-24);
    width: min(100% - 2 * var(--ds-space-32), calc(var(--ds-space-96) * 9));
    padding-bottom: 9vh;
    overflow: visible;
    animation: mg-page-in var(--ds-motion-spring-spatial-slow-duration) var(--ds-motion-spring-spatial-slow-easing);
}

.mg-pause-pill {
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    padding: var(--ds-space-8) var(--ds-space-16);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 22%, transparent);
    font: var(--ds-text-title-sm);
}

.mg-pause-pill span {
    font: inherit;
}

.mg-pause-pill svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
}

.mg-pause-title {
    max-width: calc(var(--ds-space-96) * 8);
    font: var(--ds-text-display-lg);
    letter-spacing: -0.035em;
    text-wrap: balance;
}

.mg-pause-title img {
    display: block;
    max-width: min(100%, calc(var(--ds-space-96) * 5));
    max-height: calc(var(--ds-space-96) * 1.6);
    object-fit: contain;
}

.mg-pause-controls {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: var(--ds-space-40);
    align-items: center;
    overflow: visible;
}

.mg-pause-side {
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    overflow: visible;
}

.mg-pause-side:first-child {
    justify-content: end;
}

.mg-pause .mg-round {
    width: var(--ds-space-48);
    height: var(--ds-space-48);
    border: 0;
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    color: var(--ds-color-white);
}

.mg-pause .mg-round:hover {
    background: color-mix(in srgb, var(--ds-color-white) 16%, transparent);
}

.mg-pause .mg-round svg {
    width: calc(var(--ds-size-icon-lg) + var(--ds-space-2));
    height: calc(var(--ds-size-icon-lg) + var(--ds-space-2));
}

.mg-pause .mg-pause-play {
    width: var(--ds-space-64);
    height: var(--ds-space-64);
}

.mg-pause .mg-pause-play svg {
    width: var(--ds-space-40);
    height: var(--ds-space-40);
}

.mg-pause .mg-pause-look {
    position: absolute;
    top: var(--ds-space-24);
    right: var(--ds-space-24);
    z-index: 2;
}

.mg-pause-line {
    width: min(100%, calc(var(--ds-space-96) * 4));
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: linear-gradient(to right, var(--ds-color-white) var(--mg-progress, 0%), color-mix(in srgb, var(--ds-color-white) 28%, transparent) 0);
}

.mg-pause-note {
    display: grid;
    font: var(--ds-text-body-md);
}

.mg-pause-note strong {
    font: var(--ds-text-title-sm);
}

.mg-pause-note span {
    color: color-mix(in srgb, var(--ds-color-white) 74%, transparent);
}

@keyframes mg-settle {
    from { transform: scale(1.06); }
}

/* A picture in a corner: only what moves the film. */
@media (max-height: 400px) {
    .mg-chips,
    .mg-spot,
    .mg-capsule[data-for],
    [class*="control-bar-container-"] :is([data-mg-part="subtitles"], [data-mg-part="audio"], [data-mg-part="speed"], [data-mg-part="more"], [data-mg-part="pip"], [data-mg-part="cast"], [data-mg-part="level"], [data-mg-part="volume"])[class] {
        display: none !important;
    }

    [class*="player-container-"] .mg-now {
        bottom: var(--ds-space-64);
        width: 70%;
    }

    [class*="player-container-"] [class*="control-bar-container-"] > [class*="seek-bar-container-"][class] {
        bottom: var(--ds-space-24);
    }

    [class*="player-container-"] [class*="control-bar-container-"] [data-mg-part="play"][class] {
        width: var(--ds-space-64);
        height: var(--ds-space-64);
    }
}

/* No room beside the card. */
@media (max-width: 880px) {
    .mg-spot,
    .mg-capsule[data-for="tools"],
    [class*="player-container-"] :is([data-mg-part="pip"], [data-mg-part="cast"]) {
        display: none !important;
    }
}

@media (prefers-reduced-motion: reduce) {
    .mg-pause :is(.mg-pause-art, .mg-pause-face),
    .mg-pause-art,
    .mg-pause-face {
        animation: none;
    }
}
`;

  // src/plugins/glass-layout/quick-look.ts
  var HOLD_MS2 = 420;
  var SLOP_PX = 8;
  var close = null;
  function open2(t, from) {
    close?.(true);
    const returnFocus = document.activeElement;
    const veil = el("div", "mg-peek-veil");
    const panel = el("div", "mg-peek");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", t.name);
    const art2 = el("img", "mg-peek-art");
    art2.alt = "";
    art2.addEventListener("error", () => art2.remove());
    const url = artOf(t);
    if (url) art2.src = url;
    const body = el("div", "mg-peek-body");
    body.append(el("h2", "mg-peek-title", t.name), el("p", "mg-peek-facts", factsOf(t)), el("p", "mg-peek-text", t.description ?? ""), titleActions(t, "list", () => close?.(true)));
    panel.append(art2, body);
    veil.append(panel);
    document.body.append(veil);
    const start = from.getBoundingClientRect();
    const end = panel.getBoundingClientRect();
    panel.style.setProperty("--mg-from-x", `${start.x + start.width / 2 - end.x - end.width / 2}px`);
    panel.style.setProperty("--mg-from-y", `${start.y + start.height / 2 - end.y - end.height / 2}px`);
    panel.style.setProperty("--mg-from-scale", String(Math.min(start.width / end.width, 1)));
    veil.dataset.open = "";
    const key2 = (event) => {
      if (event.key === "Escape" || event.key === " " && !event.target.closest(".mg-peek button")) close?.();
      else if (event.key === "Tab") {
        const stops = [...panel.querySelectorAll("button")];
        const at = stops.indexOf(document.activeElement);
        stops[(at + (event.shiftKey ? stops.length - 1 : 1)) % stops.length]?.focus();
      } else return event.stopPropagation();
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", key2, true);
    veil.addEventListener("click", (event) => {
      if (event.target === veil) close?.();
    });
    panel.querySelector("button")?.focus({ preventScroll: true });
    close = (instant = false) => {
      close = null;
      window.removeEventListener("keydown", key2, true);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
      if (instant) return veil.remove();
      delete veil.dataset.open;
      veil.dataset.closing = "";
      panel.addEventListener("animationend", () => veil.remove(), { once: true });
      if (panel.getAnimations().length === 0) veil.remove();
    };
  }
  function mountQuickLook() {
    let timer = 0;
    let at = { x: 0, y: 0 };
    const cancel = () => clearTimeout(timer);
    const down = (event) => {
      cancel();
      const item = event.button === 0 && event.target instanceof Element && !event.target.closest("button") ? event.target.closest(TITLE) : null;
      const t = item && titleOf(item);
      if (!item || !t) return;
      at = { x: event.clientX, y: event.clientY };
      timer = window.setTimeout(() => {
        const swallow = (e) => {
          e.preventDefault();
          e.stopImmediatePropagation();
        };
        window.addEventListener("click", swallow, true);
        const done = () => {
          window.removeEventListener("pointerup", done, true);
          window.removeEventListener("pointercancel", done, true);
          setTimeout(() => window.removeEventListener("click", swallow, true));
        };
        window.addEventListener("pointerup", done, true);
        window.addEventListener("pointercancel", done, true);
        open2(t, item);
      }, HOLD_MS2);
    };
    const move2 = (event) => {
      if (Math.hypot(event.clientX - at.x, event.clientY - at.y) > SLOP_PX) cancel();
    };
    const drag = (event) => {
      if (event.target instanceof Element && event.target.closest(TITLE)) event.preventDefault();
    };
    const key2 = (event) => {
      if (event.key !== " " || event.repeat || close || !(event.target instanceof Element)) return;
      const item = event.target.closest(TITLE);
      const t = item && titleOf(item);
      if (!item || !t) return;
      event.preventDefault();
      event.stopPropagation();
      open2(t, item);
    };
    const leave = () => close?.(true);
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("pointermove", move2, { capture: true, passive: true });
    document.addEventListener("pointerup", cancel, true);
    document.addEventListener("pointercancel", cancel, true);
    document.addEventListener("dragstart", drag, true);
    window.addEventListener("keydown", key2, true);
    window.addEventListener("hashchange", leave);
    return () => {
      cancel();
      leave();
      document.removeEventListener("pointerdown", down, true);
      document.removeEventListener("pointermove", move2, { capture: true });
      document.removeEventListener("pointerup", cancel, true);
      document.removeEventListener("pointercancel", cancel, true);
      document.removeEventListener("dragstart", drag, true);
      window.removeEventListener("keydown", key2, true);
      window.removeEventListener("hashchange", leave);
    };
  }

  // src/plugins/glass-layout/settings-sheet.ts
  var LEAVE_MS4 = 260;
  var root2 = document.documentElement;
  var leaving = false;
  function closeSettings() {
    if (leaving) return;
    leaving = true;
    root2.dataset.mgLeaving = "";
    setTimeout(() => {
      location.hash = pageBehind();
      setTimeout(() => {
        leaving = false;
        delete root2.dataset.mgLeaving;
      }, 120);
    }, LEAVE_MS4);
  }
  function group(name) {
    const node = el("section", "mg-choices");
    const card2 = el("div", "mg-choices-card");
    for (const p of PREFERENCES.filter((one) => one.group === name)) {
      const line2 = el("div", "mg-choice-row");
      const words = el("div", "mg-choice-text");
      words.append(el("span", "", p.label), el("p", "", p.description));
      const now = preference(p.key);
      if (p.options) {
        line2.classList.add("mg-choice-shown");
        line2.append(words, choicePreview(p, now, (value) => setPreference(p.key, value)));
      } else {
        const shown = switchPreview(p.key, now);
        const flip = (on2) => {
          shown.toggleAttribute("data-on", on2);
          setPreference(p.key, on2);
        };
        line2.append(shown, words, toggle(p.label, now, flip));
      }
      card2.append(line2);
    }
    node.append(el("h2", "mg-choices-title", name), card2);
    return node;
  }
  function look() {
    const node = el("div", "mg-choices-all");
    const draw = () => node.replaceChildren(...["Appearance", "Titles", "Player", "Player widgets"].map(group), again);
    const again = button("Show the introduction", icon(GLYPHS.keyboard), "plain", () => introduce());
    draw();
    return node;
  }
  function mountSettingsSheet() {
    const stops = [
      watch(`${byClass("settings-container")} > ${byClass("nav-content-container")}`, (sheet) => {
        const head = el("div", "mg-settings-head");
        head.append(el("h1", "", "Settings"), button("Close", icon(GLYPHS.close), "round", closeSettings));
        sheet.prepend(head);
        return () => head.remove();
      }),
      // The first page of settings, Interface, is where these belong.
      watch(`${byClass("settings-container")} ${byClass("page-container")}`, (pane) => {
        const own = look();
        const place = () => {
          const items = [...document.querySelectorAll(`${byClass("settings-container")} ${byClass("group")} > ${byClass("item")}`)];
          const wide = document.querySelector(`${byClass("settings-content")} > ${byClass("menu")}`);
          own.hidden = wide ? items.findIndex((i) => i.matches(byClass("selected"))) !== 0 : !location.hash.startsWith("#/settings/interface");
        };
        pane.prepend(own);
        place();
        const changes = new MutationObserver(place);
        changes.observe(pane, { childList: true, subtree: true });
        window.addEventListener("hashchange", place);
        return () => {
          changes.disconnect();
          window.removeEventListener("hashchange", place);
          own.remove();
        };
      })
    ];
    const key2 = (event) => {
      if (event.key !== "Escape" || routeOf() !== "settings" || document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
      if (document.querySelector(byClass("menu-container")) || document.querySelector(byClass("modal-dialog-container"))) return;
      event.preventDefault();
      event.stopPropagation();
      closeSettings();
    };
    window.addEventListener("keydown", key2, true);
    return () => {
      window.removeEventListener("keydown", key2, true);
      stops.forEach((stop) => stop());
    };
  }

  // src/plugins/glass-layout/sheets.css
  var sheets_default = `/* Titles and settings, as sheets over the page. Every value comes from the
   Refract design system (the --ds-* and --mg-* variables). */

/* ---------- The page underneath ----------
 * Stremio keeps it mounted but hidden; show it under the page a sheet stands for.
 * Never under the player: the app makes every page see-through there, and the
 * film would play behind this one. */
html:not([data-mg-route="player"]) .routes-container .route-container:has(+ [data-mg-kind="settings"]):not(:last-child),
html:not([data-mg-plain], [data-mg-route="player"]) .routes-container .route-container:has(+ [data-mg-kind="detail"]):not(:last-child) {
    display: block;
}

html:not([data-mg-plain]) .route-container[data-mg-kind="detail"] {
    display: none;
}

.route-container[data-mg-kind="settings"] {
    z-index: 2 !important;
}

/* ---------- The sheet ---------- */
.mg-sheet-veil {
    position: fixed;
    inset: 0;
    z-index: 900;
    display: grid;
    justify-items: center;
    align-items: end;
    overflow: hidden;
}

.mg-sheet-veil::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-scrim);
    pointer-events: none;
}

.mg-sheet {
    position: relative;
    width: var(--mg-sheet-width);
    height: calc(100vh - var(--ds-space-48));
    overflow: hidden;
    border-radius: var(--ds-radius-32) var(--ds-radius-32) 0 0;
    outline: none;
    background: var(--mg-sheet-fill);
    box-shadow: var(--ds-elevation-shadow-6);
    color: var(--ds-color-text-primary);
}

.mg-sheet-scroll {
    height: 100%;
    overflow: hidden auto;
    overscroll-behavior: contain;
    scrollbar-width: none;
    padding-bottom: var(--ds-space-64);
}

.mg-sheet-close {
    position: absolute;
    top: var(--ds-space-32);
    right: var(--ds-space-32);
    z-index: 1;
}

.mg-sheet-art {
    position: relative;
    margin: var(--ds-space-16) var(--ds-space-16) 0;
    aspect-ratio: 16 / 8;
    overflow: hidden;
    border-radius: var(--ds-radius-24);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-sheet-picture,
.mg-sheet-picture img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-sheet-picture {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-sheet-picture::after {
    content: "";
    position: absolute;
    inset: 50% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

.mg-sheet-logo {
    position: absolute;
    left: var(--ds-space-32);
    right: var(--ds-space-32);
    bottom: var(--ds-space-32);
    font: var(--ds-text-headline-md);
}

.mg-sheet-logo img {
    display: block;
    max-width: 50%;
    max-height: calc(var(--ds-space-96) * 1.2);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-sheet-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ds-space-12);
    padding: var(--ds-space-24) var(--ds-space-40) 0;
    overflow: visible;
}

.mg-sheet-facts,
.mg-sheet-cast {
    color: var(--ds-color-text-secondary);
}

.mg-sheet-facts {
    margin-top: var(--ds-space-8);
    font: var(--ds-text-title-sm);
}

.mg-sheet-story,
.mg-sheet-cast {
    font: var(--ds-text-body-md);
}

.mg-sheet .mg-button:not(.mg-primary, .mg-select, .mg-sheet-close) {
    border-color: var(--ds-color-border-default);
    background: transparent;
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

/* ---------- Episodes and sources ---------- */
.mg-sheet-list {
    padding: var(--ds-space-32) var(--ds-space-24) 0;
    overflow: visible;
}

.mg-sheet-list:empty {
    display: none;
}

.mg-list-head {
    display: flex;
    align-items: center;
    gap: var(--ds-space-12);
    min-height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-16);
    margin-bottom: var(--ds-space-8);
    overflow: visible;
}

.mg-list-head h2 {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    font: var(--ds-text-title-lg);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-episode,
.mg-source {
    display: flex;
    align-items: center;
    gap: var(--ds-space-20);
    padding: var(--ds-space-12) var(--ds-space-16);
    border-radius: var(--ds-radius-24);
    color: inherit;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-episode {
    content-visibility: auto;
    contain-intrinsic-size: auto calc(var(--ds-space-96) * 1.4);
}

:is(.mg-episode, .mg-source):hover {
    background: var(--mg-tint-hover);
}

.mg-episode-still {
    position: relative;
    flex: none;
    width: 34%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-16);
    background: var(--mg-placeholder);
}

.mg-episode-still img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-episode-still .mg-progress {
    position: absolute;
    inset: auto var(--ds-space-12) var(--ds-space-12);
}

.mg-episode-seen {
    position: absolute;
    top: var(--ds-space-8);
    right: var(--ds-space-8);
    display: grid;
    place-items: center;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--mg-action);
    color: var(--ds-color-white);
}

.mg-episode-text,
.mg-source-text {
    flex: 1;
    min-width: 0;
}

:is(.mg-episode-text, .mg-source-text) h3 {
    font: var(--ds-text-title-sm);
}

:is(.mg-episode-text, .mg-source-text) p {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    margin-top: var(--ds-space-4);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
    white-space: pre-line;
}

.mg-source > svg {
    flex: none;
    width: var(--ds-size-icon-lg);
    height: var(--ds-size-icon-lg);
    color: var(--mg-accent-text);
}

.mg-note {
    padding: var(--ds-space-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-md);
}

.mg-note a {
    color: var(--mg-accent-text);
}

/* ---------- A title that fills the window ---------- */
.mg-sheet-veil[data-mg-view="full"] {
    --mg-sheet-width: 100vw;
}

[data-mg-view="full"] .mg-sheet {
    height: 100dvh;
    border-radius: 0;
    background: var(--mg-page);
}

[data-mg-view="full"] .mg-sheet-art {
    height: 82dvh;
    margin: 0;
    aspect-ratio: auto;
    border-radius: 0;
}

/* The picture runs out into the page, under what is written on it. */
[data-mg-view="full"] .mg-sheet-picture::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--mg-page) 78%, transparent) 62%, var(--mg-page));
}

[data-mg-view="full"] .mg-sheet-logo {
    left: var(--mg-gutter);
    bottom: calc(var(--ds-space-96) * 2.4);
    color: var(--ds-color-text-primary);
}

[data-mg-view="full"] .mg-sheet-logo img {
    max-width: min(50%, calc(var(--ds-space-96) * 5));
    max-height: calc(var(--ds-space-96) * 1.8);
}

[data-mg-view="full"] .mg-sheet-body {
    position: relative;
    margin-top: calc(var(--ds-space-96) * -2.2);
    padding-inline: var(--mg-gutter);
}

[data-mg-view="full"] :is(.mg-sheet-story, .mg-sheet-cast) {
    max-width: 44rem;
}

/* Its rows have room of their own around them, which starts at the gutter. */
[data-mg-view="full"] .mg-sheet-list {
    padding-inline: calc(var(--mg-gutter) - var(--ds-space-16));
}

[data-mg-view="full"] .mg-episodes {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 32rem), 1fr));
    column-gap: var(--ds-space-16);
}

/* ---------- Its trailer, in place of the artwork ---------- */
.mg-trailer {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    overflow: hidden;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

[data-mg-trailer] > .mg-trailer {
    opacity: 1;
}

.mg-trailer video {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-trailer::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

[data-mg-view="full"] .mg-trailer::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--mg-page) 78%, transparent) 62%, var(--mg-page));
}

.mg-trailer-sound {
    position: absolute;
    right: var(--ds-space-16);
    bottom: var(--ds-space-16);
    z-index: 1;
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

[data-mg-view="full"] .mg-trailer-sound {
    right: var(--mg-gutter);
    bottom: calc(var(--ds-space-96) * 1.5);
}

/* ---------- Settings: Stremio's page, filling the window ---------- */
[class*="settings-container-"] {
    background: var(--mg-page);
}

[data-mg-route] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    inset: 0;
    display: block;
    background: var(--mg-page);
}

.mg-settings-head {
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--ds-space-96);
    padding-inline: var(--ds-space-32);
    overflow: visible;
    pointer-events: none;
}

.mg-settings-head > * {
    pointer-events: auto;
}

.mg-settings-head h1 {
    font: var(--ds-text-title-lg);
    letter-spacing: -0.02em;
}

[class*="settings-container-"] [class*="settings-content-"][class*="settings-content-"] {
    height: 100%;
    padding: 0;
    animation: none;
}

/* Every page has its place in the list, however many the app adds. */
[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] {
    display: flex;
    flex: none;
    flex-direction: column;
    box-sizing: border-box;
    width: calc(var(--ds-space-96) * 3);
    max-width: 34vw;
    height: 100%;
    margin: 0;
    padding: var(--ds-space-96) var(--ds-space-16) var(--ds-space-32);
    overflow: hidden auto;
    scrollbar-width: none;
    border-right: var(--ds-border-width-default) solid var(--mg-tint-hover);
    background: var(--mg-tint-hover);
}

[class*="settings-content-"] > [class*="menu-"] > [class*="group-"][class] {
    display: flex;
    flex: none;
    flex-direction: column;
    gap: var(--ds-space-2);
    margin: 0 0 var(--ds-space-20);
    padding: 0;
    overflow: visible;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] > [class*="search-"] {
    margin-bottom: var(--ds-space-24);
}

[class*="settings-content-"] > [class*="menu-"] [class*="label-"]:not([class*="item-label-"]) {
    min-height: 0;
    padding: var(--ds-space-4) var(--ds-space-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    letter-spacing: 0;
    text-transform: none;
    opacity: 1;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"] {
    flex: none;
    gap: var(--ds-space-12);
    height: var(--ds-size-target-touch);
    padding-inline: var(--ds-space-16);
    border-radius: var(--ds-radius-control);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-body-md);
    opacity: 1;
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

[class*="settings-content-"] > [class*="menu-"] [class*="item-"] > svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    opacity: 0.7;
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"]:hover {
    background: var(--mg-tint-hover);
}

[class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] [class*="group-"] > [class*="item-"][class*="selected-"] {
    background: var(--mg-action);
    color: var(--ds-color-white);
    font: var(--ds-text-title-sm);
}

[class*="settings-content-"] > [class*="menu-"] [class*="item-"][class*="selected-"] > svg {
    opacity: 1;
}

[class*="settings-container-"] [class*="settings-content-"] > [class*="pane-"] {
    padding: var(--ds-space-32) calc(var(--ds-space-80) + var(--ds-space-24)) var(--ds-space-64) var(--ds-space-64);
    scrollbar-width: none;
}

[class*="settings-container-"] [class*="settings-content-"] [class*="pane-"] [class*="page-container-"][class] {
    max-width: calc(var(--ds-space-96) * 8);
    margin: 0 auto;
}

[class*="settings-content-"] [class*="page-"] > [class*="head-"] h1 {
    font: var(--ds-text-headline-sm);
    letter-spacing: -0.02em;
}

[class*="settings-content-"] [class*="card-"]:has(> [class*="row-"]),
.mg-choices-card {
    border-radius: var(--ds-radius-24);
    background: var(--mg-tint-hover);
}

[class*="settings-content-"] [class*="group-"] > [class*="heading-"] h2,
.mg-choices-title {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-title-sm);
}

/* The app's cards and switches, as the others. !important: its cards are styled inline. */
#enhanced [class*="addon-container-"] {
    border-color: transparent !important;
    border-radius: var(--ds-radius-24) !important;
    background: var(--mg-tint-hover) !important;
}

#enhanced .plugin-toggle.checked > [class*="toggle-"] {
    background-color: var(--ds-color-decor-switch-on);
}

/* Ours open the first page. Hidden along with it when the app shows one of its own. */
.mg-choices-all:not([hidden]) {
    display: grid;
    justify-items: start;
    gap: var(--ds-space-24);
    margin: var(--ds-space-48) auto var(--ds-space-32);
    max-width: calc(var(--ds-space-96) * 8);
    overflow: visible;
}

.mg-choices {
    justify-self: stretch;
    overflow: visible;
}

.mg-choices-title {
    padding-bottom: var(--ds-space-8);
}

.mg-choices-card {
    overflow: visible;
}

.mg-choice-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--ds-space-24);
    min-height: var(--ds-size-row-lg);
    padding: var(--ds-space-12) var(--ds-space-20);
    overflow: visible;
    font: var(--ds-text-body-md);
}

.mg-choice-text p {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-choice-row + .mg-choice-row {
    border-top: var(--ds-border-width-default) solid var(--mg-tint-hover);
}

.mg-switch {
    flex: none;
    border-radius: var(--ds-radius-full);
    cursor: pointer;
}

/* In a narrow window Stremio shows the list and its pages one at a time, under the title. */
[class*="settings-container-"] [class*="settings-content-"]:not(:has(> [class*="menu-"])) > [class*="pane-"] {
    padding: var(--ds-space-96) var(--ds-space-32) var(--ds-space-32);
}

@media (max-width: 860px) {
    [class*="settings-container-"] [class*="settings-content-"] > [class*="pane-"] {
        padding-inline: var(--ds-space-24);
    }

    [class*="settings-content-"][class*="settings-content-"] > [class*="menu-"] {
        width: calc(var(--ds-space-96) * 2.2);
    }
}

/* ---------- Motion ---------- */
@keyframes mg-rise {
    from { transform: translateY(100%); }
}

@keyframes mg-forward {
    from { opacity: 0; transform: scale(var(--ds-motion-scale-enter-modal)); }
}

@keyframes mg-sink {
    to { transform: translateY(100%); }
}

@keyframes mg-fade-out {
    to { opacity: 0; }
}

.mg-sheet-veil[data-closing] {
    pointer-events: none;
}

.mg-sheet-veil::before {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-sheet-veil[data-closing]::before {
    animation: mg-fade-out var(--ds-motion-duration-long) var(--ds-motion-easing-hover) forwards;
}

[class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    animation: mg-forward var(--ds-motion-duration-toast) var(--ds-motion-easing-drawer);
}

.mg-sheet {
    animation: mg-rise var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

[data-mg-leaving] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
    animation: mg-fade-out var(--ds-motion-duration-long) var(--ds-motion-easing-hover) forwards;
}

.mg-sheet-veil[data-closing] .mg-sheet {
    animation: mg-sink var(--ds-motion-duration-long) var(--ds-motion-easing-drawer) forwards;
}

@media (prefers-reduced-motion: reduce) {
    .mg-sheet,
    [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }

    .mg-sheet-veil[data-closing] .mg-sheet,
    [data-mg-leaving] [class*="settings-container-"][class*="main-nav-bars-container-"] > [class*="nav-content-container-"] {
        animation: mg-fade-out var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear) forwards;
    }
}
`;

  // src/plugins/glass-layout/previews.css
  var previews_default = `/* The choices in Settings, each shown in a small window. Every value comes
   from the Refract design system (the --ds-* and --mg-* variables). */
.mg-choice-shown {
    flex-direction: column;
    align-items: stretch;
    gap: var(--ds-space-16);
    padding-bottom: var(--ds-space-20);
}

.mg-modes {
    display: grid;
    grid-auto-columns: minmax(0, 1fr);
    grid-auto-flow: column;
    gap: var(--ds-space-20);
    overflow: visible;
}

.mg-mode {
    display: grid;
    gap: var(--ds-space-12);
    justify-items: center;
    padding: 0;
    overflow: visible;
    border: 0;
    border-radius: var(--ds-radius-24);
    background: none;
    color: var(--ds-color-text-secondary);
    cursor: pointer;
}

.mg-mode:focus-visible {
    outline: none;
}

.mg-mode-screen {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    isolation: isolate;
    border-radius: var(--ds-radius-16);
    background: var(--mg-page);
    outline: var(--ds-border-width-default) solid var(--ds-color-border-default);
    transition: outline-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-mode[aria-checked="true"] .mg-mode-screen {
    outline: var(--ds-focus-ring-width) solid var(--mg-action);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-mode:focus-visible .mg-mode-screen {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: var(--ds-focus-ring-offset);
}

.mg-mode-name {
    display: flex;
    align-items: center;
    gap: var(--ds-space-6);
    overflow: visible;
    font: var(--ds-text-label-md);
}

.mg-mode-name svg {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
    font: inherit;
}

.mg-mode:not([aria-checked="true"]) .mg-mode-name svg {
    display: none;
}

.mg-mode[aria-checked="true"] {
    color: var(--ds-color-text-primary);
}

.mg-mode-art {
    position: relative;
    overflow: hidden;
    border-radius: var(--ds-radius-6);
    background: var(--mg-placeholder);
}

.mg-mode-art > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
}

.mg-mode-home {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-rows: 1fr auto;
    gap: 5%;
    padding: 4%;
}

.mg-mode-home::after {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--mg-scrim);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-mode-hero {
    border-radius: var(--ds-radius-8);
}

.mg-mode-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 3%;
}

.mg-mode-cards > .mg-mode-art {
    aspect-ratio: 16 / 9;
}

/* The same rise, at the same speed, as the real thing. */
.mg-mode-title {
    position: absolute;
    inset: 7% 17% 0;
    display: grid;
    grid-template-rows: auto auto auto auto 1fr;
    align-content: start;
    gap: 4%;
    padding: 2%;
    border-radius: var(--ds-radius-12) var(--ds-radius-12) 0 0;
    background: var(--mg-sheet-fill);
    transform: translateY(105%);
    transition: transform var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

.mg-modes[data-open] .mg-mode-title {
    transform: none;
}

.mg-modes[data-open] .mg-mode-home::after {
    opacity: 1;
}

.mg-mode-title > .mg-mode-art {
    aspect-ratio: 16 / 8;
}

.mg-mode-title > .mg-mode-art::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 65%, transparent));
}

.mg-mode-logo {
    position: absolute;
    left: 5%;
    bottom: 8%;
    z-index: 1;
    width: 34%;
    color: var(--ds-color-white);
    font: var(--ds-text-label-sm);
    text-align: left;
}

.mg-mode-logo img {
    display: block;
    max-width: 100%;
    max-height: var(--ds-space-32);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-mode-play,
.mg-mode-line {
    position: relative;
    display: block;
    margin-left: 5%;
    border-radius: var(--ds-radius-full);
}

.mg-mode-play {
    width: 18%;
    height: var(--ds-space-8);
    background: var(--mg-action);
}

.mg-mode-line {
    width: 62%;
    height: var(--ds-space-4);
    background: var(--mg-tint-selected);
}

.mg-mode-line + .mg-mode-line {
    width: 44%;
}

.mg-mode-title[data-view="full"] {
    inset: 0;
    padding: 0;
    border-radius: 0;
    background: var(--mg-page);
}

.mg-mode-title[data-view="full"] > .mg-mode-art {
    margin-bottom: -4%;
    aspect-ratio: 16 / 7.4;
    border-radius: 0;
}

.mg-mode-title[data-view="full"] > .mg-mode-art::after {
    inset: 20% 0 0;
    background: linear-gradient(transparent, var(--mg-page));
}

@media (prefers-reduced-motion: reduce) {
    .mg-mode-title,
    .mg-mode-home::after {
        transition: none;
    }
}


/* ---------- Beside a switch ---------- */
.mg-shown {
    flex: none;
    width: calc(var(--ds-space-96) * 1.75);
    overflow: visible;
}

.mg-choice-row > .mg-choice-text {
    flex: 1;
}

.mg-shown .mg-mode-screen {
    border-radius: var(--ds-radius-12);
}

/* Off, the window shows how it is without: nothing opens. */
.mg-shown:not([data-on]) .mg-mode-screen {
    opacity: 0.7;
}

/* ---------- Light, dark, or half of each ---------- */
.mg-mode-look {
    position: absolute;
    inset: 0;
    background: var(--ds-color-neutral-dark-1);
    color: var(--ds-color-white);
}

.mg-mode-look[data-look="light"] {
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
}

.mg-mode-look + .mg-mode-look {
    clip-path: polygon(62% 0, 100% 0, 100% 100%, 38% 100%);
}

.mg-mode-look .mg-mode-home,
.mg-mode-screen > .mg-mode-home:has(+ .mg-mode-bar[data-side="top"]) {
    padding-top: 15%;
}

.mg-mode-screen > .mg-mode-home:has(+ .mg-mode-bar[data-side="side"]) {
    padding-left: 14%;
}

.mg-mode-bar {
    position: absolute;
    z-index: 1;
    display: flex;
    gap: var(--ds-space-4);
    padding: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-5);
}

/* Outside "Mode", the small bar follows the app's own light or dark. */
.mg-mode-screen > .mg-mode-bar {
    background: color-mix(in srgb, var(--ds-color-text-primary) 18%, var(--ds-color-surface-overlay));
}

.mg-mode-look[data-look="light"] .mg-mode-bar {
    background: var(--ds-color-neutral-light-4);
}

.mg-mode-bar > span {
    width: var(--ds-space-12);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-neutral-dark-9);
}

.mg-mode-bar > span:first-child {
    background: var(--mg-action);
}

.mg-mode-bar[data-side="top"] {
    top: 5%;
    left: 4%;
}

.mg-mode-bar[data-side="bottom"] {
    bottom: 5%;
    left: 50%;
    translate: -50% 0;
}

.mg-mode-bar[data-side="side"] {
    top: 50%;
    left: 3%;
    flex-direction: column;
    translate: 0 -50%;
}

.mg-mode-bar:not([data-side="top"]) > span {
    width: var(--ds-space-6);
    height: var(--ds-space-6);
}

/* ---------- Home ---------- */
.mg-mode-screen .mg-glow {
    inset: 0;
    display: block;
    height: 100%;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-glow {
    opacity: 1;
}

[data-shows="ambient"] .mg-mode-home {
    padding: 9% 9% 5%;
}

.mg-mode-second {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity var(--ds-motion-duration-reveal) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-second {
    opacity: 1;
}

.mg-mode-dots {
    position: absolute;
    right: var(--ds-space-6);
    bottom: var(--ds-space-6);
    display: flex;
    gap: var(--ds-space-4);
}

.mg-mode-dots > span {
    width: var(--ds-space-4);
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    opacity: 0.45;
}

.mg-shown:not([data-on][data-open]) .mg-mode-dots > :first-child,
.mg-shown[data-on][data-open] .mg-mode-dots > :last-child {
    opacity: 1;
}

.mg-mode-peek {
    position: absolute;
    inset: 12% 24%;
    display: grid;
    grid-template-rows: 1fr auto auto;
    gap: var(--ds-space-4);
    padding: var(--ds-space-4) var(--ds-space-4) var(--ds-space-8);
    border-radius: var(--ds-radius-8);
    background: var(--ds-color-surface-overlay);
    opacity: 0;
    transform: translate(-12%, 34%) scale(0.4);
    transition:
        opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-shown[data-on][data-open] .mg-mode-peek {
    opacity: 1;
    transform: none;
}

/* Only what opens over Home dims it. */
.mg-shown .mg-mode-home::after,
.mg-mode-screen > .mg-mode-home:last-child::after,
.mg-mode-look .mg-mode-home::after,
.mg-mode-home:has(+ .mg-mode-bar)::after {
    content: none;
}

/* ---------- The player ---------- */
.mg-mode-film {
    position: absolute;
    inset: 0;
    overflow: hidden;
    color: var(--ds-color-white);
}

.mg-mode-film > .mg-mode-art {
    position: absolute;
    inset: 0;
    border-radius: 0;
}

.mg-mode-film svg {
    width: var(--ds-space-12);
    height: var(--ds-space-12);
}

.mg-mode-track {
    position: relative;
    display: block;
    height: var(--ds-space-4);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 35%, transparent);
}

.mg-mode-film > .mg-mode-track {
    position: absolute;
    inset: auto 7% 9%;
}

/* What has played: a full line, held back to where the film is. */
.mg-mode-track {
    overflow: hidden;
}

.mg-mode-head {
    display: block;
    width: 100%;
    height: 100%;
    background: var(--ds-color-white);
    transform: translateX(-66%);
    transition: transform var(--ds-motion-duration-drawer) var(--ds-motion-easing-drawer);
}

.mg-mode-card,
.mg-mode-tile,
.mg-mode-widget {
    position: absolute;
    border-radius: var(--ds-radius-8);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);
}

.mg-mode-card {
    inset: 34% 31%;
    display: grid;
    gap: var(--ds-space-4);
    align-content: center;
    padding: var(--ds-space-4) var(--ds-space-8);
}

.mg-mode-keys {
    display: flex;
    justify-content: space-between;
}

.mg-mode-tile {
    top: 34%;
    width: 12%;
    height: 32%;
}

.mg-mode-one { left: 3%; }
.mg-mode-two { left: 17%; }
.mg-mode-three { right: 17%; }
.mg-mode-four { right: 3%; }

[data-shows="widgetsPlaying"] .mg-mode-tile {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-shows="widgetsPlaying"][data-on][data-open] .mg-mode-tile {
    opacity: 1;
}

.mg-mode-foot {
    position: absolute;
    inset: auto 0 0;
    display: flex;
    gap: var(--ds-space-8);
    align-items: center;
    padding: var(--ds-space-24) var(--ds-space-12) var(--ds-space-12);
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 78%, transparent));
}

.mg-mode-foot > .mg-mode-track {
    flex: 1;
}

/* The intro is the yellow stretch; the button takes the film past it. */
.mg-mode-track[data-skip]:not([data-skip="off"])::before {
    content: "";
    position: absolute;
    inset: 0 60% 0 12%;
    z-index: 1;
    background: var(--ds-color-bg-warning-bold);
}

.mg-mode-track[data-skip] .mg-mode-head {
    transform: translateX(-88%);
}

[data-open] .mg-mode-track[data-skip="button"] .mg-mode-head {
    transform: translateX(-80%);
}

[data-open] .mg-mode-track[data-skip="auto"] .mg-mode-head {
    transform: translateX(-58%);
}

.mg-mode-skip {
    position: absolute;
    right: 7%;
    bottom: 20%;
    padding: var(--ds-space-4) var(--ds-space-8);
    border-radius: var(--ds-radius-full);
    background: var(--ds-color-white);
    color: var(--ds-color-neutral-dark-1);
    font: var(--ds-text-label-sm);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

[data-open] .mg-mode-skip {
    opacity: 1;
}

/* A trailer: the picture comes alive. */
.mg-mode-trailer > .mg-mode-art {
    transition: transform calc(var(--ds-motion-duration-reveal) * 5) var(--ds-motion-easing-linear);
}

.mg-mode-trailer > :not(.mg-mode-art) {
    opacity: 0;
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-trailer > .mg-mode-art {
    transform: scale(1.18) translateX(-4%);
}

.mg-shown[data-on][data-open] .mg-mode-trailer > :not(.mg-mode-art) {
    opacity: 1;
}

.mg-mode-corner {
    position: absolute;
    top: 9%;
    right: 7%;
}

.mg-mode-paused {
    position: absolute;
    inset: 0;
    display: grid;
    gap: var(--ds-space-6);
    align-content: end;
    padding: 9% 7%;
    background: var(--ds-color-overlay-scrim);
    opacity: 0;
    transition: opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-shown[data-on][data-open] .mg-mode-paused {
    opacity: 1;
}

.mg-mode-paused .mg-mode-logo {
    position: static;
}

.mg-mode-paused .mg-mode-line {
    margin: 0;
    background: color-mix(in srgb, var(--ds-color-white) 55%, transparent);
}

.mg-mode-widget {
    inset: 12% 24%;
    display: grid;
    align-content: center;
    padding: var(--ds-space-8);
    overflow: hidden;
    font: var(--ds-text-label-sm);
    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

.mg-mode-widget > span {
    overflow: hidden;
    font: inherit;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-mode-widget > .mg-mode-big {
    font: var(--ds-text-title-lg);
}

.mg-shown:not([data-on]) .mg-mode-widget {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .mg-mode-screen * {
        transition: none;
    }
}

/* ---------- Faces ---------- */
.mg-mode-people {
    position: absolute;
    inset: auto 0 14%;
    display: flex;
    gap: var(--ds-space-8);
    justify-content: center;
}

.mg-mode-people > * {
    width: 14%;
    aspect-ratio: 1;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-white) 70%, transparent);
}
`;

  // src/plugins/glass-layout/sources.ts
  var QUALITIES = ["4K", "1080p", "720p", "SD"];
  var BADGES = [
    ["Remux", /\bremux\b/i],
    ["BluRay", /\b(blu-?ray|bdrip|brrip)\b/i],
    ["WEB", /\bweb(-?(dl|rip))?\b/i],
    ["Dolby Vision", /\b(dv|dovi|dolby.?vision)\b/i],
    ["HDR10+", /\bhdr10(\+|plus)/i],
    ["HDR", /\bhdr(10)?\b(?!\+)/i],
    ["H.265", /\b(hevc|[xh].?265)\b/i],
    ["H.264", /\b(avc|[xh].?264)\b/i],
    ["AV1", /\bav1\b/i],
    ["Atmos", /\batmos\b/i],
    ["TrueHD", /\btrue-?hd\b/i],
    ["DTS-HD", /\bdts.?(hd|x)\b/i],
    ["7.1", /\b7\.1\b/],
    ["5.1", /\b(5\.1|ddp?5\.1)\b/i],
    ["Cached", /⚡|\[(rd|ad|tb|pm|dl)\+\]/i]
  ];
  function factsOfSource(s) {
    const text = [s.name, s.title, s.description].filter(Boolean).join("\n");
    const quality = /\b(2160p?|4k|uhd)\b/i.test(text) ? "4K" : /\b1080[pi]?\b/i.test(text) ? "1080p" : /\b720p?\b/i.test(text) ? "720p" : /\b(480|576|360)p\b|\bsd\b|dvdrip/i.test(text) ? "SD" : void 0;
    const seeders = text.match(/(?:👤|👥|🌱|seed(?:er)?s?:?)\s*(\d+)/iu)?.[1];
    return {
      quality,
      badges: BADGES.filter(([, shape]) => shape.test(text)).map(([name]) => name).filter((name, _, all) => name !== "HDR" || !all.includes("HDR10+")),
      size: text.match(/\b(\d+(?:[.,]\d+)?\s?[GM]i?B)\b/i)?.[1],
      seeders: seeders === void 0 ? void 0 : Number(seeders),
      flags: [...new Set(text.match(/[\u{1F1E6}-\u{1F1FF}]{2}/gu) ?? [])].slice(0, 5).join(" "),
      poor: /\b(cam|hdcam|telesync|hdts|ts|telecine|scr)\b/i.test(text.replace(/\n/g, " ")),
      line: (s.description || s.title || "").split("\n").find((l) => l.trim()) ?? ""
    };
  }
  function bestOf(all) {
    const screen4k = screen.height * devicePixelRatio >= 1800;
    const order = screen4k ? ["4K", "1080p", "720p", void 0, "SD"] : ["1080p", "4K", "720p", void 0, "SD"];
    const cost = (f) => order.indexOf(f.quality) + (f.poor ? 20 : 0) + (f.seeders !== void 0 && f.seeders < 3 && !f.badges.includes("Cached") ? 10 : 0);
    return all.reduce((best, f, i) => cost(f) < cost(all[best]) ? i : best, 0);
  }

  // src/plugins/glass-layout/title-sheet.ts
  var PLAIN = "mgPlain";
  function where() {
    const [, type, id, video] = location.hash.match(/^#\/detail\/([^/?]+)\/([^/?]+)(?:\/([^/?]+))?/) ?? [];
    return type && id ? { type: decodeURIComponent(type), id: decodeURIComponent(id), video: video ? decodeURIComponent(video) : null } : null;
  }
  var seasonName = (season) => season === 0 ? "Specials" : `Season ${season}`;
  var date = (iso) => iso ? new Date(iso).toLocaleDateString(void 0, { day: "numeric", month: "short", year: "numeric" }) : "";
  var code2 = (v) => v.season != null && v.episode != null ? `S${v.season}E${v.episode}` : "";
  function coming(v) {
    const at = v.released ? new Date(v.released) : null;
    if (at ? at.getTime() <= Date.now() : !v.upcoming) return "";
    if (!at || Number.isNaN(at.getTime())) return "Coming up";
    const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const days = Math.round((midnight(at) - midnight(/* @__PURE__ */ new Date())) / 864e5);
    if (days === 0) return `Today, ${at.toLocaleTimeString(void 0, { hour: "numeric", minute: "2-digit" })}`;
    if (days === 1) return "Tomorrow";
    return days < 7 ? at.toLocaleDateString(void 0, { weekday: "long" }) : date(v.released);
  }
  function play2(link) {
    const own = [...document.querySelectorAll('.route-container a[href*="#/player/"]')].find((a) => a.getAttribute("href") === link);
    if (own) own.click();
    else location.hash = link;
  }
  var close2 = null;
  function open3(at) {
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
    const shut3 = button("Close", icon(GLYPHS.close), "round", () => close2?.());
    shut3.classList.add("mg-sheet-close");
    scroller.append(head, body, list);
    sheet.append(scroller, shut3);
    veil.append(sheet);
    document.body.append(veil);
    sheet.focus({ preventScroll: true });
    let gone = false;
    let meta = null;
    let season = null;
    let addon = "";
    let quality = "";
    let closePerson = null;
    let drawn = "";
    let scores;
    let people;
    let resume;
    let stopTrailer = () => {
    };
    const showHead = (m, state) => {
      sheet.setAttribute("aria-label", m.name);
      head.classList.remove("mg-loading");
      if (!head.querySelector(".mg-sheet-picture")) head.replaceChildren(artwork(m, "mg-sheet-picture", "full"), logo(m, "h1", "mg-sheet-logo"));
      const actions = el("div", "mg-actions");
      const first = m.type === "series" ? nextVideo(m, state.libraryItem?.state?.video_id) : void 0;
      const link = resume?.deepLinks?.player;
      const episode = m.videos?.find((v) => v.id === state.libraryItem?.state?.video_id);
      const started = Boolean(resume?.progress);
      if (link) {
        actions.append(button(`Resume${episode && code2(episode) ? ` ${code2(episode)}` : ""}`, icon(GLYPHS.play, true), "primary", () => location.hash = link));
      } else if (first) {
        actions.append(
          button([started ? "Resume" : "Play", code2(first)].filter(Boolean).join(" "), icon(GLYPHS.play, true), "primary", () => {
            if (first.deepLinks?.metaDetailsStreams && where()?.video !== first.id) location.hash = first.deepLinks.metaDetailsStreams;
            toList();
          })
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
      body.replaceChildren(actions, el("p", "mg-sheet-facts", facts), scores ??= ratings(m));
      if (next) body.append(el("p", "mg-sheet-next", `Next episode: ${[code2(next), coming(next)].filter(Boolean).join(" \xB7 ")}`));
      body.append(el("p", "mg-sheet-story", m.description ?? ""));
      if (preference("people")) body.append(people ??= cast(m, (p) => closePerson = openPerson(sheet, p)));
      else if (names.length) body.append(el("p", "mg-sheet-cast", `With ${names.join(", ")}`));
    };
    const toList = () => {
      const from = scroller.scrollTop;
      const by = list.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return void (scroller.scrollTop = from + by);
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, now - start) / 500);
        scroller.scrollTop = from + by * (1 - (1 - t) ** 4);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const moreItems = (m) => {
      const trailer = m.trailerStreams?.[0]?.deepLinks?.player;
      const share = m.links?.find((l) => l.category === "share")?.url;
      return [
        ...trailer ? [{ label: "Watch the trailer", glyph: GLYPHS.play, run: () => void (location.hash = trailer) }] : [],
        {
          label: m.watched ? "Mark as not watched" : "Mark as watched",
          glyph: GLYPHS.check,
          run: () => void dispatch("MetaDetails", { action: "MarkAsWatched", args: !m.watched }, "meta_details")
        },
        ...share ? [{ label: "Copy link", glyph: GLYPHS.out, run: () => void navigator.clipboard.writeText(share) }] : [],
        {
          label: "Stremio's own page",
          glyph: GLYPHS.info,
          run: () => {
            document.documentElement.dataset[PLAIN] = "";
            close2?.(false);
          }
        }
      ];
    };
    const nextVideo = (m, last) => {
      const videos = (m.videos ?? []).filter((v) => !v.upcoming);
      const regular = videos.filter((v) => v.season !== 0);
      return regular.find((v) => v.id === last && !v.watched) ?? regular.find((v) => v.progress) ?? regular.find((v) => !v.watched) ?? regular[0] ?? videos[0] ?? m.videos?.[0];
    };
    const heading = (text, control, back, note) => {
      const node = el("div", "mg-list-head");
      if (back) {
        node.append(button("All episodes", icon(GLYPHS.back), "round", () => location.hash = back));
      }
      const words = el("div", "mg-list-words");
      words.append(el("h2", "", text));
      if (note) words.append(el("p", "", note));
      node.append(words);
      if (control) node.append(control);
      return node;
    };
    const showEpisodes = (m) => {
      const videos = m.videos ?? [];
      const seasons = [...new Set(videos.map((v) => v.season ?? 0))].sort((a, b) => (a || Infinity) - (b || Infinity));
      season ??= nextVideo(m)?.season ?? seasons[0] ?? null;
      const pick = seasons.length > 1 ? select("Season", seasons.map((s) => ({ value: String(s), label: seasonName(s) })), String(season), (value) => {
        season = Number(value);
        showRows();
      }) : void 0;
      const rows2 = el("div", "mg-episodes");
      const showRows = () => {
        const some = seasons.length > 1 ? videos.filter((v) => (v.season ?? 0) === season) : videos;
        rows2.replaceChildren(
          ...some.map((v) => {
            const row = el("a", "mg-episode");
            if (v.deepLinks?.metaDetailsStreams) row.href = v.deepLinks.metaDetailsStreams;
            const still = el("div", "mg-episode-still");
            const shot = picture(v.thumbnail, "");
            shot.loading = "lazy";
            still.append(shot);
            if (v.progress) {
              const track2 = el("span", "mg-progress");
              track2.style.setProperty("--mg-progress", `${v.progress}%`);
              still.append(track2);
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
          })
        );
      };
      showRows();
      list.replaceChildren(heading("Episodes", pick), rows2);
    };
    const showSources = (m, state, video) => {
      const episode = m.videos?.find((v) => v.id === video);
      const groups = state.streams.filter((s) => s.content?.type === "Ready" && s.content.content?.length);
      const waiting = state.streams.some((s) => !s.content || s.content.type === "Loading");
      const names = [...new Set(groups.map((g) => g.addon.manifest.name))];
      if (!names.includes(addon)) addon = "";
      const pick = names.length > 1 ? select("Source", [{ value: "", label: "All sources" }, ...names.map((n) => ({ value: n, label: n }))], addon, (value) => {
        addon = value;
        showSources(m, state, video);
      }) : void 0;
      const title = episode && m.type === "series" ? [code2(episode), episode.title].filter(Boolean).join(" \xB7 ") : "Sources";
      const back = m.type === "series" && (m.videos?.length ?? 0) > 1 ? m.deepLinks?.metaDetailsVideos ?? void 0 : void 0;
      const rows2 = el("div", "mg-sources");
      const all = groups.filter((g) => !addon || g.addon.manifest.name === addon).flatMap((g) => (g.content?.content ?? []).map((stream) => ({ stream, from: g.addon.manifest.name, facts: factsOfSource(stream) })));
      const there = QUALITIES.filter((q) => all.some((s) => s.facts.quality === q));
      if (quality && !there.includes(quality)) quality = "";
      const chosen2 = all.filter((s) => !quality || s.facts.quality === quality);
      const playable = chosen2.filter((s) => s.stream.deepLinks?.player && !s.stream.deepLinks.externalPlayer?.web);
      const best = playable.length > 1 && playable.some((s) => s.facts.quality) ? playable[bestOf(playable.map((s) => s.facts))] : null;
      const draw = ({ stream, from, facts }, lead = false) => {
        const web = stream.deepLinks?.externalPlayer?.web;
        const player = stream.deepLinks?.player;
        const row = el("a", "mg-source");
        row.toggleAttribute("data-best", lead);
        const text = el("div", "mg-source-text");
        if (facts.quality) {
          const badges = el("div", "mg-source-badges");
          badges.append(...facts.badges.map((b) => el("span", "", b)));
          if (facts.flags) badges.append(el("span", "mg-source-flags", facts.flags));
          text.append(badges, el("p", "", [from, facts.line].filter(Boolean).join(" \xB7 ")));
          text.title = stream.description || stream.title || "";
          row.append(el("strong", "mg-source-quality", facts.quality), text);
          const end = el("div", "mg-source-end");
          if (facts.size) end.append(el("span", "", facts.size));
          if (facts.seeders !== void 0) end.append(el("span", "", `${facts.seeders} ${facts.seeders === 1 ? "seeder" : "seeders"}`));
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
            play2(player);
          });
        }
        return row;
      };
      if (there.length > 1) {
        const tabs = el("div", "mg-segments");
        tabs.setAttribute("role", "group");
        tabs.setAttribute("aria-label", "Quality");
        tabs.append(
          ...["", ...there].map((q) => {
            const tab = el("button", "mg-segment", q || "All");
            tab.type = "button";
            tab.classList.toggle("selected", q === quality);
            tab.setAttribute("aria-pressed", String(q === quality));
            tab.addEventListener("click", () => {
              quality = q;
              showSources(m, state, video);
              list.querySelector(".mg-segment.selected")?.focus({ preventScroll: true });
            });
            return tab;
          })
        );
        rows2.append(tabs);
      }
      if (best) rows2.append(el("h3", "mg-source-heading", "Best match"), draw(best, true), el("h3", "mg-source-heading", "Other sources"));
      rows2.append(...chosen2.filter((s) => s !== best).map((s) => draw(s)));
      if (waiting) rows2.append(el("p", "mg-note", "Looking for sources\u2026"));
      else if (groups.length === 0) {
        const none = el("p", "mg-note", "None of your add-ons has a source for this. ");
        const link = el("a", "", "Find more add-ons");
        link.href = "#/addons";
        none.append(link);
        rows2.append(none);
      }
      const count = all.length > 1 ? `${all.length} sources` : "";
      list.replaceChildren(heading(title, pick, back, count), rows2);
    };
    const show = async () => {
      const now = where();
      if (gone || !now) return;
      const state = await details().catch(() => void 0);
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
      if (now.video !== at.video) {
        at = now;
        closePerson?.();
      }
      const video = now.video ?? (meta.videos?.length ? null : meta.id);
      const listKey = JSON.stringify(
        video ? [video, state.streams.map((s) => [s.content?.type, s.content?.type === "Ready" ? s.content.content?.length : 0])] : [meta.id, (meta.videos ?? []).map((v) => [v.watched, v.progress])]
      );
      if (list.dataset.key === listKey) return;
      list.dataset.key = listKey;
      if (video) showSources(meta, state, video);
      else showEpisodes(meta);
    };
    const stop = onState(["meta_details"], () => void show());
    void show();
    const late = window.setInterval(() => void show(), 1500);
    const key2 = (event) => {
      if (document.querySelector(".mg-menu, .mg-palette, .mg-intro")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        if (sheet.querySelector(".mg-person-page:not([data-closing])")) closePerson?.();
        else close2?.();
      } else if (event.key === "Tab") {
        const top = sheet.querySelector(".mg-person-page:not([data-closing])") ?? sheet;
        const stops = [...top.querySelectorAll("button, a[href]")];
        const last = stops.length - 1;
        const spot = stops.indexOf(document.activeElement);
        if (event.shiftKey ? spot <= 0 : spot === last) {
          event.preventDefault();
          stops[event.shiftKey ? last : 0]?.focus();
        }
      }
    };
    window.addEventListener("keydown", key2, true);
    veil.addEventListener("click", (event) => {
      if (event.target === veil) close2?.();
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
      window.removeEventListener("keydown", key2, true);
      veil.dataset.closing = "";
      const done = () => veil.remove();
      sheet.addEventListener("animationend", (event) => event.target === sheet && done());
      window.setTimeout(done, 600);
      if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    close2 = (leave = true) => {
      close2 = null;
      vanish();
      if (leave) location.hash = pageBehind();
    };
    return vanish;
  }
  var current = null;
  function updateTitleSheet() {
    const at = routeOf() === "detail" ? where() : null;
    if (!at) delete document.documentElement.dataset[PLAIN];
    const plain2 = PLAIN in document.documentElement.dataset;
    if (current && (current.id !== at?.id || plain2)) {
      current.vanish();
      current = null;
      close2 = null;
    }
    if (at && !plain2 && !current) current = { id: at.id, vanish: open3(at) };
  }

  // src/plugins/glass-layout/toasts.ts
  var LEAVE_MS5 = 260;
  var calm4 = matchMedia("(prefers-reduced-motion: reduce)");
  function mountToasts() {
    return watch(byClass("toasts-container"), (box) => {
      const spots2 = /* @__PURE__ */ new Map();
      const measure = () => {
        spots2.clear();
        for (const node of box.children) {
          if (!(node instanceof HTMLElement)) continue;
          const base = box.getBoundingClientRect();
          spots2.set(node, new DOMRect(base.x + node.offsetLeft - box.scrollLeft, base.y + node.offsetTop - box.scrollTop, node.offsetWidth, node.offsetHeight));
        }
      };
      const changes = new MutationObserver((records) => {
        const before = new Map(spots2);
        for (const node of records.flatMap((r) => [...r.removedNodes])) {
          const spot = node instanceof HTMLElement ? before.get(node) : void 0;
          if (!(node instanceof HTMLElement) || !spot || node.isConnected) continue;
          node.style.cssText = `position:fixed;left:${spot.x}px;top:${spot.y}px;width:${spot.width + 1}px;box-sizing:border-box;margin:0;transition:none`;
          node.inert = true;
          document.body.append(node);
          void node.offsetWidth;
          node.style.transition = "";
          node.dataset.mgLeaving = "";
          setTimeout(() => node.remove(), LEAVE_MS5);
        }
        measure();
        if (calm4.matches) return;
        for (const [node, spot] of spots2) {
          const by = (before.get(node)?.y ?? spot.y) - spot.y;
          if (by) node.animate([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 400, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
        }
      });
      changes.observe(box, { childList: true });
      measure();
      return () => changes.disconnect();
    });
  }

  // src/plugins/glass-layout/tooltip.ts
  var FIRST_MS = 350;
  var LINGER_MS = 120;
  var GAP = 10;
  var EDGE5 = 8;
  var TIPPED = "[data-mg-tip]";
  var sideOf = (target) => target.closest("[data-mg-side]")?.dataset.mgSide ?? "below";
  function mountTooltips() {
    const tip = el("div", "mg-tip");
    tip.setAttribute("aria-hidden", "true");
    let target = null;
    let text = null;
    let timer = 0;
    let spot = { x: 0, y: 0 };
    const show = (next) => {
      clearTimeout(timer);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const moving = tip.hasAttribute("data-on");
      const words = el("span", "mg-tip-text", next.dataset.mgTip);
      if (next.dataset.mgKeys) words.append(el("kbd", "", next.dataset.mgKeys));
      if (!tip.isConnected) document.body.append(tip);
      tip.append(words);
      const box = next.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = words;
      const side = sideOf(next);
      const x = side === "right" ? box.right + GAP : box.left + box.width / 2 - width / 2;
      const y = side === "right" ? box.top + box.height / 2 - height / 2 : side === "above" ? box.top - GAP - height : box.bottom + GAP;
      const to = { x: Math.round(Math.max(EDGE5, Math.min(x, innerWidth - width - EDGE5))), y: Math.round(Math.max(EDGE5, Math.min(y, innerHeight - height - EDGE5))) };
      tip.toggleAttribute("data-moving", moving && !still);
      tip.style.width = `${width}px`;
      tip.style.height = `${height}px`;
      tip.style.transform = `translate(${to.x}px, ${to.y}px)`;
      tip.dataset.on = "";
      const old = text;
      if (moving && !still && old) {
        const down = side === "right" ? to.y >= spot.y : to.x >= spot.x;
        const roll = { duration: 320, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "both" };
        const from = down ? 100 : -100;
        words.animate([{ transform: `translateY(${from}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], roll);
        old.animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${-from}%)`, opacity: 0 }], roll).finished.then(
          () => old.remove(),
          () => old.remove()
        );
      } else old?.remove();
      text = words;
      spot = to;
      target = next;
    };
    const hide = () => {
      clearTimeout(timer);
      target = null;
      delete tip.dataset.on;
    };
    const over = (event) => {
      if (event.pointerType === "touch") return;
      const next = event.target instanceof Element ? event.target.closest(TIPPED) : null;
      if (next === target) return clearTimeout(timer);
      clearTimeout(timer);
      if (!next) {
        if (target) timer = window.setTimeout(hide, LINGER_MS);
        else timer = 0;
      } else if (target) show(next);
      else timer = window.setTimeout(() => next.isConnected && show(next), FIRST_MS);
    };
    const focus = (event) => {
      const next = event.target instanceof Element ? event.target.closest(TIPPED) : null;
      if (next?.matches(":focus-visible")) show(next);
    };
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("focusin", focus);
    window.addEventListener("focusout", hide);
    window.addEventListener("pointerdown", hide, { capture: true, passive: true });
    window.addEventListener("hashchange", hide);
    document.documentElement.addEventListener("pointerleave", hide);
    return () => {
      window.removeEventListener("pointerover", over);
      window.removeEventListener("focusin", focus);
      window.removeEventListener("focusout", hide);
      window.removeEventListener("pointerdown", hide, true);
      window.removeEventListener("hashchange", hide);
      document.documentElement.removeEventListener("pointerleave", hide);
      hide();
      tip.remove();
    };
  }

  // src/plugins/glass-layout/titles.css
  var titles_default = `/* What a title is and who is in it: details on hover, ratings, the cast, a
   person's page and the sources; and toasts. Every value comes from the Refract
   design system (the --ds-* and --mg-* variables). */

/* ---------- Pictures arriving ---------- */
[data-mg-fresh] {
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

:is(.mg-card-logo, .mg-hero-logo, .mg-sheet-logo) img {
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
}

/* ---------- Details on hover ---------- */
.mg-hover {
    position: fixed;
    z-index: 950;
    width: min(calc(var(--ds-space-96) * 3.9), calc(100vw - 2 * var(--ds-space-16)));
    padding: var(--ds-space-8);
    border: var(--ds-border-width-default) solid var(--mg-glass-edge);
    border-radius: var(--ds-radius-28);
    background: var(--mg-glass-fill-dense);
    -webkit-backdrop-filter: var(--mg-glass-blur);
    backdrop-filter: var(--mg-glass-blur);
    box-shadow: var(--ds-elevation-overlay);
    color: var(--ds-color-text-primary);
    animation: mg-hover-in var(--ds-motion-spring-spatial-fast-duration) var(--ds-motion-spring-spatial-fast-easing);
}

.mg-hover[data-closing] {
    pointer-events: none;
    animation: mg-hover-out var(--ds-motion-duration-medium) var(--ds-motion-easing-exit) forwards;
}

@keyframes mg-hover-in {
    from {
        opacity: 0;
        transform: scale(var(--mg-from-scale));
    }
}

@keyframes mg-hover-out {
    to {
        opacity: 0;
        transform: scale(var(--ds-motion-scale-enter));
    }
}

.mg-hover-art {
    position: relative;
    display: block;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    border-radius: var(--ds-radius-20);
    background: var(--mg-placeholder);
    color: var(--ds-color-white);
}

.mg-hover-picture,
.mg-hover-picture img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.mg-hover-picture::after {
    content: "";
    position: absolute;
    inset: 40% 0 0;
    background: linear-gradient(transparent, color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent));
}

.mg-hover-logo {
    position: absolute;
    inset: auto var(--ds-space-16) var(--ds-space-16);
    font: var(--ds-text-title-lg);
}

.mg-hover-logo img {
    display: block;
    max-width: 66%;
    max-height: var(--ds-space-64);
    object-fit: contain;
    object-position: 0 100%;
}

.mg-hover-body {
    display: grid;
    gap: var(--ds-space-8);
    padding: var(--ds-space-12) var(--ds-space-8) var(--ds-space-8);
    overflow: visible;
}

.mg-hover-facts {
    font: var(--ds-text-label-lg);
}

.mg-hover-story {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    overflow: hidden;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-hover .mg-actions {
    flex-wrap: nowrap;
    gap: var(--ds-space-8);
    margin-top: var(--ds-space-4);
}

/* Glass on glass would be mud: on the panel its buttons are a tint. */
:is(.mg-hover, .mg-peek) .mg-button:not(.mg-primary) {
    border-color: transparent;
    background: var(--mg-tint-hover);
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
}

.mg-hover .mg-round {
    margin-left: auto;
}

/* ---------- Ratings ---------- */
.mg-ratings {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-8);
    overflow: visible;
}

.mg-ratings:empty {
    display: none;
}

.mg-rating {
    display: inline-flex;
    gap: var(--ds-space-6);
    align-items: center;
    min-height: var(--ds-space-32);
    padding-inline: var(--ds-space-8) var(--ds-space-12);
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-hover);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    white-space: nowrap;
    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);
    transition: background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover);
}

.mg-rating:hover {
    background: var(--mg-tint-selected);
}

.mg-rating strong {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    font-variant-numeric: tabular-nums;
}

.mg-rating svg {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--ds-color-text-warning);
}

.mg-rating[data-source="Rotten Tomatoes"] svg {
    color: var(--ds-color-text-danger);
}

.mg-rating[data-source="Metacritic"] svg {
    color: var(--ds-color-text-success);
}

.mg-rating[data-source="TVmaze"] svg {
    color: var(--ds-color-text-info);
}

/* In the small card the mark says whose it is; the name is still read out. */
.mg-hover .mg-rating > span {
    display: none;
}

.mg-hover .mg-rating {
    min-height: var(--ds-size-target-pointer);
    padding-inline: var(--ds-space-6) var(--ds-space-8);
}

/* ---------- The cast ---------- */
.mg-cast {
    margin-top: var(--ds-space-16);
    overflow: visible;
    animation: mg-fade var(--ds-motion-duration-toast) var(--ds-motion-easing-hover);
}

.mg-cast h2,
.mg-person-work h2 {
    font: var(--ds-text-title-lg);
}

.mg-cast-list {
    display: flex;
    gap: var(--ds-space-8);
    margin-inline: calc(-1 * var(--ds-space-8));
    padding-block: var(--ds-space-12);
    overflow: auto hidden;
    overscroll-behavior-x: contain;
    scrollbar-width: none;
}

.mg-person {
    display: grid;
    flex: none;
    gap: var(--ds-space-2);
    justify-items: center;
    align-content: start;
    width: calc(var(--ds-space-96) + var(--ds-space-24));
    padding: var(--ds-space-8);
    border: 0;
    border-radius: var(--ds-radius-20);
    background: transparent;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    text-align: center;
    cursor: pointer;
    transition:
        background-color var(--ds-motion-duration-medium) var(--ds-motion-easing-hover),
        scale var(--ds-motion-duration-micro) var(--ds-motion-easing-hover);
}

.mg-person:hover {
    background: var(--mg-tint-hover);
}

.mg-person:active {
    scale: var(--ds-motion-scale-press);
}

.mg-person strong {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
}

.mg-person > :is(strong, span:last-child) {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    max-width: 100%;
    overflow: hidden;
}

.mg-person-face {
    position: relative;
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-80);
    height: var(--ds-space-80);
    margin-bottom: var(--ds-space-6);
    overflow: hidden;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-selected);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-title-lg);
}

.mg-person-face img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 15%;
}

/* ---------- One person ---------- */
.mg-person-page {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-sheet-fill);
    animation: mg-person-in var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

[data-mg-view="full"] .mg-person-page {
    background: var(--mg-page);
}

.mg-person-page[data-closing] {
    pointer-events: none;
    animation: mg-person-out var(--ds-motion-duration-long) var(--ds-motion-easing-exit) forwards;
}

@keyframes mg-person-in {
    from {
        opacity: 0;
        transform: translateX(var(--ds-space-48));
    }
}

@keyframes mg-person-out {
    to {
        opacity: 0;
        transform: translateX(var(--ds-space-48));
    }
}

.mg-person-back {
    position: absolute;
    top: var(--ds-space-32);
    left: var(--ds-space-32);
}

.mg-person-head {
    display: flex;
    gap: var(--ds-space-32);
    align-items: flex-start;
    max-width: calc(var(--ds-space-96) * 10);
    margin-inline: auto;
    padding: calc(var(--ds-space-96) + var(--ds-space-8)) var(--ds-space-40) var(--ds-space-32);
}

.mg-person-head .mg-person-face {
    width: calc(var(--ds-space-96) * 2);
    height: calc(var(--ds-space-96) * 2.6);
    border-radius: var(--ds-radius-28);
    font: var(--ds-text-display-lg);
}

.mg-person-text {
    display: grid;
    gap: var(--ds-space-8);
    justify-items: start;
    min-width: 0;
    overflow: visible;
}

.mg-person-text h1 {
    font: var(--ds-text-headline-md);
    letter-spacing: -0.02em;
}

.mg-person-known {
    font: var(--ds-text-title-sm);
}

.mg-person-story {
    max-width: 44rem;
    font: var(--ds-text-body-md);
}

.mg-person-facts {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-person-text .mg-button {
    margin-top: var(--ds-space-8);
}

.mg-person-work {
    max-width: calc(var(--ds-space-96) * 10);
    margin-inline: auto;
    padding-inline: var(--ds-space-40);
}

.mg-posters {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(calc(var(--ds-space-96) * 1.4), 1fr));
    gap: var(--ds-space-20) var(--ds-space-16);
    padding-block: var(--ds-space-16) var(--ds-space-32);
    overflow: visible;
}

.mg-poster {
    display: grid;
    gap: var(--ds-space-2);
    align-content: start;
    border-radius: var(--ds-radius-16);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
}

.mg-poster strong {
    overflow: hidden;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mg-poster-art {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 2 / 3;
    margin-bottom: var(--ds-space-4);
    padding: var(--ds-space-8);
    overflow: hidden;
    border-radius: inherit;
    background: var(--mg-tint-hover);
    text-align: center;
}

.mg-poster-art img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: scale var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing);
}

.mg-poster:hover img {
    scale: 1.04;
}

:is(.mg-rating, .mg-person, .mg-poster, .mg-hover-art, .mg-segment):focus-visible {
    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);
    outline-offset: calc(-1 * var(--ds-focus-ring-width));
}

@media (max-width: 720px) {
    .mg-person-head {
        flex-direction: column;
    }
}

/* ---------- Episodes to come ---------- */
.mg-episode-when {
    position: absolute;
    inset: auto auto var(--ds-space-8) var(--ds-space-8);
    padding: var(--ds-space-4) var(--ds-space-12);
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--ds-color-neutral-dark-1) 72%, transparent);
    color: var(--ds-color-white);
    font: var(--ds-text-label-md);
}

[data-coming] .mg-episode-still img {
    opacity: 0.6;
}

.mg-sheet-next {
    color: var(--mg-accent-text);
    font: var(--ds-text-title-sm);
}

/* ---------- Sources ---------- */
.mg-list-words {
    flex: 1;
    min-width: 0;
}

.mg-list-words p {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
}

.mg-segments {
    position: relative;
    display: flex;
    width: fit-content;
    margin: 0 var(--ds-space-16) var(--ds-space-8);
    padding: var(--ds-space-4);
    overflow: visible;
    border-radius: var(--ds-radius-full);
    background: var(--mg-tint-hover);
}

.mg-segment {
    height: var(--ds-space-32);
    padding-inline: var(--ds-space-16);
    border: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
    cursor: pointer;
}

.mg-segment.selected {
    background: var(--mg-tint-selected);
}

.mg-source-heading {
    padding: var(--ds-space-16) var(--ds-space-16) var(--ds-space-8);
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-lg);
}

.mg-source {
    content-visibility: auto;
    contain-intrinsic-size: auto var(--ds-space-80);
}

.mg-source-quality {
    flex: none;
    width: var(--ds-space-80);
    font: var(--ds-text-title-lg);
    font-variant-numeric: tabular-nums;
}

.mg-source-badges {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-4) var(--ds-space-6);
    align-items: center;
}

.mg-source-badges > span:not(.mg-source-flags) {
    padding: var(--ds-space-2) var(--ds-space-8);
    border-radius: var(--ds-radius-8);
    background: var(--mg-tint-selected);
    font: var(--ds-text-label-sm);
}

.mg-source .mg-source-badges + p {
    -webkit-line-clamp: 1;
    word-break: break-all;
}

.mg-source-end {
    display: grid;
    flex: none;
    justify-items: end;
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-label-md);
    font-variant-numeric: tabular-nums;
}

.mg-source-end > :first-child {
    color: var(--ds-color-text-primary);
    font: var(--ds-text-title-sm);
}

.mg-source[data-best],
.mg-source[data-best]:hover {
    background: var(--mg-action);
}

.mg-source[data-best]:hover {
    background: var(--mg-action-hover);
}

.mg-source[data-best] :is(strong, p, span, div, svg) {
    color: var(--ds-color-white);
}

.mg-source[data-best] .mg-source-badges > span:not(.mg-source-flags) {
    background: color-mix(in srgb, var(--ds-color-white) 20%, transparent);
}

/* ---------- Toasts ---------- */
[class*="toast-item-container-"][class] {
    display: flex;
    gap: var(--ds-space-12);
    align-items: center;
    width: fit-content;
    min-width: calc(var(--ds-space-96) * 2.5);
    max-width: calc(var(--ds-space-96) * 4);
    min-height: calc(var(--ds-space-48) + var(--ds-space-8));
    margin: 0 0 var(--ds-space-12) auto;
    padding: var(--ds-space-8) var(--ds-space-12) var(--ds-space-8) var(--ds-space-8);
    border-radius: var(--ds-radius-28);
    transform-origin: 100% 0;
    transition:
        opacity var(--ds-motion-duration-toast) var(--ds-motion-easing-toast),
        transform var(--ds-motion-duration-toast) var(--ds-motion-easing-toast);
}

@starting-style {
    [class*="toast-item-container-"][class] {
        opacity: 0;
        transform: translateX(var(--ds-space-64)) scale(var(--ds-motion-scale-enter));
    }
}

/* It goes back the way it came. */
[class*="toast-item-container-"][class][data-mg-leaving] {
    z-index: 1200;
    opacity: 0;
    transform: translateX(var(--ds-space-64)) scale(var(--ds-motion-scale-enter));
    transition-duration: var(--ds-motion-duration-drawer);
}

[class*="toast-item-container-"] > [class*="icon-container-"][class] {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-40);
    height: var(--ds-space-40);
    margin: 0;
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: color-mix(in srgb, var(--mg-toast, var(--ds-color-text-info)) 20%, transparent);
}

[class*="toast-item-container-"] > [class*="icon-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-md);
    height: var(--ds-size-icon-md);
    color: var(--mg-toast, var(--ds-color-text-info));
}

/* The mark lands a moment after its toast. */
[class*="toast-item-container-"] > [class*="icon-container-"] > [class*="icon-"] {
    transition: transform var(--ds-motion-spring-spatial-default-duration) var(--ds-motion-spring-spatial-default-easing) var(--ds-motion-duration-micro);
}

@starting-style {
    [class*="toast-item-container-"] > [class*="icon-container-"] > [class*="icon-"] {
        transform: scale(0.4);
    }
}

[class*="toast-item-container-"][class*="success-"] {
    --mg-toast: var(--ds-color-text-success);
}

[class*="toast-item-container-"][class*="error-"] {
    --mg-toast: var(--ds-color-text-danger);
}

[class*="toast-item-container-"][class*="alert-"] {
    --mg-toast: var(--ds-color-text-warning);
}

[class*="toast-item-container-"] > [class*="info-container-"][class] {
    display: grid;
    flex: 1;
    gap: var(--ds-space-2);
    min-width: 0;
    padding: 0;
}

[class*="toast-item-container-"] [class*="title-container-"][class] {
    font: var(--ds-text-title-sm);
}

[class*="toast-item-container-"] [class*="message-container-"][class] {
    color: var(--ds-color-text-secondary);
    font: var(--ds-text-body-sm);
    opacity: 1;
}

[class*="toast-item-container-"] > [class*="close-button-container-"][class] {
    display: grid;
    flex: none;
    place-items: center;
    width: var(--ds-space-32);
    height: var(--ds-space-32);
    margin: 0;
    padding: 0;
    border-radius: var(--ds-radius-full);
    background: transparent;
}

[class*="toast-item-container-"] > [class*="close-button-container-"]:is(:hover, :focus-visible) {
    background: var(--mg-tint-selected);
}

[class*="toast-item-container-"] > [class*="close-button-container-"] [class*="icon-"] {
    width: var(--ds-size-icon-sm);
    height: var(--ds-size-icon-sm);
}

@media (prefers-reduced-motion: reduce) {
    .mg-hover,
    .mg-person-page {
        animation: mg-fade var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }

    .mg-hover[data-closing],
    .mg-person-page[data-closing] {
        animation: mg-fade-out var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear) forwards;
    }

    [class*="toast-item-container-"][class] {
        transition: opacity var(--ds-motion-duration-reduced-fade) var(--ds-motion-easing-linear);
    }
}
`;

  // src/plugins/glass-layout/tv.css
  var tv_default = '/* TV Mode: larger, and led by the arrow keys. What is in focus is white, and\n   the rest steps back. Every value comes from the Refract design system. */\n\n:root:root[data-mg-tv] {\n    font-size: 125%;\n    --mg-top: calc(var(--ds-space-96) + var(--ds-space-48));\n    --mg-hero-height: 66vh;\n    --mg-card-gap: calc(var(--ds-space-24) + var(--ds-space-4));\n    --mg-card-width: calc((100vw - 2 * var(--mg-gutter) - 3 * var(--mg-card-gap)) / 4);\n    --mg-sheet-width: min(60rem, 57vw);\n    /* What has the focus, on any page. */\n    --mg-tv-focus: var(--ds-color-white);\n    --mg-tv-on-focus: var(--ds-color-neutral-dark-1);\n    --mg-tv-control: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);\n}\n\n/* ---------- Bar ---------- */\n[data-mg-tv] .mg-bar {\n    grid-template-columns: 1fr auto 1fr;\n    z-index: 2;\n}\n\n[data-mg-tv] .mg-name {\n    justify-self: end;\n}\n\n/* Over the fade the bar lays on a page that has moved. */\n[data-mg-tv] .mg-bar > * {\n    position: relative;\n}\n\n.mg-tv-middle,\n.mg-tv-tabs {\n    display: flex;\n    gap: var(--ds-space-4);\n    align-items: center;\n    overflow: visible;\n}\n\n.mg-tv-key,\n[data-mg-tv] .mg-tab {\n    display: flex;\n    gap: var(--ds-space-4);\n    align-items: center;\n    justify-content: center;\n    min-width: calc(var(--ds-space-48) + var(--ds-space-8));\n    height: calc(var(--ds-space-48) + var(--ds-space-8));\n    padding: 0 var(--ds-space-24);\n    border: var(--ds-border-width-default) solid transparent;\n    border-radius: var(--ds-radius-full);\n    background: transparent;\n    color: var(--ds-color-text-primary);\n    font: var(--ds-text-title-sm);\n    cursor: pointer;\n}\n\n.mg-tv-key {\n    padding: 0;\n}\n\n.mg-tv-key svg {\n    width: var(--ds-size-icon-lg);\n    height: var(--ds-size-icon-lg);\n}\n\n.mg-tv-account {\n    justify-self: start;\n    padding-inline: var(--ds-space-12);\n}\n\n.mg-tv-account svg:last-child {\n    width: var(--ds-size-icon-sm);\n    height: var(--ds-size-icon-sm);\n}\n\n[data-mg-tv] .mg-tab span,\n[data-mg-tv] .mg-tab.selected span {\n    color: inherit;\n    font: inherit;\n}\n\n[data-mg-tv] .mg-tab.selected {\n    background: var(--mg-tint-selected);\n    border-color: var(--mg-glass-edge);\n}\n\n[data-mg-tv] [data-searching] .mg-tab.selected:not(:focus) {\n    border-color: transparent;\n    background: transparent;\n}\n\n/* ---------- Focus ---------- */\n[data-mg-tv] :is(.mg-tab, .mg-tv-key, .mg-button, .mg-tv-cap, .mg-tv-word, .mg-tv-forget, .mg-category):focus:focus {\n    border-color: transparent;\n    outline: none;\n    background: var(--mg-tv-focus);\n    box-shadow: var(--ds-elevation-floating);\n    color: var(--mg-tv-on-focus);\n}\n\n[data-mg-tv] .mg-card:focus {\n    outline: calc(var(--ds-border-width-2) + var(--ds-border-width-1)) solid var(--mg-tv-focus);\n    outline-offset: calc(var(--ds-border-width-2) + var(--ds-border-width-1));\n}\n\n/* A white ring is lost on a white page. */\n[data-mg-tv][data-theme="light"] {\n    --mg-tv-ring: var(--ds-color-text-primary);\n}\n\n[data-mg-tv][data-theme="light"] :is(.mg-card):focus {\n    outline-color: var(--mg-tv-ring);\n}\n\n[data-mg-tv][data-theme="light"] :is(.mg-tab, .mg-tv-key, .mg-tv-cap, .mg-tv-word, .mg-tv-forget, .mg-category, .mg-sheet .mg-button):focus:focus {\n    background: var(--ds-color-bg-inverse);\n    color: var(--ds-color-text-inverse);\n}\n\n/* The ring says it; a card that grew as well would push into it. */\n[data-mg-tv] .mg-card:is(:hover, :focus-visible) .mg-card-art {\n    scale: 1;\n    box-shadow: none;\n}\n\n/* A row cuts off what leaves its box: the ring needs some of the room below. */\n[data-mg-tv] .mg-row-cards {\n    margin-bottom: calc(-1 * var(--ds-space-20));\n    scroll-snap-type: none;\n}\n\n[data-mg-tv] .mg-row {\n    margin-top: var(--ds-space-20);\n}\n\n[data-mg-tv] :is(.mg-row-grip, .mg-home-edit) {\n    display: none;\n}\n\n/* ---------- Home ---------- */\n[data-mg-tv] .mg-hero {\n    border-radius: calc(var(--ds-radius-32) + var(--ds-space-8));\n}\n\n[data-mg-tv] .mg-hero::after {\n    content: "";\n    position: absolute;\n    inset: 0;\n    border: var(--ds-border-width-default) solid var(--ds-color-white);\n    border-radius: inherit;\n    opacity: 0.22;\n    pointer-events: none;\n    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);\n}\n\n[data-mg-tv][data-mg-tv-at="hero"] .mg-hero::after {\n    opacity: 0.6;\n}\n\n[data-mg-tv] .mg-hero-facts::before {\n    content: attr(data-kind) " \xB7 ";\n}\n\n[data-mg-tv] .mg-hero .mg-button {\n    height: calc(var(--ds-space-64) - var(--ds-space-2));\n    padding-inline: var(--ds-space-24);\n    border-color: var(--mg-glass-edge);\n    background: var(--mg-tv-control);\n    color: var(--ds-color-white);\n}\n\n[data-mg-tv] .mg-rows {\n    transition: opacity var(--ds-motion-duration-long) var(--ds-motion-easing-hover);\n}\n\n[data-mg-tv]:is([data-mg-tv-at="hero"], [data-mg-tv-at="bar"]) .mg-rows {\n    opacity: 0.5;\n}\n\n/* ---------- Titles: a sheet in the middle ---------- */\n[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"]) {\n    align-items: center;\n}\n\n[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"])::before {\n    -webkit-backdrop-filter: var(--mg-glass-blur);\n    backdrop-filter: var(--mg-glass-blur);\n}\n\n[data-mg-tv] .mg-sheet-veil:not([data-mg-view="full"]) .mg-sheet {\n    height: 84vh;\n    border-radius: var(--ds-radius-32);\n}\n\n/* ---------- Search ---------- */\n.mg-tv-field {\n    display: flex;\n    gap: var(--ds-space-12);\n    align-items: center;\n    width: 24rem;\n    height: calc(var(--ds-space-48) + var(--ds-space-8));\n    margin-right: var(--ds-space-12);\n    padding: 0 var(--ds-space-8) 0 var(--ds-space-20);\n    border-radius: var(--ds-radius-full);\n    background: var(--mg-tint-selected);\n    color: var(--ds-color-text-primary);\n}\n\n.mg-tv-field:focus-within {\n    outline: var(--ds-focus-ring-width) solid var(--ds-color-text-primary);\n    outline-offset: var(--ds-focus-ring-offset);\n}\n\n.mg-tv-field > svg {\n    flex: none;\n    width: var(--ds-size-icon-md);\n    height: var(--ds-size-icon-md);\n}\n\n.mg-tv-field input {\n    flex: 1;\n    min-width: 0;\n    border: 0;\n    outline: none;\n    background: transparent;\n    color: inherit;\n    font: var(--ds-text-body-md);\n}\n\n.mg-tv-field input::placeholder {\n    color: var(--ds-color-text-secondary);\n}\n\n.mg-tv-field .mg-tv-clear {\n    width: var(--ds-space-40);\n    height: var(--ds-space-40);\n    padding: 0;\n    border-color: transparent;\n    background: transparent;\n}\n\n.mg-tv-field .mg-tv-clear[hidden] {\n    display: none;\n}\n\n.mg-tv-search {\n    position: absolute;\n    inset: 0;\n    z-index: 1;\n    display: block;\n    padding: var(--mg-top) 0 var(--ds-space-96);\n    overflow: hidden auto;\n    scrollbar-width: none;\n    background: var(--mg-page);\n    color: var(--ds-color-text-primary);\n    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);\n}\n\n[data-mg-route="player"] .mg-tv-search {\n    display: none;\n}\n\n.mg-tv-keys {\n    display: grid;\n    gap: var(--ds-space-8);\n    justify-content: center;\n    padding-block: var(--ds-space-16);\n    overflow: visible;\n}\n\n.mg-tv-line {\n    display: flex;\n    gap: var(--ds-space-8);\n    overflow: visible;\n}\n\n.mg-tv-cap {\n    display: grid;\n    place-items: center;\n    width: calc(var(--ds-space-64) + var(--ds-space-8));\n    height: calc(var(--ds-space-48) + var(--ds-space-8));\n    padding: 0;\n    border: 0;\n    border-radius: var(--ds-radius-16);\n    background: var(--mg-tint-hover);\n    color: var(--ds-color-text-primary);\n    font: var(--ds-text-title-md);\n    cursor: pointer;\n}\n\n.mg-tv-wide {\n    flex: 1;\n    width: auto;\n}\n\n.mg-tv-cap svg {\n    width: var(--ds-size-icon-lg);\n    height: var(--ds-size-icon-lg);\n}\n\n.mg-tv-found,\n.mg-tv-recent {\n    overflow: visible;\n}\n\n.mg-tv-recent {\n    margin-top: var(--ds-space-24);\n}\n\n.mg-tv-chips {\n    display: flex;\n    flex-wrap: wrap;\n    gap: var(--ds-space-12);\n    padding: var(--ds-space-16) var(--mg-gutter) 0;\n    overflow: visible;\n}\n\n.mg-tv-chip {\n    display: flex;\n    overflow: visible;\n    border-radius: var(--ds-radius-full);\n    background: var(--mg-tint-hover);\n}\n\n.mg-tv-word,\n.mg-tv-forget {\n    height: var(--ds-space-48);\n    border: 0;\n    border-radius: var(--ds-radius-full);\n    background: transparent;\n    color: var(--ds-color-text-primary);\n    font: var(--ds-text-body-md);\n    cursor: pointer;\n}\n\n.mg-tv-word {\n    padding: 0 var(--ds-space-20);\n}\n\n.mg-tv-forget {\n    display: grid;\n    place-items: center;\n    width: var(--ds-space-48);\n    padding: 0;\n}\n\n.mg-tv-forget svg {\n    width: var(--ds-size-icon-sm);\n    height: var(--ds-size-icon-sm);\n}\n\n.mg-tv-none {\n    display: grid;\n    gap: var(--ds-space-8);\n    justify-items: center;\n    padding-top: var(--ds-space-64);\n    color: var(--ds-color-text-secondary);\n    font: var(--ds-text-body-md);\n    text-align: center;\n}\n\n.mg-tv-none svg {\n    width: var(--ds-space-64);\n    height: var(--ds-space-64);\n    stroke-width: 1;\n}\n\n.mg-tv-none h2 {\n    color: var(--ds-color-text-primary);\n    font: var(--ds-text-title-lg);\n}\n\n/* ---------- Categories (in and out of TV Mode) ---------- */\n.mg-hero .mg-hero-pick {\n    position: absolute;\n    top: var(--ds-space-32);\n    left: var(--ds-space-40);\n    background: color-mix(in srgb, var(--ds-color-neutral-dark-3) 72%, transparent);\n}\n\n.mg-categories {\n    position: fixed;\n    inset: 0;\n    z-index: 950;\n    display: grid;\n    grid-template-rows: minmax(0, 1fr) auto;\n    gap: var(--ds-space-24);\n    justify-items: center;\n    padding-block: var(--ds-space-32);\n    background: var(--ds-color-surface-glass);\n    -webkit-backdrop-filter: var(--mg-glass-blur);\n    backdrop-filter: var(--mg-glass-blur);\n    color: var(--ds-color-text-primary);\n    animation: mg-fade var(--ds-motion-duration-long) var(--ds-motion-easing-hover);\n}\n\n.mg-categories[data-closing] {\n    opacity: 0;\n    pointer-events: none;\n    transition: opacity var(--ds-motion-duration-medium) var(--ds-motion-easing-exit);\n}\n\n.mg-categories-list {\n    display: flex;\n    flex-direction: column;\n    gap: var(--ds-space-4);\n    align-items: center;\n    width: 100%;\n    padding-block: 12vh;\n    overflow: hidden auto;\n    scrollbar-width: none;\n}\n\n.mg-category {\n    display: flex;\n    flex: none;\n    gap: var(--ds-space-12);\n    align-items: center;\n    min-height: calc(var(--ds-space-48) + var(--ds-space-8));\n    padding: 0 var(--ds-space-32);\n    border: 0;\n    border-radius: var(--ds-radius-full);\n    background: transparent;\n    color: var(--ds-color-text-secondary);\n    font: var(--ds-text-title-lg);\n    cursor: pointer;\n}\n\n.mg-category:is(:hover, [aria-current]) {\n    color: var(--ds-color-text-primary);\n}\n\n.mg-category:focus-visible {\n    outline: var(--ds-focus-ring-width) solid var(--ds-color-border-focus);\n    outline-offset: var(--ds-focus-ring-offset);\n    color: var(--ds-color-text-primary);\n}\n\n.mg-category svg {\n    width: var(--ds-size-icon-md);\n    height: var(--ds-size-icon-md);\n}\n';

  // src/plugins/glass-layout/tv-search.ts
  var DELAY_MS = 220;
  var FOUND = 20;
  var RECENT = "mg-searches";
  var RECENT_COUNT = 8;
  var KEYS3 = ["ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "0123456789"];
  function recent2() {
    try {
      const saved2 = JSON.parse(localStorage.getItem(RECENT) ?? "[]");
      return Array.isArray(saved2) ? saved2.filter((one) => typeof one === "string") : [];
    } catch {
      return [];
    }
  }
  var keepRecent = (list) => localStorage.setItem(RECENT, JSON.stringify(list.slice(0, RECENT_COUNT)));
  var shut2 = null;
  var closeTvSearch = () => shut2?.();
  function openTvSearch() {
    const bar4 = document.querySelector(".mg-bar");
    const find = bar4?.querySelector(".mg-tv-find");
    if (shut2 || !bar4 || !find) return;
    const field = el("label", "mg-tv-field");
    const input = el("input", "");
    input.type = "text";
    input.placeholder = "Films, shows, anime";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("aria-label", "Search titles");
    const clear = button("Clear", icon(GLYPHS.close), "round", () => write(""));
    clear.classList.replace("mg-round", "mg-tv-clear");
    field.append(icon(GLYPHS.search), input, clear);
    const layer2 = el("main", "mg-tv-search");
    layer2.setAttribute("aria-label", "Search");
    const keys = el("div", "mg-tv-keys");
    keys.setAttribute("role", "group");
    keys.setAttribute("aria-label", "Keyboard");
    const cap2 = (label2, press, glyph) => {
      const node = el("button", "mg-tv-cap", glyph ? void 0 : label2);
      node.type = "button";
      node.setAttribute("aria-label", label2);
      if (glyph) node.append(icon(glyph));
      node.addEventListener("click", press);
      return node;
    };
    KEYS3.forEach((letters, i) => {
      const line2 = el("div", "mg-tv-line");
      line2.append(...[...letters].map((letter) => cap2(letter, () => write(input.value + letter.toLowerCase()))));
      if (i === KEYS3.length - 1) {
        const space = cap2("Space", () => write(`${input.value} `));
        space.classList.add("mg-tv-wide");
        line2.append(space, cap2("Delete", () => write(input.value.slice(0, -1)), GLYPHS.erase));
      }
      keys.append(line2);
    });
    const found2 = el("div", "mg-tv-found");
    layer2.append(keys, found2);
    let timer = 0;
    let turn = new AbortController();
    const showRecent = () => {
      const words = recent2();
      if (!words.length) return [];
      const row = el("section", "mg-tv-recent");
      row.append(el("h2", "mg-row-title", "Recent searches"));
      const chips = el("div", "mg-tv-chips");
      for (const word of words) {
        const chip = el("span", "mg-tv-chip");
        const again = cap2(word, () => write(word));
        again.className = "mg-tv-word";
        const forget = cap2(
          `Forget ${word}`,
          () => {
            const next = chip.nextElementSibling ?? chip.previousElementSibling;
            keepRecent(recent2().filter((one) => one !== word));
            (next?.querySelector(".mg-tv-word") ?? keys.querySelector("button"))?.focus();
            if (chips.children.length === 1) row.remove();
            else chip.remove();
          },
          GLYPHS.close
        );
        forget.className = "mg-tv-forget";
        chip.append(again, forget);
        chips.append(chip);
      }
      row.append(chips);
      return [row];
    };
    const suggest = async (signal) => {
      found2.replaceChildren(...showRecent());
      const rows2 = await Promise.allSettled([
        once("movies/Trending", () => cinemeta("movie", "top", "Trending")),
        once("shows/Trending", () => cinemeta("series", "top", "Trending"))
      ]);
      if (signal.aborted) return;
      rows2.forEach((row, i) => {
        if (row.status === "fulfilled") found2.append(rowOf({ ...row.value, name: i ? "Trending shows" : "Trending movies", href: null }));
      });
    };
    const search = async (query, signal) => {
      try {
        const [movies, shows] = await Promise.all(["movie", "series"].map((type) => findTitles(type, query, signal)));
        if (signal.aborted) return;
        const rows2 = [["Movies", movies], ["Shows", shows]].filter(([, titles]) => titles.length);
        found2.replaceChildren(...rows2.map(([name, titles]) => rowOf({ key: name, name, titles: titles.slice(0, FOUND) })));
        if (rows2.length) return;
        const none = el("div", "mg-tv-none");
        none.setAttribute("role", "status");
        none.append(icon(GLYPHS.search), el("h2", "", "No matches"), el("p", "", `Nothing found for \u201C${query}\u201D`));
        found2.replaceChildren(none);
      } catch (error) {
        if (signal.aborted) return;
        found2.replaceChildren(el("p", "mg-tv-none", "Search did not answer. Try again in a moment."));
        StremioEnhancedAPI.logger.warn(`Search failed: ${error}`);
      }
    };
    const changed = () => {
      clearTimeout(timer);
      turn.abort();
      turn = new AbortController();
      const { signal } = turn;
      const query = input.value.trim();
      clear.hidden = !input.value;
      if (!query) return void suggest(signal);
      timer = window.setTimeout(() => void search(query, signal), DELAY_MS);
    };
    const write = (text) => {
      input.value = text;
      changed();
    };
    const opened = location.hash;
    const key2 = (event) => {
      const route = routeOf();
      if (event.metaKey || event.ctrlKey || event.altKey || route === "detail" || route === "player") return;
      if (document.querySelector(".mg-menu, .mg-palette")) return;
      const typing = event.target === input;
      if (event.key === "Escape") close3();
      else if (typing && event.key === "Enter") found2.querySelector(".mg-card")?.focus();
      else if (typing) return event.stopPropagation();
      else if (event.key === "Backspace") write(input.value.slice(0, -1));
      else if (event.key.length === 1 && (event.key !== " " || !event.target.closest("button, a"))) write(input.value + event.key);
      else return;
      event.preventDefault();
      event.stopPropagation();
    };
    const left = () => {
      const route = routeOf();
      if (route !== "detail" && route !== "player" && location.hash !== opened) close3(false);
    };
    const tab = (event) => event.target.closest(".mg-tab") && close3(false);
    found2.addEventListener("click", (event) => {
      const query = input.value.trim();
      if (query && event.target.closest(".mg-card")) keepRecent([query, ...recent2().filter((one) => one !== query)]);
    });
    input.addEventListener("input", changed);
    window.addEventListener("keydown", key2, true);
    window.addEventListener("hashchange", left);
    bar4.addEventListener("click", tab);
    find.replaceWith(field);
    bar4.dataset.searching = "";
    bar4.after(layer2);
    changed();
    input.focus({ preventScroll: true });
    const close3 = (back = true) => {
      shut2 = null;
      clearTimeout(timer);
      turn.abort();
      window.removeEventListener("keydown", key2, true);
      window.removeEventListener("hashchange", left);
      bar4.removeEventListener("click", tab);
      delete bar4.dataset.searching;
      field.replaceWith(find);
      layer2.remove();
      if (back) find.focus({ preventScroll: true });
    };
    shut2 = close3;
  }

  // src/plugins/glass-layout/index.ts
  var STYLES = { controls: controls_default, pages: pages_default, sheets: sheets_default, previews: previews_default, palette: palette_default, player: player_default, introduction: introduction_default, titles: titles_default, tv: tv_default };
  var quickLook = null;
  var hoverCards = null;
  function apply() {
    setAppearance(preference("appearance"));
    document.documentElement.toggleAttribute("data-mg-no-ambient", !preference("ambient"));
    if (preference("quickLook")) quickLook ??= mountQuickLook();
    else {
      quickLook?.();
      quickLook = null;
    }
    if (preference("hoverDetails")) hoverCards ??= mountHoverCards();
    else {
      hoverCards?.();
      hoverCards = null;
    }
  }
  async function init() {
    await loadPreferences();
    for (const [id, css] of Object.entries(STYLES)) injectStyle(`mg-${id}-style`, css);
    apply();
    onPreference(apply);
    followRoute(() => {
      updateAppearance();
      updateBar();
      updatePage();
      updateTitleSheet();
      if (document.documentElement.dataset.mgRoute === "player") clearSnow();
    });
    mountPaletteKeys();
    onTv(closeTvSearch);
    mountBar(() => isTv() ? openTvSearch() : openPalette());
    markSheets();
    mountPages();
    mountSettingsSheet();
    mountPlayers();
    mountToasts();
    mountArrivals();
    mountTooltips();
    introduceOnce();
  }
  init().catch((error) => StremioEnhancedAPI.logger.error(`Glass Layout failed to start: ${error}`));
})();
