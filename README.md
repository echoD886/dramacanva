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

Write a script, edit shots and arrange a static scene in World Engine. Export a ZIP with rendered frames or let an agent work on projects through [12 MCP tools](backend/README.md). Accounts, cloud storage and AI image and video generation are available in the [hosted product](https://dramacanva.com/).

## Features

- **Infinite canvas** — arrange text, images, video and audio, connect nodes and organize shots.
- **Short-drama workspace** — plan stories, characters and storyboards in a project.
- **AI storyboards** — turn a script into shots with your own model, then edit each description, line of dialogue and duration.
- **World Engine** — explore scene composition, camera framing and a shot timeline.
- **Agent** — ask for a specific change, such as “Hold shot two for five seconds and leave the other shots alone.”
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

### Try a three-shot project

With Node.js 22.12+ and npm installed, run the following commands.

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
npm start
```

First launch downloads dependencies, fetches Bun through npm if needed and builds the web app. Run `npm run verify` in a second terminal.

1. Open [the sample](http://127.0.0.1:4317/canvas?directorProject=sample) and edit the descriptions, dialogue or timing. Each visit creates a new copy.
2. To use your own script, enter it in the storyboard node and select **Generate storyboard**. Blank lines separate shots by default, up to 24. After you [configure a model](backend/README.md) and restart, the same button sends the script to that provider.
3. Open the shot number menu and choose **Create previs**. Adjust the set and camera in World Engine. Return to [your project list](http://127.0.0.1:4317/canvas) to reopen a draft or export a ZIP. Drafts stay in this browser. Export before switching devices.

The three shots in *Last Train* show two people on a platform, the speaker and a suitcase at their feet. Extract the exported ZIP and open `storyboard.html` to view or print the illustrated storyboard.

You can also ask a coding assistant to follow [AGENTS.md](AGENTS.md), start the app, verify it and share the editable example and project list links.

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
