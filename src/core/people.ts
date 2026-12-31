/**
 * Who is in a title, who they are, and what critics made of it.
 *
 * Wikidata has the cast, their other work and the scores; TVmaze has the cast
 * of shows with a photo each and a score of its own; Wikipedia says who someone
 * is. None needs a key. They are sent an IMDb number or an actor's name, and
 * no cookie or address of the page.
 */
import { linksOf, type Title } from "./titles";

export interface Person {
    name: string;
    role?: string;
    photo?: string;
    /** On Wikidata, such as Q38111. */
    item?: string;
}

export interface Life {
    photo?: string;
    /** "American actor" */
    known?: string;
    story?: string;
    page?: string;
    born?: string;
    died?: string;
    from?: string;
    work: Title[];
}

export interface Rating {
    source: "IMDb" | "Rotten Tomatoes" | "Metacritic" | "TVmaze";
    score: string;
    url: string;
}

const IMDB = /^tt\d+$/;
const CAST = 24;
const WORK = 40;

async function json<T>(url: string, accept = "application/json"): Promise<T> {
    const answer = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", headers: { Accept: accept } });
    if (!answer.ok) throw new Error(`${new URL(url).host} answered ${answer.status}`);
    return answer.json();
}

type Found = Partial<Record<string, { value: string }>>;
async function wikidata(query: string): Promise<Found[]> {
    const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(query)}`;
    return (await json<{ results: { bindings: Found[] } }>(url, "application/sparql-results+json")).results.bindings;
}

/** Ask once; what failed may be asked again. */
function kept<T>(ask: (key: string) => Promise<T>): (key: string) => Promise<T> {
    const answers = new Map<string, Promise<T>>();
    return (key) => {
        let answer = answers.get(key);
        if (!answer) {
            answer = ask(key);
            answers.set(key, answer);
            answer.catch(() => answers.delete(key));
        }
        return answer;
    };
}

const LABELS = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul". }';
const photoOf = (file: string | undefined, width: number) => file && `${file.replace("http://", "https://")}?width=${width}`;
const itemOf = (uri: string | undefined) => uri?.match(/Q\d+$/)?.[0];
const plain = (name: string) => name.normalize("NFD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

interface MazeShow {
    id: number;
    url: string;
    rating?: { average?: number | null };
}
const mazeShow = kept((id) => json<MazeShow>(`https://api.tvmaze.com/lookup/shows?imdb=${id}`));

async function mazeCast(id: string): Promise<Person[]> {
    const show = await mazeShow(id);
    const cast = await json<Array<{ person: { name: string; image?: { medium?: string } | null }; character: { name: string } }>>(`https://api.tvmaze.com/shows/${show.id}/cast`);
    return cast.map(({ person, character }) => ({ name: person.name, role: character.name, photo: person.image?.medium }));
}

const wikidataCast = kept(async (id): Promise<Person[]> => {
    const rows = await wikidata(
        `SELECT ?p ?pLabel ?photo ?role ?fame WHERE { ?f wdt:P345 "${id}"; p:P161 ?s. ?s ps:P161 ?p. ?p wikibase:sitelinks ?fame. OPTIONAL { ?s pq:P4633 ?said } OPTIONAL { ?s pq:P453/rdfs:label ?part FILTER(LANG(?part) = "en") } BIND(COALESCE(?said, ?part) AS ?role) OPTIONAL { ?p wdt:P18 ?photo } ${LABELS} } ORDER BY DESC(?fame) LIMIT 80`,
    );
    const people = new Map<string, Person>();
    for (const row of rows) {
        const item = itemOf(row.p?.value);
        const name = row.pLabel?.value;
        if (item && name && !/^Q\d+$/.test(name) && !people.has(item)) people.set(item, { name, item, role: row.role?.value, photo: photoOf(row.photo?.value, 240) });
    }
    return [...people.values()];
});

/** The names a title came with first, then the rest, each with what the two sources know. */
export async function castOf(t: Title): Promise<Person[]> {
    const billed = linksOf(t, "Cast").map((name): Person => ({ name }));
    if (!IMDB.test(t.id)) return billed;
    const [show, wiki] = await Promise.all([t.type === "series" ? mazeCast(t.id).catch(() => []) : [], wikidataCast(t.id).catch(() => [])]);
    const all = new Map<string, Person>();
    for (const one of [...billed, ...show, ...wiki]) {
        const known = all.get(plain(one.name));
        if (!known) all.set(plain(one.name), { ...one });
        else for (const key of ["role", "photo", "item"] as const) known[key] ??= one[key];
    }
    return [...all.values()].slice(0, CAST);
}

async function findItem(name: string): Promise<string | undefined> {
    const url = `https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&language=en&type=item&limit=6&search=${encodeURIComponent(name)}`;
    const found = (await json<{ search: Array<{ id: string; description?: string }> }>(url)).search;
    return (found.find((f) => /\b(actor|actress|comedian|film|television|voice|director|singer|presenter)\b/i.test(f.description ?? "")) ?? undefined)?.id;
}

const dayOf = (iso: string | undefined) => (iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) : undefined);

const lifeOfItem = kept(async (item): Promise<Life> => {
    const [facts, work] = await Promise.all([
        wikidata(
            `SELECT ?photo ?born ?died ?fromLabel ?page WHERE { VALUES ?p { wd:${item} } OPTIONAL { ?p wdt:P18 ?photo } OPTIONAL { ?p wdt:P569 ?born } OPTIONAL { ?p wdt:P570 ?died } OPTIONAL { ?p wdt:P19 ?from } OPTIONAL { ?page schema:about ?p; schema:isPartOf <https://en.wikipedia.org/> } ${LABELS} } LIMIT 1`,
        ),
        wikidata(
            `SELECT ?imdb ?fLabel (MIN(?day) AS ?first) (SAMPLE(?seasons) AS ?show) ?fame WHERE { ?f wdt:P161 wd:${item}; wdt:P345 ?imdb; wikibase:sitelinks ?fame. OPTIONAL { ?f wdt:P577 ?day } OPTIONAL { ?f wdt:P580 ?day } OPTIONAL { ?f wdt:P2437|wdt:P1113 ?seasons } ${LABELS} } GROUP BY ?imdb ?fLabel ?fame ORDER BY DESC(?fame) LIMIT ${WORK}`,
        ),
    ]);
    const about = facts[0] ?? {};
    const title = about.page?.value.split("/wiki/")[1];
    const page = title
        ? await json<{ description?: string; extract?: string; thumbnail?: { source: string } }>(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`).catch(() => null)
        : null;
    return {
        photo: photoOf(about.photo?.value, 480) ?? page?.thumbnail?.source,
        known: page?.description,
        story: page?.extract,
        page: about.page?.value,
        born: dayOf(about.born?.value),
        died: dayOf(about.died?.value),
        from: about.fromLabel?.value,
        work: work.flatMap((row): Title[] => {
            const id = row.imdb?.value ?? "";
            const name = row.fLabel?.value ?? "";
            if (!IMDB.test(id) || !name || /^Q\d+$/.test(name)) return [];
            return [{ id, name, type: row.show ? "series" : "movie", releaseInfo: row.first?.value.slice(0, 4), poster: `https://images.metahub.space/poster/medium/${id}/img` }];
        }),
    };
});

export async function lifeOf(person: Person): Promise<Life | null> {
    const item = person.item ?? (await findItem(person.name));
    return item ? lifeOfItem(item) : null;
}

const critics = kept(async (id): Promise<Rating[]> => {
    const rows = await wikidata(
        `SELECT ?by ?how ?score ?day ?rt ?mc WHERE { ?f wdt:P345 "${id}". OPTIONAL { ?f wdt:P1258 ?rt } OPTIONAL { ?f wdt:P1712 ?mc } ?f p:P444 ?s. ?s ps:P444 ?score; pq:P447 ?by. OPTIONAL { ?s pq:P459 ?how } OPTIONAL { ?s pq:P585 ?day } } ORDER BY DESC(?day)`,
    );
    const score = (by: string, shape: RegExp, not?: string) =>
        rows.find((r) => itemOf(r.by?.value) === by && shape.test(r.score?.value ?? "") && (!not || itemOf(r.how?.value) !== not))?.score?.value;
    // Q108403540 is Rotten Tomatoes' average mark, which is not its percentage.
    const tomatoes = score("Q105584", /^\d+%$/, "Q108403540");
    const meta = score("Q150248", /^\d+\/100$/);
    const at = rows[0] ?? {};
    return [
        ...(tomatoes ? [{ source: "Rotten Tomatoes" as const, score: tomatoes, url: `https://www.rottentomatoes.com/${at.rt?.value ?? ""}` }] : []),
        ...(meta ? [{ source: "Metacritic" as const, score: meta.replace("/100", ""), url: `https://www.metacritic.com/${at.mc?.value ?? ""}` }] : []),
    ];
});

/** What Stremio already knows, at once. */
export function ownRating(t: Title): Rating[] {
    const score = linksOf(t, "imdb")[0];
    return score && IMDB.test(t.id) ? [{ source: "IMDb", score, url: `https://www.imdb.com/title/${t.id}/` }] : [];
}

export async function ratingsOf(t: Title): Promise<Rating[]> {
    if (!IMDB.test(t.id)) return ownRating(t);
    const [found, show] = await Promise.all([critics(t.id).catch(() => []), t.type === "series" ? mazeShow(t.id).catch(() => null) : null]);
    const maze = show?.rating?.average;
    return [...ownRating(t), ...found, ...(show && maze ? [{ source: "TVmaze" as const, score: String(maze), url: show.url }] : [])];
}
