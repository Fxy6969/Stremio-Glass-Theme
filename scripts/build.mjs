// Builds every mod into the single-file format Stremio Enhanced loads:
// dist/<id>.plugin.js and dist/<id>.theme.css, each starting with the
// metadata comment the app reads (@name, @description, @version, @author...).
//
//   npm run build           build once
//   npm run watch           rebuild on change
//   npm run install-local   build, then copy into this computer's Stremio Enhanced
import * as esbuild from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const BRANCH = "v27";
const RAW = `https://raw.githubusercontent.com/Fxy6969/Stremio-Glass-Theme/${BRANCH}/dist`;
const AUTHOR = "Fxy";

// The design system's tokens.css follows the OS light/dark setting. In Stremio
// dark is the default and the Glass Layout plugin picks light by setting
// <html data-theme="light">, so the dark block applies unless that is set.
const darkTokens = {
    name: "dark-tokens",
    setup(build) {
        build.onLoad({ filter: /opendesigner[\\/]build[\\/]css[\\/]tokens\.css$/ }, (args) => {
            const css = readFileSync(args.path, "utf8");
            const pinned = css.replace('[data-theme="dark"] {', ':root:root:not([data-theme="light"]) {');
            if (pinned === css) throw new Error("tokens.css has no [data-theme=\"dark\"] block to pin");
            return { contents: pinned, loader: "css" };
        });
    },
};

// Live glass redraws images from its own CORS copies, and hosts that send no
// CORS headers (Metahub's images. host, many add-ons) would come out as grey
// boxes. The app serves Stremio from its local server's /proxy/, which adds
// them to any image. On web.stremio.com, before that server is up, posters
// come from Metahub's live. host, which has the same posters with CORS (its
// backgrounds are different pictures). The page's own images are untouched.
const glassImage = `((u) => {
    if (location.pathname.startsWith("/proxy/")) {
        const { origin, pathname, search } = new URL(u, location.href);
        if (origin === location.origin || !/^https?:/.test(origin)) return u;
        return location.origin + "/proxy/d=" + encodeURIComponent(origin) + pathname + search;
    }
    return u.replace("://images.metahub.space/poster/", "://live.metahub.space/poster/");
})`;
// The library reads px, % and calc() background sizes only. Stremio sizes its
// seasonal scenery with clamp(), which then came out at full size in the glass.
const glassSize = `((size, box) => size.replace(/(calc|clamp|min|max)\\(([^()]*)\\)/g, (all, fn, args, at) => {
    const base = at === 0 ? box.width : box.height;
    const [a, b, c] = args.split(",").map((sum) => sum.trim().split(/\\s+(?=[+-]\\s)/).reduce((total, term) => {
        const value = parseFloat(term.replace(/\\s/g, ""));
        return total + (term.endsWith("%") ? (value / 100) * base : term.endsWith("px") ? value : NaN);
    }, 0));
    const px = fn === "calc" ? a : fn === "clamp" ? Math.max(a, Math.min(b, c)) : Math[fn](a, b);
    return Number.isFinite(px) ? px + "px" : all;
}))`;
const glassImages = {
    name: "glass-images",
    setup(build) {
        build.onLoad({ filter: /@moerat[\\/]liquid-glass[\\/]dist[\\/]chunks[\\/]capture-[^\\/]+\.js$/ }, (args) => {
            const js = readFileSync(args.path, "utf8");
            const patches = [
                ["t.src = e, t.decode()", `t.src = ${glassImage}(e), t.decode()`],
                ['let [r = "auto", i = "auto"] = e.split(" ")', `let [r = "auto", i = "auto"] = ${glassSize}(e, t).split(" ")`],
            ];
            const contents = patches.reduce((code, [from, to]) => {
                if (!code.includes(from)) throw new Error(`liquid-glass changed; update the glass-images patch for: ${from}`);
                return code.replace(from, () => to);
            }, js);
            return { contents, loader: "js" };
        });
    },
};

// In Safari's engine the library scrolls a hidden box without end to hold the
// page at 120 Hz. Those scrolls count as activity, so the glass never slept:
// 25% of a CPU core on a still page, 1% without it.
const glassSleeps = {
    name: "glass-sleeps",
    setup(build) {
        build.onLoad({ filter: /@moerat[\\/]liquid-glass[\\/]dist[\\/]chunks[\\/]scene-[^\\/]+\.js$/ }, (args) => {
            const js = readFileSync(args.path, "utf8");
            const contents = js.replace("let r = pt(), i = yt(", "let r = false, i = yt(");
            if (contents === js) throw new Error("liquid-glass changed; update the glass-sleeps patch");
            return { contents, loader: "js" };
        });
    },
};

// The library's React menu grows out of its button. The motion behind it is
// plain code in a shared chunk, but the package doesn't export it.
const menuMorph = {
    name: "menu-morph",
    setup(build) {
        build.onResolve({ filter: /^liquid-glass\/morph$/ }, () => {
            const dir = join(process.cwd(), "node_modules/@moerat/liquid-glass/dist/chunks");
            const chunk = readdirSync(dir).find((f) => f.startsWith("styles-"));
            return { path: join(dir, chunk), namespace: "menu-morph" };
        });
        build.onLoad({ filter: /.*/, namespace: "menu-morph" }, ({ path }) => {
            const js = readFileSync(path, "utf8");
            const names = { createMorph: "ue", retarget: "de", stepMorph: "fe", morphFrame: "pe" };
            const signs = ["function ue() {\n\treturn {\n\t\topen:", "function de(e, t, n) {\n\tlet r = +!!t;", "function fe(e, t) {\n\tlet n = e.open.value", "function pe(e, t) {\n\tlet { panel: n, button: r"];
            const missing = signs.find((sign) => !js.includes(sign));
            if (missing) throw new Error(`liquid-glass changed; update the menu-morph names for: ${missing}`);
            const as = Object.fromEntries([...js.matchAll(/(\w+) as (\w+)/g)].map(([, local, out]) => [local, out]));
            const list = Object.entries(names).map(([name, local]) => `${as[local]} as ${name}`);
            return { contents: `export { ${list.join(", ")} } from ${JSON.stringify(path)};`, loader: "js", resolveDir: dirname(path) };
        });
    },
};

const mods = [
    {
        kind: "theme",
        id: "refract",
        entry: "src/theme/refract.css",
        name: "Refract",
        description: "Liquid glass for Stremio: glass tabs, wide artwork and calm light and dark palettes. Pair it with the Glass Engine plugin for real refraction.",
    },
    {
        kind: "plugin",
        id: "glass-engine",
        entry: "src/plugins/glass-engine/index.ts",
        name: "Glass Engine [Refract]",
        description: "Real refracting liquid glass (WebGL2) on the top bar, menus and dialogs, and on buttons, switches and sliders while you use them. Falls back to the theme's blur glass.",
    },
    {
        kind: "plugin",
        id: "glass-layout",
        entry: "src/plugins/glass-layout/index.ts",
        name: "Glass Layout [Refract]",
        description: "The app around the theme: a bar at the top, bottom or side, titles as a sheet or full screen with trailers, a command bar (Cmd/Ctrl+K), a new player with a pause screen, Auto Skip for intros and recaps, and light and dark mode.",
    },
];

function header(mod, file) {
    return [
        "/**",
        ` * @name ${mod.name}`,
        ` * @description ${mod.description}`,
        ` * @version ${pkg.version}`,
        ` * @author ${AUTHOR}`,
        ` * @updateUrl ${RAW}/${file}`,
        ` * @source https://github.com/Fxy6969/Stremio-Glass-Theme/tree/${BRANCH}`,
        ` * @license MIT`,
        " */",
    ].join("\n");
}

function options(mod) {
    const file = `${mod.id}.${mod.kind}.${mod.kind === "theme" ? "css" : "js"}`;
    return {
        file,
        config: {
            entryPoints: [mod.entry],
            outfile: `dist/${file}`,
            bundle: true,
            minify: true,
            legalComments: "none",
            target: ["chrome130"],
            logLevel: "info",
            banner: { [mod.kind === "theme" ? "css" : "js"]: header(mod, file) },
            plugins: [darkTokens, glassImages, glassSleeps, menuMorph],
            ...(mod.kind === "plugin" && {
                format: "iife",
                loader: { ".css": "text" },
            }),
        },
    };
}

function modsDir() {
    const base =
        process.platform === "win32"
            ? process.env.APPDATA || join(homedir(), "AppData", "Roaming")
            : process.platform === "darwin"
              ? join(homedir(), "Library", "Application Support")
              : process.env.XDG_CONFIG_HOME || join(homedir(), ".config");
    return join(base, "stremio-enhanced");
}

function install(builds) {
    for (const { mod, file } of builds) {
        const dir = join(modsDir(), `${mod.kind}s`);
        mkdirSync(dir, { recursive: true });
        copyFileSync(join("dist", file), join(dir, file));
        console.log(`installed ${file} -> ${dir}`);
    }
}

const builds = mods.map((mod) => ({ mod, ...options(mod) }));

if (process.argv.includes("--watch")) {
    for (const { config } of builds) {
        const ctx = await esbuild.context(config);
        await ctx.watch();
    }
} else {
    await Promise.all(builds.map(({ config }) => esbuild.build(config)));
    if (process.argv.includes("--install")) install(builds);
}
