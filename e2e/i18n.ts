import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

export type Lang = "fr" | "en";

type Tree = {[key: string]: Tree | string | string[]};

function load(lang: Lang): Tree {
    const file = fileURLToPath(new URL(`../src/locales/${lang}.json`, import.meta.url));
    return JSON.parse(readFileSync(file, "utf-8")) as Tree;
}

const LOCALES: Record<Lang, Tree> = {fr: load("fr"), en: load("en")};

function resolve(lang: Lang, key: string): Tree | string | string[] {
    let node: Tree | string | string[] = LOCALES[lang];
    for (const part of key.split(".")) {
        if (typeof node === "string" || Array.isArray(node) || !(part in node)) {
            throw new Error(`Missing ${lang} translation: ${key}`);
        }
        node = node[part];
    }
    return node;
}

export function tr(lang: Lang, key: string, values: Record<string, string | number> = {}): string {
    const node = resolve(lang, key);
    if (typeof node !== "string") {
        throw new Error(`Translation is not a string: ${key}`);
    }
    return node.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => String(values[name]));
}

export function trList(lang: Lang, key: string): string[] {
    const node = resolve(lang, key);
    if (!Array.isArray(node)) {
        throw new Error(`Translation is not a list: ${key}`);
    }
    return node;
}

export function trKeys(lang: Lang, key: string): string[] {
    const node = resolve(lang, key);
    if (typeof node === "string" || Array.isArray(node)) {
        throw new Error(`Translation is not a group: ${key}`);
    }
    return Object.keys(node);
}

export function topLevelKeys(lang: Lang): string[] {
    return Object.keys(LOCALES[lang]);
}
