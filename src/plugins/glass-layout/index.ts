/**
 * Glass Layout: the app around Stremio's data.
 *
 * One bar (bar.ts), Home, Movies, Shows and Anime (pages.ts), titles over them
 * (title-sheet.ts, trailer.ts), Settings (settings-sheet.ts), the player
 * (player.ts, flash.ts, splash.ts, skip.ts), the cast (people.ts), details on
 * hover (hover-card.ts), the command bar (palette.ts, commands.ts), Quick Look,
 * tooltips and the introduction. Every choice is in preferences.ts.
 */
import { injectStyle, type Cleanup } from "../../core/dom";
import { mountArrivals } from "./arrive";
import { setAppearance, updateAppearance } from "./appearance";
import { mountBar, updateBar } from "./bar";
import controlsCss from "./controls.css";
import { clearSnow } from "./effects";
import { mountHoverCards } from "./hover-card";
import introductionCss from "./introduction.css";
import { introduceOnce } from "./introduction";
import { mountPages, updatePage } from "./pages";
import pagesCss from "./pages.css";
import { mountPaletteKeys, openPalette } from "./palette";
import paletteCss from "./palette.css";
import { mountPlayers } from "./player";
import playerCss from "./player.css";
import { loadPreferences, onPreference, preference } from "./preferences";
import { mountQuickLook } from "./quick-look";
import { followRoute, markSheets } from "./route";
import { mountSettingsSheet } from "./settings-sheet";
import sheetsCss from "./sheets.css";
import previewsCss from "./previews.css";
import { updateTitleSheet } from "./title-sheet";
import { mountToasts } from "./toasts";
import { mountTooltips } from "./tooltip";
import titlesCss from "./titles.css";
import tvCss from "./tv.css";
import { closeTvSearch, openTvSearch } from "./tv-search";
import { isTv, onTv } from "./tv";

const STYLES = { controls: controlsCss, pages: pagesCss, sheets: sheetsCss, previews: previewsCss, palette: paletteCss, player: playerCss, introduction: introductionCss, titles: titlesCss, tv: tvCss };

let quickLook: Cleanup | null = null;
let hoverCards: Cleanup | null = null;

/** Bring the page in line with the choices; what is read when it is needed is not here. */
function apply(): void {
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

async function init(): Promise<void> {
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
    // The bar is made anew for TV Mode, and the field with it.
    onTv(closeTvSearch);
    mountBar(() => (isTv() ? openTvSearch() : openPalette()));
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
