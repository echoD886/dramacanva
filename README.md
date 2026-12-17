<p align="center"><img src="public/brand/logo.png" width="76" alt="DramaCanvas logo" /></p>

# DramaCanvas

**Open-source tools for AI storyboarding and 3D shot previews, with a filmmaking workspace to explore.**

This open-source project acknowledges the [LINUX DO community](https://linux.do/).

[Director backend](backend/README.md) · [Try DramaCanvas](https://dramacanva.com/) · [Run locally](#run-locally) · [API guide](docs/api.md)

English · [简体中文](README.zh-CN.md) · [Français](README.fr.md) · [日本語](README.ja.md)

## Community

Scan the QR code with WeChat to join the **dramacanva交流群** discussion group. This QR code is valid until December 23, 2026.

<img src="docs/assets/wechat-group.png" width="360" alt="WeChat QR code for the dramacanva discussion group" />

![DramaCanvas home page](docs/assets/screenshots/en/home.png)

DramaCanvas brings story planning, storyboards, an infinite canvas and creative skills into one workspace for AI filmmaking and short dramas.

The [director backend](backend/README.md) renders a still frame from a 3D scene, turns scripts into shot lists with your model and exposes seven tools over MCP. Run it independently with Node.js. The frontend uses sample data. Accounts, billing and cloud storage are available in the [hosted product](https://dramacanva.com/).

## Features

- **Infinite canvas** — arrange text, images, video and audio, connect nodes and organize shots.
- **Short-drama workspace** — plan stories, characters and storyboards in a project.
- **3D director workspace** — explore scene composition, camera framing and a shot timeline.
- **Creative skills** — browse reusable approaches to story development and visual creation.
- **Video templates** — explore template pages and their input forms.
- **Asset library** — browse and organize creative material.

## Screenshots

Screenshots are from the online product. The example media and projects shown are not bundled with the code.

### Infinite canvas

![Infinite canvas](docs/assets/screenshots/en/canvas.png)

### 3D director workspace

![3D director workspace](docs/assets/screenshots/en/director.png)

### Asset library

![Asset library](docs/assets/screenshots/en/assets.png)

## Run locally

### Run the director tools

With Node.js 22.12+ and npm, run `npm start` in the cloned repository. The first launch installs the backend dependencies. Open [the live PNG preview](http://127.0.0.1:4317/) and run `npm run verify` in another terminal. Rendering and local shot edits need no model key.

If you're using a coding assistant, ask it to follow [AGENTS.md](AGENTS.md), start the director service, verify it and show you the first frame. The [backend guide](backend/README.md) covers model setup and MCP.

### Explore the separate frontend preview

Install Node.js 22.12+ and Bun 1.3+, then run:

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

Open **http://127.0.0.1:5173**. No account or API key is needed to explore the frontend.

To build and preview:

```bash
bun run build
bun run preview
```

The build preview runs at **http://127.0.0.1:4173**.

## Connect a backend

The [API guide](docs/api.md) describes requests and responses for projects, skills, templates and generation tasks, and where to connect your service. Keep model-provider keys on your server.

## Code map

```text
backend/           Director API, agent tools and examples
src/pages/         Pages and routes
src/components/    Shared components, canvas and editors
src/content/       Skills and articles
src/i18n/          Interface translations
src/services/api/  API types and clients
src/demo/          Sample data for local use
docs/              Developer guides
```

Built with React, TypeScript, Vite, Ant Design, Tailwind CSS and Zustand.

## Contributing

Bug reports, documentation improvements and translations are welcome. For bugs, include the page, steps to reproduce and expected behavior. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License and acknowledgments

[MIT License](LICENSE). This frontend includes code from Open AI Canvas and Infinite Canvas; author credits are preserved in [NOTICE](NOTICE).
