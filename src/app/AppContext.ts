import {createContext, type CSSProperties, useContext} from "react";
import type {PageId} from "./sky/constellations";
import type {Mode, SkyEngine} from "./sky/SkyEngine";

export interface AppState {
    sky: SkyEngine | null;
    scroller: HTMLElement | null;
    reduced: boolean;
    mode: Mode;
    page: PageId;
}

export const AppContext = createContext<AppState>({
    sky: null,
    scroller: null,
    reduced: false,
    mode: "dark",
    page: "accueil",
});

export function useApp(): AppState {
    return useContext(AppContext);
}

export function vars(values: Record<string, string | number>): CSSProperties {
    return values;
}

export function formatNumber(value: number, lang: string = document.documentElement.lang): string {
    return String(value).replace(/\B(?=(\d{3})+$)/g, lang.startsWith("en") ? "," : " ");
}

export function clamp(value: number, min: number, max: number): number {
    return value < min ? min : value > max ? max : value;
}
