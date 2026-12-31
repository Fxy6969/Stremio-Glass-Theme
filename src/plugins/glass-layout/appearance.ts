/** Light and dark mode: sets <html data-theme>, which the theme and the live glass follow. */
export type Appearance = "dark" | "light" | "auto";
export const isAppearance = (value: unknown): value is Appearance => value === "dark" || value === "light" || value === "auto";

const system = matchMedia("(prefers-color-scheme: light)");
let chosen: Appearance = "dark";

export const isLight = () => (chosen === "auto" ? system.matches : chosen === "light");
export const chosenAppearance = () => chosen;

/** Controls over a video are light on dark in either mode. */
export function updateAppearance(): void {
    document.documentElement.dataset.theme = isLight() && document.documentElement.dataset.mgRoute !== "player" ? "light" : "dark";
}
system.addEventListener("change", updateAppearance);

export function setAppearance(value: Appearance): void {
    chosen = value;
    updateAppearance();
}
