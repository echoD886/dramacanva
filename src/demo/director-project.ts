import { nanoid } from "nanoid";
import { CanvasNodeType, type CanvasNodeData, type StoryboardRow } from "@/types/canvas";
import type { CanvasProject } from "@/stores/canvas/use-canvas-store";
import type { DirectorScene } from "@/types/director";
import { createCanvasNode, createStoryboardRow } from "@/lib/canvas/canvas-project-domain";
import { createDirectorActor, createDirectorObject, createDirectorScene } from "@/lib/canvas/director/director-scene-data";
import { directorRowFingerprint, directorSceneForShot, savedWorldEngineShot } from "@/lib/canvas/director/director-shot-state";
import { directorCardSize } from "@/lib/canvas/director/director-card-size";
import { resolvePrevisShotFov } from "@/lib/canvas/previs/previs-optics";
import { localRequest, type LocalProject, type LocalShot, type StaticScene, type Vec, type SetObject } from "./director-api";

export function scriptRows(shots: LocalShot[]) {
    return shots.map((s, i) =>
        createStoryboardRow(i + 1, {
            durationSeconds: s.durationSeconds,
            dialogue: s.dialogue,
            plotDescription: s.description,
            videoMotionPrompt: s.description,
            shotSize: s.framing,
        }),
    );
}

function fromScene(data: StaticScene, script: CanvasNodeData, row: StoryboardRow) {
    const world = createDirectorScene(data.title);
    world.objects = data.objects.map((item) => {
        const position: Vec = [...item.position];
        const primitive = item.kind === "box" || item.kind === "sphere";
        if (primitive) position[1] += item.size[1] / 2;
        const object =
            item.kind === "actor"
                ? createDirectorActor(item.id, position, item.color)
                : createDirectorObject(item.kind === "sphere" ? "sphere" : "box", item.id, position, item.color);
        object.id = item.id;
        if (item.kind === "table") object.stageProp = "conference-table";
        if (item.kind === "bench") object.stageProp = "bench";
        object.transform.rotation[1] = (item.yaw * Math.PI) / 180;
        object.transform.scale = [...item.size];
        return object;
    });
    const camera = world.cameras[0];
    camera.transform.position = [...data.camera.position];
    camera.target = [...data.camera.target];
    camera.fov = data.camera.fov;
    camera.focalLength = 18 / ((Math.tan((camera.fov * Math.PI) / 360) * 16) / 9);
    const shot = world.shots[0];
    shot.aspectRatio = "16:9";
    shot.name = String(row.shotNumber).padStart(2, "0");
    shot.duration = row.durationSeconds;
    shot.prompt = row.videoMotionPrompt || row.plotDescription;
    shot.sourceStoryboardNodeId = script.id;
    shot.sourceStoryboardRowId = row.id;
    shot.sourceFingerprint = directorRowFingerprint(row, shot.aspectRatio);
    return world;
}

export async function staticPrevis(script: CanvasNodeData, row: StoryboardRow, current?: DirectorScene, id?: string) {
    const scene = current ? structuredClone(current) : fromScene(await (await localRequest("/v1/scene_preset", { location: "office" })).json(), script, row);
    const shot = scene.shots.find((s) => s.id === id) || scene.shots[0];
    shot.duration = row.durationSeconds;
    shot.prompt = row.videoMotionPrompt || row.plotDescription;
    shot.sourceFingerprint = directorRowFingerprint(row, shot.aspectRatio || "16:9");
    return { scene, shot };
}

export function asWorkspace(data: LocalProject): Partial<CanvasProject> {
    const rows = scriptRows(data.shots);
    const script = createCanvasNode(
        CanvasNodeType.Script,
        { x: 0, y: 0 },
        {
            composerContent: data.script,
            storyboard: { rows, visibleColumns: ["shotNumber", "durationSeconds", "videoMotionPrompt", "dialogue", "assets"], referenceNodeIds: [] },
        },
    );
    script.position = { x: 0, y: 0 };
    script.title = data.title;
    const directorScenes = data.shots.map((s, i) => fromScene(s.scene, script, rows[i]));
    const cards = directorScenes.map((scene, i) => {
        const shot = scene.shots[0];
        const node = createCanvasNode(
            CanvasNodeType.Video,
            { x: 0, y: 0 },
            {
                workflowKind: "shot",
                workflowTitle: shot.name,
                shotIndex: i + 1,
                directorSceneId: scene.id,
                directorShotId: shot.id,
                directorSourceStoryboardNodeId: script.id,
                directorSourceStoryboardRowId: rows[i].id,
                prompt: shot.prompt,
            },
        );
        node.title = shot.name;
        Object.assign(node, directorCardSize(shot.aspectRatio));
        node.position = { x: script.width + 80, y: i * (node.height + 60) };
        return node;
    });
    const connections = cards.map((card, i) => ({
        id: nanoid(),
        fromNodeId: script.id,
        toNodeId: card.id,
        fromHandleId: "row:" + rows[i].id,
        storyboardRowId: rows[i].id,
    }));
    const k = Math.max(0.15, Math.min(1, (window.innerWidth - 160) / (script.width + cards[0].width + 80), (window.innerHeight - 180) / script.height));
    return { title: data.title, nodes: [script, ...cards], connections, directorScenes, starterMode: "freeform", viewport: { x: 80, y: 100, k } };
}

export async function loadDirectorProject(id: string) {
    const data = id === "sample" ? await (await localRequest("/sample.json")).json() : (await (await localRequest("/v1/project_open", { id })).json()).project;
    return asWorkspace(data);
}

function staticScene(source: DirectorScene, shotId: string): StaticScene {
    const world = savedWorldEngineShot(source, shotId) || directorSceneForShot(source, shotId);
    const shot = world.shots.find((s) => s.id === shotId) || world.shots[0];
    const camera = world.cameras.find((c) => c.id === shot.cameraId) || world.cameras[0];
    const fov = resolvePrevisShotFov(camera, shot);
    const objects = world.objects
        .filter((o) => o.visible !== false)
        .map((o): SetObject => {
            const kind =
                o.kind === "actor"
                    ? "actor"
                    : o.stageProp === "bench"
                      ? "bench"
                      : o.stageProp === "conference-table"
                        ? "table"
                        : o.primitive === "sphere"
                          ? "sphere"
                          : "box";
            const size: Vec = o.transform.scale.map((n) => Math.max(0.001, Math.abs(n))) as Vec;
            const position: Vec = [...o.transform.position];
            if (kind === "box" || kind === "sphere") position[1] -= size[1] / 2;
            return {
                kind,
                id: o.id,
                size,
                position,
                yaw: (o.transform.rotation[1] * 180) / Math.PI,
                color: /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : "#a6a6a6",
            };
        });
    return { title: source.title, camera: { position: camera.transform.position, target: camera.target, fov: Math.max(10, Math.min(110, fov)) }, objects };
}

// Keep the original workspace archive intact. This projection contains only static shots.
export function portableProject(project: CanvasProject): LocalProject | undefined {
    const scripts = project.nodes.filter((n) => n.metadata?.storyboard?.rows.length);
    const shots: LocalProject["shots"] = [];
    for (const script of scripts)
        for (const row of script.metadata!.storyboard!.rows) {
            const source = project.directorScenes?.find((s) =>
                s.shots.some((shot) => shot.sourceStoryboardNodeId === script.id && shot.sourceStoryboardRowId === row.id),
            );
            const shot = source?.shots.find((s) => s.sourceStoryboardNodeId === script.id && s.sourceStoryboardRowId === row.id);
            if (!source || !shot) continue;
            const framing = row.shotSize === "wide" || row.shotSize === "detail" || row.shotSize === "close" ? row.shotSize : "medium";
            shots.push({
                description: row.videoMotionPrompt || row.plotDescription || shot.name,
                framing,
                durationSeconds: row.durationSeconds,
                dialogue: row.dialogue || "",
                scene: staticScene(source, shot.id),
            });
        }
    if (!shots.length && !scripts.length)
        for (const world of project.directorScenes || [])
            for (const shot of world.shots) {
                shots.push({
                    description: shot.prompt || shot.name,
                    framing: "medium",
                    durationSeconds: shot.duration,
                    dialogue: "",
                    scene: staticScene(world, shot.id),
                });
            }
    if (!shots.length) return;
    return { title: project.title, script: scripts.map((s) => s.metadata?.composerContent || "").join("\n\n"), shots };
}
