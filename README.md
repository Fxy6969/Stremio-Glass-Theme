<img src="docs/logo/icon.svg" width="96" alt="">

# Refract (v27, work in progress)

[![A drop of glass falling onto the navigation bar and turning it to glass](docs/videos/drop.webp)](docs/videos/launch.mp4)

A liquid glass theme and plugins for [Stremio Enhanced](https://github.com/REVENGE977/stremio-enhanced).
v27 is a rebuild from scratch; the previous version lives on the `v26` branch.

Watch the [launch video](docs/videos/launch.mp4) or the [short version](docs/videos/launch-short.mp4) (36 and 23 seconds, no sound)

> [!IMPORTANT]
> - **Work in progress.** Expect bugs and changes.
> - **You need [Stremio Enhanced](https://github.com/REVENGE977/stremio-enhanced).** The regular Stremio app can't load themes or plugins.
> - **Only tested on macOS**, with [Stremio Enhanced for macOS 5.0.27-enhanced.5.2](https://github.com/REVENGE977/stremio-shell-ng-macos/releases/tag/5.0.27-enhanced.5.2). Windows, Linux and everything else are untested.
>
> **Testers wanted.** Feedback is welcome, above all from Windows and Linux: [open an issue](https://github.com/Fxy6969/Stremio-Glass-Theme/issues) with your system, your Stremio Enhanced version and what you saw.

This is an unofficial fan project. It is not affiliated with or endorsed by Stremio.

![A glass lens crossing the tabs, bending the letters and splitting their edges into colour](docs/videos/glass.webp)

![Home: a featured title in a card, its colours lighting the page, under glass tabs](docs/v27-home.jpg)

## See it move

![Scrolling down Home, row after row of titles](docs/videos/home.webp)

| | |
|---|---|
| ![Dragging the lens along the tabs](docs/videos/tabs.webp)<br>**The tabs** The lens follows the pointer and bends what is under it. | ![The bar at the bottom, with its sliding tooltip](docs/videos/dock.webp)<br>**The dock** The same bar at the bottom, as icons. |
| ![A glass switch dragged off and on](docs/videos/controls.webp)<br>**Controls** Switches turn to glass while you hold them. | ![A menu growing out of its button, then light mode](docs/videos/light-dark.webp)<br>**Menus, light and dark** Menus grow out of their button. |
| ![A title rising from its poster](docs/videos/titles.webp)<br>**Titles** They rise from their poster. | ![Settings previewing the two ways to open a title](docs/videos/previews.webp)<br>**Previews** Settings shows what each choice looks like. |
| ![The player's glass controls, and the widgets coming out of the More menu](docs/videos/player.webp)<br>**The player** Clear glass over the film. Widgets when you ask for them. | ![Dragging the seek bar to another scene](docs/videos/seek.webp)<br>**Seeking** The handle turns to glass while you drag. |
| ![Holding a card until it opens into a preview](docs/videos/quick-look.webp)<br>**Quick Look** Hold a card to see the title without leaving the page. | ![Pausing, and the film's artwork coming up](docs/videos/pause.webp)<br>**The pause screen** The title's artwork, and the time left. |
| ![The bar moving from the top to the bottom, then the side](docs/videos/bar.webp)<br>**The bar, your way** Top, bottom or side. | ![Home turning from dark to light](docs/videos/light.webp)<br>**Light mode** The whole app, in one go. |

![Typing in the command bar, then confetti](docs/videos/command-bar.webp)

The falling drop, the floating switch and the logo in the videos are 3D illustrations; everything else is the theme itself, filmed frame by frame.

The films on screen are Blender Studio's open movies, © Blender Foundation: [Sintel](https://durian.blender.org), Big Buck Bunny, Tears of Steel and Caminandes ([CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)), and Coffee Run, Spring and Charge ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)). Their stills are cropped, with titles set by us.

## What's here

| File (in `dist/`) | What it does |
|---|---|
| `refract.theme.css` | The theme: light and dark palettes, glass, switches, sliders and spring motion for Stremio's own pages. Works on its own (dark, with Stremio's navigation). |
| `glass-layout.plugin.js` | The app around it; see below. Needs the theme. |
| `glass-engine.plugin.js` | Optional. Real refracting [liquid glass](https://github.com/unzoid/liquid-glass) (WebGL2): the tabs' lens, menus that grow out of their button, dialogs, and buttons, switches and sliders while you use them. **Live glass** in its settings turns it off; the theme's blur glass takes over. |

## Glass Layout

- **The bar** (Home, Movies, Shows, Anime, search, account) sits along the top with names, or at the bottom or down the side as icons with a tooltip that slides from one to the next. <kbd>⌘1</kbd>–<kbd>⌘4</kbd> switch tabs.
- **Home, your way**: point at a row and drag the grip beside its name. The rows shrink so you can drop it where you want, type a new name or switch one off. *Edit Home* is also at the foot of Home, in the account menu and in the command bar; with the keyboard, the arrows move the row whose grip has the focus.
- **TV Mode** (account menu or command bar) fills the screen, makes everything larger and is led by the arrow keys, <kbd>Enter</kbd> and <kbd>Esc</kbd>. Moving along the tabs changes the page, and search has a keyboard on screen. Choose *Leave TV Mode* in the same menu to go back.
- **Categories** on the featured card of Home, Movies and Shows narrows the page to one, such as Comedy.
- **Details on hover**: rest the pointer on a card for its story, ratings, Play and My List.
- **Titles** open as a sheet or fill the window, and play their trailer, without sound. They show the ratings of IMDb, Rotten Tomatoes, Metacritic and TVmaze where there are any, and the cast: pick someone for their life and other work. An episode still to come says when, and can be opened all the same.
- **Sources** can be narrowed by quality, with what each add-on writes about them sorted into badges, size and seeders, and the best match for the screen first.
- **The command bar** (<kbd>⌘K</kbd>, both <kbd>⌘</kbd> keys at once, or <kbd>Ctrl+K</kbd>) finds titles, opens pages and turns settings; <kbd>Tab</kbd> fills in the rest of a word. It also knows *Confetti* and *Let it snow*.
- **The player** has a big play button in the middle and its other controls along the edges. The arrow keys say how far they skipped and how loud it is without bringing the controls up. While a film loads, its logo fills over its artwork; for a torrent that is its real progress. The pause screen shows the title's artwork and the time left.
- **Widgets** (clock, ends at, up next, sleep timer, weather) are off at first: *Show widgets* in the player's More menu puts them beside the play button, to drag anywhere.
- **Auto Skip** marks recaps, intros and credits on the player's seek bar, and skips them with a button or by itself. It grew out of [Stremio Auto-Skip](https://github.com/Fxy6969/Stremio-Auto-Skip).
- **The introduction** comes up on the first start and goes through all this by having you do it: drag a row, hold a card, pick light or dark, skip an intro, move with the arrow keys, open the command bar. Settings → *Show the introduction* plays it again.
- **Settings** fills the window with its pages down the side. Light and dark mode, Ambient light and Quick Look (hold a card, or press <kbd>Space</kbd> on it) are there too, and a small moving preview shows what each choice does.

![The command bar over Home](docs/v27-command-bar.jpg)

![The pause screen](docs/v27-pause.jpg)

### What it asks other sites for

Besides Stremio's own servers: `api.introdb.app` gets the IMDb number, season and episode you play (Settings → Intros and recaps → Off stops it), and
`trailerio.plaio.cc` gets the IMDb number of a title you open or rest the pointer on, to find its trailer, which then plays from the site that hosts it (Settings → Play trailers).
`query.wikidata.org`, `www.wikidata.org`, `en.wikipedia.org`, `commons.wikimedia.org` and, for shows, `api.tvmaze.com` get the IMDb number of a title you open or rest the pointer on, or the name of the person you pick, for the cast and ratings (Settings → Cast and ratings stops all of it).
The weather widget is off at first; once you type a city, `open-meteo.com` gets it.

## Install

You need [Stremio Enhanced](https://github.com/REVENGE977/stremio-enhanced); on a Mac, use the [version this was tested with](https://github.com/REVENGE977/stremio-shell-ng-macos/releases/tag/5.0.27-enhanced.5.2).

1. In Stremio Enhanced, open Settings → Themes → **Open Themes Folder**, and put `refract.theme.css` there.
2. Optionally, Settings → Plugins → **Open Plugins Folder**, and put `glass-layout.plugin.js` and `glass-engine.plugin.js` there.
3. Restart Stremio Enhanced, apply the theme and enable the plugins. Their settings are behind the gear on each card.

## Source

The files in `dist/` are ready to use. Their source is in `src/`; the build tooling isn't part of this repository.

```
src/
  core/dom.ts                 shared helpers: one page observer, hash-proof selectors, styles
  core/titles.ts              movies and series: Stremio's state, the saved library, Cinemeta
  core/people.ts              the cast, their lives and work, and ratings
  core/ui.ts                  buttons and icons the plugins add
  plugins/glass-layout/       the Glass Layout plugin
    preferences.ts            every choice, for the settings and the command bar
    bar.ts, menu.ts           the bar, and menus
    tooltip.ts                the tooltip that slides
    pages.ts, glow.ts         Home, Movies, Shows and Anime, and Ambient light
    home-layout.ts            the order, names and hiding of Home's rows, edited on Home
    categories.ts             the list of categories
    tv.ts, tv-search.ts       TV Mode: the arrow keys and full screen; its search
    title-sheet.ts            a title: episodes, sources, My List
    trailer.ts, sources.ts    its trailer; what add-ons write about a source, as facts
    people.ts                 its cast and ratings, and a person's page
    hover-card.ts             details on hover
    arrive.ts, toasts.ts      pictures fading in; toasts coming and going
    settings-sheet.ts         Stremio's settings, and this plugin's
    previews.ts, switch.ts    the small windows that show each choice; the on/off switch
    player.ts, skip.ts        the player and pause screen; when intros and recaps are
    flash.ts, splash.ts       what a key just did; the screen until the film starts
    widgets.ts, weather.ts    the player's widgets
    film.ts                   the film's own frames, under the player's glass
    palette.ts, commands.ts   the command bar, and what it can do
    introduction.ts           the introduction on the first start; its steps are in
                              introduction-steps.ts
    effects.ts                confetti and snow
    quick-look.ts             Quick Look
  plugins/glass-engine/       the Glass Engine plugin
    components.ts             which Stremio component becomes which glass one
    motion.ts                 press, lens, switch, slider and highlight behaviour
    menu.ts                   a menu growing out of its button
  theme/refract.css           the theme
```

Stremio Web's class names end in a build hash (`nav-tab-button-tW6qT`) that changes between releases,
so the theme and plugins match the stable part only (`[class*="nav-tab-button-"]`).

## Why it stays fast

Each live glass surface is redrawn whenever the page behind it moves, so only the bar, a title's close button
and Home's category button have them all the time (`whileUsed` in `motion.ts` lends one to the control in use). The library also kept a hidden box
scrolling to hold Safari's engine at 120 Hz, which never let the glass sleep; the build of
Glass Engine removes that.

## Known limits

- **Images under live glass.** Glass can only refract images whose server allows CORS. The app's local
  server adds that to every image; on web.stremio.com itself only Metahub posters get it, and other
  images show as neutral grey under the glass.
- **Content stays content.** Posters, episode and stream rows, cards and text inputs on the sign-in page
  are not glass: glass is for the controls above them.
- **Stremio's Board settings.** Glass Layout draws Home itself, so Stremio's Spotlight options change nothing there.
- **The player.** Video is drawn by mpv beneath the page, so glass can't refract it directly. Its controls are see-through and show the film itself, with light at their rims; the frosted panels stand on the app's stills of it, which can be seconds off. They shade it a little, so that their white symbols read on a bright film.

## Credits

The Liquid Glass is by **moerat** ([moerat.dev](https://moerat.dev)): the Glass Engine plugin is built on their [liquid-glass](https://github.com/unzoid/liquid-glass) library.

## Licence

MIT. The liquid-glass library is by Glass HQ and [moerat (unzoid)](https://github.com/unzoid/liquid-glass), MIT.
