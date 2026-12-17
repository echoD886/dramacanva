# DramaCanvas Director

[简体中文](README.zh-CN.md) · [Example scene](examples/scene.json) · [Agent plan](examples/plan.json)

Frame a shot in 3D, turn a script into a shot list, or let an MCP client call the same tools. The local renderer needs Node.js 22.12+ and runs on the CPU. No browser, model key or account is needed for the example.

![Two travelers on a station platform, rendered from the example scene](examples/platform.png)

## Start with a coding assistant

Ask your assistant to follow [AGENTS.md](../AGENTS.md). Run `npm start` at the repository root to open [the three-shot example](http://127.0.0.1:4317/canvas?directorProject=sample). For API access alone, run it inside `backend/`. Both serve [the preview](http://127.0.0.1:4317/preview.png). Run `npm run verify` in a second terminal in the same directory. Verification makes no model calls.

## Save and exchange projects

Run these commands in `backend/` to split a script at blank lines, save a copy and export a ZIP. Use 1 to 24 paragraphs of up to 1,200 characters each.

```sh
node src/agent.js project_from_text examples/script.txt subwayPlatform > draft.json
node src/agent.js project_save draft.json
node src/agent.js project_export draft.json > storyboard.zip
```

Put the returned ID in `http://127.0.0.1:4317/canvas?directorProject=<id>` or import the ZIP from the project list. The browser saves an independent copy. Agent saves go to `~/.dramacanva/projects` by default. Set `DIRECTOR_DATA_DIR` to change that folder.

Extract the ZIP and open `storyboard.html` to view or print the shots. A browser export keeps the original workspace and includes a portable project, shot list and PNGs for staged rows under `director/<project-id>/`. Still frames approximate complex models with boxes and use only basic shapes, actors, yaw and camera framing. The workspace backup still exports if rendering fails or a project exceeds the API limits.

## Render a frame

From the repository root, run

```sh
cd backend
npm ci
node src/agent.js scene_preview examples/scene.json > preview.png
```

Open `preview.png`. Change the camera's vertical `fov` from 32 to 22 in a copy of the scene and render it again for a tighter shot. The output is a single 960 × 540 PNG.

A scene contains a title, a camera and up to 48 objects. Camera `position` and `target` use XYZ coordinates with Y up. Each object has a unique `id`, a `kind` (actor, bench, table, box or sphere), a base-center `position` and a hex `color`. Optional `yaw` is in degrees and `size` scales each axis. The camera stays fixed for each render.

## Generate a storyboard

Configure a Chat Completions endpoint with JSON object support. The script is sent to the provider you configure. Its usage fees may apply. Set `DIRECTOR_API_KEY` in your environment if the provider requires authentication.

```sh
export DIRECTOR_BASE_URL="http://127.0.0.1:1234/v1"
export DIRECTOR_MODEL="your-model-id"
node src/agent.js storyboard_generate examples/script.txt 4 > shots.json
node src/agent.js storyboard_read shots.json
```

The URL above assumes a model server already running on port 1234. Replace both values with your own. The result contains a title and 1–24 shots with a description, framing, duration in seconds and dialogue. Reading the list calculates total duration locally. You choose the 3D objects and camera separately.

### Revise selected shots

Pass the [sample shot list](examples/board.json) as `board` to `storyboard_edit`. Add `"shots":[2],"field":"durationSeconds","values":[5],"reason":"Hold on the ticket"` to change only the second shot's duration to five seconds. Shot numbers start at one.

## Run tools with an agent

```sh
node src/agent.js plan examples/plan.json > preview.png
```

The runner executes up to 16 explicit tool calls in order. The example creates a scene, adds a character and renders the result. A scene edit or preview takes the preceding scene when its input omits `scene`. An empty `storyboard_read` input reads the previous shot list. Only the final result is written to stdout.

For natural-language control, register this stdio server with your MCP client. Replace the path with the absolute path to this checkout. The client chooses which tools to call. Pass the model environment variables to the server only if it should generate storyboards.

```json
{
  "mcpServers": {
    "dramacanva": {
      "command": "node",
      "args": ["/absolute/path/to/dramacanva/backend/src/mcp.js"]
    }
  }
}
```

Try asking the client to create a scene with a bench at the origin, a camera at [0, 1.5, 4] facing [0, 1, 0] with a 35° field of view, and show the preview.

## Local HTTP API

Run `npm start` inside `backend/` for the loopback API on port 4317. JSON requests are limited to 2 MiB. Only the root launcher also accepts same-origin browser requests.

```sh
curl -fsS http://127.0.0.1:4317/health
curl -fsS -H 'Content-Type: application/json' --data-binary @examples/plan.json http://127.0.0.1:4317/v1/plan -o preview.png
```

| POST route | JSON body | Result |
| --- | --- | --- |
| `/v1/scene_preset` | `{"location":"office"}`, also accepts `living`, `bedroom` or `subwayPlatform` | Simplified static World Engine set |
| `/v1/scene_create` | [Scene](examples/scene.json) | Validated scene |
| `/v1/scene_edit` | Scene under `scene`, optional `camera`, `put` (complete objects by ID) and `remove` (IDs) | Revised scene |
| `/v1/scene_preview` | Scene under `scene` | PNG |
| `/v1/storyboard_generate` | `{"script":"A phone rings.","count":1}` | Shot list |
| `/v1/storyboard_edit` | `board`, `shots`, `field`, `values` and `reason` | Revised shot list |
| `/v1/storyboard_read` | Shot list | Shot list with total duration |
| `/v1/project_from_text` | `title`, `script`, optional `location` | Draft split by paragraph |
| `/v1/project_create` | `board`, `scene`, optional `script` | Draft with an independent set for each shot |
| `/v1/project_save` | `project`, optional `id` for updates | Saved record |
| `/v1/project_list` | `{}` | Local project summaries |
| `/v1/project_open` | `id` | Saved record |
| `/v1/project_validate` | Project object | Validated project |
| `/v1/project_export` | Project object | ZIP |
| `/v1/plan` | [Tool calls](examples/plan.json) | Final tool result |

Run `npm test` to check scene editing, rendering, tool execution, HTTP and MCP. The provider test uses a local fixture.

[MIT license](../LICENSE)
