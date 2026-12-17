# Running DramaCanvas for a user

The working director tools are in `backend/`. The separate frontend at the repository root displays sample data. Start the director service for local scene rendering, shot lists or MCP. Start the frontend only if the user wants to explore the web interface.

## Local deployment

1. Check for Node.js 22.12+ and npm. From the checkout root run `npm start`. First launch installs the locked dependencies in `backend/` and needs npm registry access or a populated cache. No root install or Bun is needed for the director service.
2. Keep the process running while the user needs it. In a second terminal at the same root run `npm run verify`. If the default port is occupied, use the same free `PORT` for both commands. The service is intended for loopback use.
3. Give the user the printed preview URL. It serves a freshly rendered PNG. For a remote checkout use the environment's private port forwarding. Report whether verification passed and whether model settings are present. A configured provider has not necessarily been tested.
4. To use the tools from an MCP client, launch `node` with the absolute path to `backend/src/mcp.js` as its argument after installing the backend dependencies. No HTTP process is required for stdio. Follow the client's setup instructions and the user's permissions.

## Working on a shot

- Use [the example scene](backend/examples/scene.json) or `scene_preset` to start. Pass a scene to `scene_edit` and `scene_preview`. To render a user-authored JSON scene locally, run `node backend/src/agent.js scene_preview <scene.json> > <new-image.png>` with fresh output paths.
- For a script the user asks you to break down yourself, follow [the shot list format](backend/examples/board.json) and validate the JSON with `node backend/src/agent.js storyboard_read <board.json>`. This path uses the current assistant and needs no separate model endpoint.
- `storyboard_generate` sends the script to the configured provider. Use it only when the user wants provider generation. Set `DIRECTOR_BASE_URL`, `DIRECTOR_MODEL` and, if required, `DIRECTOR_API_KEY` in the server environment before starting. Keep credentials out of files, logs and replies.
- See [the API guide](backend/README.md) for all tools. The local service has no project database. Save outputs to the user's requested location.
