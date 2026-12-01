export type MotionChoice = "auto" | "full" | "lite";

export const MOTION_KEY = "wbl-motion";
const SOFTWARE_GL_KEY = "wbl-soft-gl";
const SOFTWARE_GL = /swiftshader|llvmpipe|softpipe|software|basic render/i;

interface DeviceHints {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
}

export function readMotion(): MotionChoice {
    try {
        const stored = window.localStorage.getItem(MOTION_KEY);
        if (stored === "full" || stored === "lite") {
            return stored;
        }
    } catch (_error) {
        return "auto";
    }
    return "auto";
}

export function storeMotion(choice: MotionChoice): void {
    try {
        if (choice === "auto") {
            window.localStorage.removeItem(MOTION_KEY);
        } else {
            window.localStorage.setItem(MOTION_KEY, choice);
        }
    } catch (_error) {
        return;
    }
}

function cachedSoftwareGl(): boolean {
    try {
        const cached = window.sessionStorage.getItem(SOFTWARE_GL_KEY);
        if (cached === "1" || cached === "0") {
            return cached === "1";
        }
        const soft = softwareGl();
        window.sessionStorage.setItem(SOFTWARE_GL_KEY, soft ? "1" : "0");
        return soft;
    } catch (_error) {
        return softwareGl();
    }
}

function softwareGl(): boolean {
    try {
        const canvas = document.createElement("canvas");
        const gl = canvas.getContext("webgl");
        if (!gl) {
            return true;
        }
        const info = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return SOFTWARE_GL.test(renderer);
    } catch (_error) {
        return true;
    }
}

export function detectLowEnd(): boolean {
    const hints = navigator as Navigator & DeviceHints;
    const memory = hints.deviceMemory ?? Infinity;
    const cores = navigator.hardwareConcurrency || Infinity;
    if (hints.connection?.saveData || memory <= 2 || cores <= 2 || (cores <= 4 && memory <= 4)) {
        return true;
    }
    return cachedSoftwareGl();
}
