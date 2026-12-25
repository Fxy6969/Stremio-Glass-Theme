/**
 * Auto Skip: when an episode's recap, intro and credits are.
 *
 * Grown from Stremio Auto-Skip (github.com/Fxy6969/Stremio-Auto-Skip). The
 * times come from introdb.app, which viewers fill in; its answer is kept for a
 * week. Only the show's IMDb number, season and episode are sent.
 */
import { readable } from "../../core/net";

export interface Segment {
    kind: "recap" | "intro" | "outro";
    /** Seconds. */
    from: number;
    to: number;
}

export const SEGMENT_NAMES = { recap: "recap", intro: "intro", outro: "credits" } as const;

const API = "https://api.introdb.app/segments";
const KEPT_MS = 7 * 24 * 60 * 60 * 1000;
const KEY = "mg-skip:";
const TIMEOUT_MS = 8000;

type Answer = Partial<Record<Segment["kind"], { start_ms?: unknown; end_ms?: unknown } | null>>;

function read(answer: Answer): Segment[] {
    return (["recap", "intro", "outro"] as const).flatMap((kind) => {
        const from = Number(answer[kind]?.start_ms ?? NaN) / 1000;
        const to = Number(answer[kind]?.end_ms ?? NaN) / 1000;
        return Number.isFinite(from) && Number.isFinite(to) && from >= 0 && to - from >= 2 ? [{ kind, from, to }] : [];
    });
}

function remembered(key: string): Segment[] | null {
    try {
        const { until, segments } = JSON.parse(localStorage.getItem(key) ?? "null") ?? {};
        if (until > Date.now() && Array.isArray(segments)) return segments;
    } catch {
        // Not ours, or half written: ask again.
    }
    localStorage.removeItem(key);
    return null;
}

/** `video` is Stremio's id of an episode, such as tt0903747:1:2. */
export async function segmentsOf(video: string): Promise<Segment[]> {
    const [, show, season, episode] = video.match(/^(tt\d+):(\d+):(\d+)$/) ?? [];
    if (!show) return [];
    const key = KEY + video;
    const known = remembered(key);
    if (known) return known;
    const response = await fetch(readable(`${API}?imdb_id=${show}&season=${season}&episode=${episode}`), { signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (!response.ok && response.status !== 404) throw new Error(`introdb.app answered ${response.status}`);
    const segments = response.ok ? read(await response.json()) : [];
    try {
        localStorage.setItem(key, JSON.stringify({ until: Date.now() + KEPT_MS, segments }));
    } catch {
        // No room to remember it.
    }
    return segments;
}
