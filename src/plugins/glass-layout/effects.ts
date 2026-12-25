/** Confetti and snow, drawn over the app and never in the way of a click. */
import { el } from "../../core/ui";

const PIECES = 160;
const FLAKES = 130;
const CONFETTI = ["--ds-color-action-light-9", "--ds-color-decor-switch-on", "--ds-color-warning-light-9", "--ds-color-decor-wash-cool", "--ds-color-decor-wash-teal", "--ds-color-white"];
const colour = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

interface Layer {
    canvas: HTMLCanvasElement;
    stop(): void;
}

/** A full-window canvas; `draw` gets the seconds since the last frame and returns false when done. */
function layer(draw: (c: CanvasRenderingContext2D, dt: number, width: number, height: number) => boolean): Layer {
    const canvas = el("canvas", "mg-effect");
    canvas.setAttribute("aria-hidden", "true");
    const context = canvas.getContext("2d");
    const scale = Math.min(devicePixelRatio || 1, 2);
    const fit = () => {
        canvas.width = innerWidth * scale;
        canvas.height = innerHeight * scale;
    };
    fit();
    window.addEventListener("resize", fit);
    document.body.append(canvas);
    let last = 0;
    let frame = 0;
    const stop = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", fit);
        canvas.remove();
    };
    const step = (now: number) => {
        const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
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

/** Two bursts from the bottom corners. */
export function confetti(): void {
    const colours = CONFETTI.map(colour);
    const pieces = Array.from({ length: PIECES }, (_, i) => {
        const left = i % 2 === 0;
        const angle = (left ? -62 : -118) + (Math.random() - 0.5) * 44;
        const speed = innerHeight * (1.1 + Math.random() * 0.95);
        return {
            x: left ? -10 : innerWidth + 10,
            y: innerHeight * 0.92,
            vx: Math.cos((angle * Math.PI) / 180) * speed * 0.75,
            vy: Math.sin((angle * Math.PI) / 180) * speed,
            size: 6 + Math.random() * 6,
            long: 0.45 + Math.random() * 0.9,
            spin: Math.random() * 6,
            turn: (Math.random() - 0.5) * 11,
            colour: colours[i % colours.length],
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
            c.scale(1, Math.cos(p.spin)); // Turning over as it falls.
            c.fillStyle = p.colour;
            c.fillRect(-p.size / 2, (-p.size * p.long) / 2, p.size, p.size * p.long);
            c.restore();
        }
        return left > 0;
    });
}

let snowing: (Layer & { ending: boolean }) | null = null;
export const isSnowing = () => Boolean(snowing && !snowing.ending);

/** Let it snow, or let it stop: what is in the air still lands. */
export function snow(): void {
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
            // Asked to stop, flakes still above the window stay there.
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

/** Nothing falls over a film. */
export function clearSnow(): void {
    snowing?.stop();
    snowing = null;
}
