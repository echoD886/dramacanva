import type { CanvasNodeData } from "@/types/canvas";

export function localDirectorEnabled() {
    return typeof document !== "undefined" && document.documentElement.dataset.director === "local";
}

export async function localRequest(path: string, value?: unknown, signal?: AbortSignal) {
    const response = await fetch(path, {
        signal,
        ...(value === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(value) }),
    });
    if (!response.ok) {
        const failure = await response.json().catch(() => ({}));
        throw new Error(failure.issues?.[0]?.message || failure.error || "Local director request failed");
    }
    return response;
}

export type LocalShot = { description: string; framing: "wide" | "medium" | "close" | "detail"; durationSeconds: number; dialogue: string };
export type Vec = [number, number, number];
export type SetObject = { id: string; kind: "actor" | "bench" | "table" | "sphere" | "box"; position: Vec; size: Vec; yaw: number; color: string };
export type StaticScene = { title: string; camera: { position: Vec; target: Vec; fov: number }; objects: SetObject[] };
export type LocalProject = { title: string; script: string; shots: (LocalShot & { scene: StaticScene })[] };

export async function splitScript(node: CanvasNodeData, script: string, signal: AbortSignal): Promise<LocalShot[]> {
    const { modelConfigured } = await (await localRequest("/health", undefined, signal)).json();
    const count = Number(node.metadata?.storyboardShotCount) || undefined;
    const seconds = Number(node.metadata?.storyboardShotDuration) || undefined;
    const response = modelConfigured
        ? await localRequest("/v1/storyboard_generate", { script, count }, signal)
        : await localRequest("/v1/project_from_text", { title: node.title || "Storyboard", script }, signal);
    const { shots } = (await response.json()) as { shots: LocalShot[] };
    return shots.map((shot) => ({ ...shot, durationSeconds: seconds || shot.durationSeconds }));
}
