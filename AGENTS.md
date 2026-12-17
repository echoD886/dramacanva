# Run DramaCanvas locally

When asked to deploy this repository for a user, start the browser workspace and director API together.

1. Use Node.js 22.12+ and npm. From the checkout root run `npm start`. First launch installs locked dependencies and builds the workspace. It needs registry access or a populated cache. If Bun is missing, the launcher uses npm to fetch the pinned version. Skip a separate root `npm install`.
2. Keep the process running. In a second terminal at the root run `npm run verify`. Use the same free `PORT` for both commands if 4317 is busy. The service listens on loopback. Use private local port forwarding for remote machines.
3. Give the user the printed example link, normally [the three-shot project](http://127.0.0.1:4317/canvas?directorProject=sample), and [the project list](http://127.0.0.1:4317/canvas). Opening the example creates an editable copy. Reopen saved edits from the list in the same browser and origin. Verification checks HTTP, ZIP, rendering and MCP. Report separately whether you exercised the browser and a model.
4. For API-only use, run `npm start` from `backend/`. For MCP, use Node with the absolute path to `backend/src/mcp.js` after backend installation. The stdio server works independently of HTTP.

## Working on a project

- The script node splits text at blank lines locally by default. For AI storyboards, set `DIRECTOR_BASE_URL`, `DIRECTOR_MODEL` and optional `DIRECTOR_API_KEY` on the server before startup. This sends the submitted script to the selected provider and may incur charges. Only configure a provider the user has requested. Keep credentials out of files, logs and replies.
- If asked to break down a script yourself, follow [the shot list format](backend/examples/board.json). Use `storyboard_read` to validate it, `scene_preset` for a set, `project_create` to combine them and `project_save` to save a new project. Omit the ID for a new copy. To let the user edit a saved project, send the local URL `/canvas?directorProject=<id>` with the returned ID.
- Browser edits are saved in browser storage. Agent files live in `~/.dramacanva/projects` or `DIRECTOR_DATA_DIR`. Opening an agent project imports a copy. Use the project list's ZIP export to transfer browser edits. See [the director guide](backend/README.md) for examples and limits.
