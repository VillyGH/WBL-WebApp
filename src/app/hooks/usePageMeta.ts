import {useEffect} from "react";
import {PATHS, SITE} from "../data/site";
import type {PageId} from "../sky/constellations";

export function usePageMeta(page: PageId, description: string): void {
    useEffect(() => {
        document.querySelector("meta[name='description']")?.setAttribute("content", description);
    }, [description]);

    useEffect(() => {
        if (page === "introuvable") {
            const robots = document.createElement("meta");
            robots.name = "robots";
            robots.content = "noindex";
            document.head.append(robots);
            return () => robots.remove();
        }
        const address = `https://${SITE}${PATHS[page]}`;
        const canonical = document.createElement("link");
        canonical.rel = "canonical";
        canonical.href = address;
        document.head.append(canonical);
        document.querySelector("meta[property='og:url']")?.setAttribute("content", address);
        return () => canonical.remove();
    }, [page]);
}
