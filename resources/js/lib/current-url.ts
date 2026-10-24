import type { InertiaLinkProps } from '@inertiajs/react';

type Href = NonNullable<InertiaLinkProps['href']>;

const baseUrl = 'http://localhost';

export function urlPath(url: string): string {
    return new URL(url, baseUrl).pathname.replace(/\/+$/, '') || '/';
}

export function matchesUrl(
    href: Href,
    currentUrl: string,
    { parent = false, query = false } = {},
): boolean {
    try {
        const target = new URL(
            typeof href === 'string' ? href : href.url,
            baseUrl,
        );
        const current = new URL(currentUrl, baseUrl);
        const targetPath = urlPath(target.href);
        const currentPath = urlPath(current.href);
        const pathMatches =
            currentPath === targetPath ||
            (parent &&
                targetPath !== '/' &&
                currentPath.startsWith(`${targetPath}/`));

        if (!pathMatches || !query) {
            return pathMatches;
        }

        target.searchParams.sort();
        current.searchParams.sort();

        return (
            target.searchParams.toString() === current.searchParams.toString()
        );
    } catch {
        return false;
    }
}
