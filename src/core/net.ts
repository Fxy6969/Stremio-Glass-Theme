/** Another site's address, by way of the app's local server, which lets the page read what comes back. */
export function readable(url: string): string {
    const { origin, pathname, search } = new URL(url, location.href);
    if (!location.pathname.startsWith("/proxy/") || origin === location.origin) return url;
    return `${location.origin}/proxy/d=${encodeURIComponent(origin)}${pathname}${search}`;
}
