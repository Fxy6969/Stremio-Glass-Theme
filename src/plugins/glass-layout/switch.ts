/** An on/off switch: the markup of Stremio's own, so the theme and the live glass treat it as one. */
import { el } from "../../core/ui";

export function toggle(name: string, on: boolean, changed: (on: boolean) => void): HTMLElement {
    const node = el("div", `mg-switch toggle-container-mgown${on ? " checked" : ""}`);
    node.setAttribute("role", "switch");
    node.setAttribute("aria-label", name);
    node.setAttribute("aria-checked", String(on));
    node.tabIndex = 0;
    node.append(el("div", "toggle-mgown"));
    const flip = () => {
        on = !on;
        node.classList.toggle("checked", on);
        node.setAttribute("aria-checked", String(on));
        changed(on);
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
