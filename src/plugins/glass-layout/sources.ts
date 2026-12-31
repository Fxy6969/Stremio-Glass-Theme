/** What an add-on writes about a source in free text, read into facts that can be compared. */
import type { Stream } from "../../core/titles";

export type Quality = "4K" | "1080p" | "720p" | "SD";
export const QUALITIES: Quality[] = ["4K", "1080p", "720p", "SD"];

export interface Facts {
    quality?: Quality;
    badges: string[];
    size?: string;
    seeders?: number;
    flags: string;
    /** Filmed off a screen. */
    poor: boolean;
    /** The file, or the first thing it is called. */
    line: string;
}

const BADGES: Array<[string, RegExp]> = [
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
    ["Cached", /⚡|\[(rd|ad|tb|pm|dl)\+\]/i],
];

export function factsOfSource(s: Stream): Facts {
    const text = [s.name, s.title, s.description].filter(Boolean).join("\n");
    const quality: Quality | undefined = /\b(2160p?|4k|uhd)\b/i.test(text) ? "4K" : /\b1080[pi]?\b/i.test(text) ? "1080p" : /\b720p?\b/i.test(text) ? "720p" : /\b(480|576|360)p\b|\bsd\b|dvdrip/i.test(text) ? "SD" : undefined;
    const seeders = text.match(/(?:👤|👥|🌱|seed(?:er)?s?:?)\s*(\d+)/iu)?.[1];
    return {
        quality,
        badges: BADGES.filter(([, shape]) => shape.test(text)).map(([name]) => name).filter((name, _, all) => name !== "HDR" || !all.includes("HDR10+")),
        size: text.match(/\b(\d+(?:[.,]\d+)?\s?[GM]i?B)\b/i)?.[1],
        seeders: seeders === undefined ? undefined : Number(seeders),
        flags: [...new Set(text.match(/[\u{1F1E6}-\u{1F1FF}]{2}/gu) ?? [])].slice(0, 5).join(" "),
        poor: /\b(cam|hdcam|telesync|hdts|ts|telecine|scr)\b/i.test(text.replace(/\n/g, " ")),
        line: (s.description || s.title || "").split("\n").find((l) => l.trim()) ?? "",
    };
}

/** The one to try first: as sharp as this screen can show, alive, and in the add-ons' own order. */
export function bestOf(all: Facts[]): number {
    const screen4k = screen.height * devicePixelRatio >= 1800;
    const order: Array<Quality | undefined> = screen4k ? ["4K", "1080p", "720p", undefined, "SD"] : ["1080p", "4K", "720p", undefined, "SD"];
    const cost = (f: Facts) => order.indexOf(f.quality) + (f.poor ? 20 : 0) + (f.seeders !== undefined && f.seeders < 3 && !f.badges.includes("Cached") ? 10 : 0);
    return all.reduce((best, f, i) => (cost(f) < cost(all[best]) ? i : best), 0);
}
