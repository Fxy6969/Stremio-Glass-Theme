/** The cast and the ratings on a title's page, and the page of one person. */
import { bindTitle, detailsOf, type Title } from "../../core/titles";
import { castOf, lifeOf, ownRating, ratingsOf, type Person, type Rating } from "../../core/people";
import { button, el, GLYPHS, icon, picture } from "../../core/ui";
import { preference } from "./preferences";

/** Each source by a mark of its own, drawn here: a star, a tomato, an M and a screen. */
const MARKS: Record<Rating["source"], string> = {
    IMDb: "|M12 3.200l2.700 5.500 6 .900-4.350 4.250 1.030 6L12 17l-5.380 2.850 1.030-6L3.300 9.600l6-.900z",
    "Rotten Tomatoes": "M12 7.500c.200-1.800 1-3 2.500-3.800|M12.700 8.100c1.500-.700 3-.600 4.600-1.500-1.400-1.300-3.600-1.300-5.200-.200-1.700-1.200-3.900-1-5.300.400 1.300.900 2.500.700 3.700 1.200C6.700 7.600 4 10 4 13.700 4 17.700 7.300 20.500 12 20.500s8-2.800 8-6.800c0-3.300-2.500-5.900-7.300-5.600z",
    Metacritic: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 15.500V9.200l4 4 4-4v6.300",
    TVmaze: "M4 7h16v11H4zM8 21h8M9 3.500l3 3.500 3-3.500",
};

const outside = (link: HTMLAnchorElement, url: string) => {
    link.href = url;
    link.target = "_blank";
    link.rel = "noreferrer";
};

function badge({ source, score, url }: Rating): HTMLElement {
    const node = el("a", "mg-rating");
    outside(node, url);
    node.dataset.source = source;
    node.setAttribute("aria-label", `${score} on ${source}. Opens ${source}`);
    node.append(icon(MARKS[source]), el("strong", "", score), el("span", "", source));
    return node;
}

/** What is known at once, and the rest when it comes. */
export function ratings(t: Title): HTMLElement {
    const node = el("div", "mg-ratings");
    const show = (list: Rating[]) => node.replaceChildren(...list.map(badge));
    show(ownRating(t));
    if (preference("people")) void ratingsOf(t).then(show, () => {});
    return node;
}

function face(p: Person): HTMLElement {
    const node = el("span", "mg-person-face", p.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(""));
    if (p.photo) {
        const shot = picture(p.photo, "");
        shot.loading = "lazy";
        node.append(shot);
    }
    return node;
}

export function cast(t: Title, open: (p: Person) => void): HTMLElement {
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
                one.addEventListener("click", () => open(p));
                return one;
            }),
        );
        node.replaceChildren(el("h2", "", "Cast"), list);
        node.hidden = false;
    }, () => {});
    return node;
}

const poster = (t: Title): HTMLElement => {
    const node = el("a", "mg-poster");
    node.href = detailsOf(t);
    const art = el("span", "mg-poster-art", t.name);
    const shot = picture(t.poster, "");
    shot.loading = "lazy";
    art.append(shot);
    node.append(art, el("strong", "", t.name), el("span", "", t.releaseInfo ?? ""));
    bindTitle(node, t);
    return node;
};

/** Laid over the title's page, inside its sheet. */
export function openPerson(sheet: HTMLElement, p: Person): () => void {
    const returnFocus = document.activeElement;
    const node = el("div", "mg-person-page");
    node.setAttribute("role", "region");
    node.setAttribute("aria-label", p.name);
    const back = button("Back to the title", icon(GLYPHS.back), "round", () => close());
    back.classList.add("mg-person-back");
    const head = el("div", "mg-person-head");
    const text = el("div", "mg-person-text");
    const known = el("p", "mg-person-known", p.role ? `Plays ${p.role}` : "");
    const story = el("p", "mg-person-story");
    text.append(el("h1", "", p.name), known, story);
    head.append(face(p), text);
    const work = el("section", "mg-person-work");
    work.append(el("p", "mg-note", "Looking up their life and work…"));
    const scroll = el("div", "mg-sheet-scroll");
    scroll.append(head, work);
    node.append(scroll, back);
    sheet.append(node);
    back.focus({ preventScroll: true });

    void lifeOf(p).then(
        (life) => {
            if (!life) return work.replaceChildren(el("p", "mg-note", "Wikidata and Wikipedia have nothing on this person."));
            if (life.photo) head.querySelector(".mg-person-face")?.replaceWith(face({ ...p, photo: life.photo }));
            if (life.known) known.textContent = [life.known, p.role && `plays ${p.role}`].filter(Boolean).join(" · ");
            story.textContent = life.story ?? "";
            const facts = el("p", "mg-person-facts", [life.born && `Born ${life.born}${life.from ? ` in ${life.from}` : ""}`, life.died && `Died ${life.died}`].filter(Boolean).join(" · "));
            text.append(facts);
            if (life.page) {
                const link = button("Read on Wikipedia", icon(GLYPHS.out), "plain", () => window.open(life.page, "_blank", "noreferrer"));
                text.append(link);
            }
            const grid = el("div", "mg-posters");
            grid.append(...life.work.map(poster));
            work.replaceChildren(...(life.work.length ? [el("h2", "", "Known for"), grid] : []));
        },
        () => work.replaceChildren(el("p", "mg-note", "Their page could not be loaded. Check the connection and open it again.")),
    );

    const close = () => {
        if ("closing" in node.dataset) return;
        node.dataset.closing = "";
        setTimeout(() => node.remove(), 220);
        if (returnFocus instanceof HTMLElement && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
    };
    return close;
}
