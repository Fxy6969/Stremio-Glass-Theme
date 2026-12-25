/** The library's menu motion. It ships but is not exported; scripts/build.mjs finds it. */
declare module "liquid-glass/morph" {
    import type { Rect } from "@moerat/liquid-glass";
    interface Spring {
        value: number;
        velocity: number;
        target: number;
    }
    export interface Morph {
        readonly open: Spring;
        readonly trigger: Spring;
    }
    export function createMorph(): Morph;
    export function retarget(morph: Morph, opening: boolean, instant: boolean): void;
    export function stepMorph(morph: Morph, dt: number): boolean;
    export function morphFrame(
        morph: Morph,
        at: { panel: Rect; button: Rect; pressed?: Rect; seedless: boolean; listbox?: boolean; side: "top" | "bottom" | "left" | "right"; radius: number },
    ): {
        panel: Rect;
        button: Rect;
        corner: number;
        buttonScale: number;
        merge: number;
        grown: number;
        contentAlpha: number;
        contentScale: number;
        shift: { x: number; y: number };
        anchorRest: string;
    };
}
