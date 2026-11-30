<p align="center"><img src="public/brand/logo.png" width="76" alt="DramaCanvas logo" /></p>

# DramaCanvas

**An open-source frontend for AI filmmaking, short dramas and visual storytelling.**

This open-source project acknowledges the [LINUX DO community](https://linux.do/).

[Try DramaCanvas](https://dramacanva.com/) · [Quick start](#quick-start) · [API integration](docs/api.md) · [Release scope](docs/scope.md)

English · [简体中文](README.zh-CN.md) · [Français](README.fr.md) · [日本語](README.ja.md)

## Community

Scan the QR code with WeChat to join the **dramacanva交流群** discussion group. This QR code is valid until December 7, 2026.

<img src="docs/assets/wechat-group.png" width="360" alt="WeChat QR code for the dramacanva discussion group" />

![DramaCanvas hosted product — English home page](docs/assets/screenshots/en/home.png)

*English screenshot of the [hosted product](https://dramacanva.com/). The local frontend preview uses demo data; the pictured account, credits and connected services are not included.*

DramaCanvas brings story planning, an infinite canvas and reusable creative skills into one workspace. This repository shares selected frontend pages and components from the product: a starting point for studying the interface, building your own creative tools, or connecting your own backend.

**This is a frontend preview, not the complete hosted service.** The local version uses isolated demo data. AI generation, cloud accounts, payments and server-side storage are not included. To try the full product, visit [dramacanva.com](https://dramacanva.com/).

## What can you do on DramaCanvas?

On [dramacanva.com](https://dramacanva.com/), you can develop a story into a short-drama project, plan characters and storyboard shots, generate images and video clips with AI models, and organize your material on an infinite canvas. Creative skills and video templates help you reuse workflows for short dramas, short films, music videos and other visual stories. Available generation options depend on the model and your account.

**[Open the online workspace →](https://dramacanva.com/)**

## Product screenshots

These screenshots show the hosted product for visual reference. The example media and projects shown are not included in the repository; generation and cloud storage require your own backend.

### Infinite canvas

Organize media and connected nodes in a visual workspace.

![English infinite canvas with connected media nodes](docs/assets/screenshots/en/canvas.png)

### 3D director workspace

Preview scene composition, camera framing and a shot timeline.

![English 3D director workspace with scene and timeline](docs/assets/screenshots/en/director.png)

### Asset library

Browse and organize reusable creative assets.

![English asset library](docs/assets/screenshots/en/assets.png)

## Explore the workspace

| Area | What you can explore |
| --- | --- |
| Home | The landing page, creation entry points and a fictional showcase |
| Short dramas | Project navigation and the story-creation interface |
| Canvas | The visual workspace, node components and editing code |
| Creative skills | A multilingual skill directory, detail pages and reusable UI |
| Video templates | Template browsing and generation-input interfaces |
| Content tools | The toolbox, asset-library interface and selected public pages |

Original artwork and production project records are replaced or omitted. Empty states are intentional where a page normally receives server data. Product Studio and About are outside this release.

## Quick start

Use Node.js 22.12+ and Bun 1.3+.

```bash
git clone https://github.com/echoD886/dramacanva.git
cd dramacanva
bun install
bun run dev
```

Open **http://127.0.0.1:5173**. No account, API key or backend configuration is required.

```bash
bun run build       # Build the frontend
bun run preview     # Preview the build at http://127.0.0.1:4173
bun run typecheck
bun run test
bun run audit:public
```

This preview does not accept real generation or payment requests. Unsupported actions return a backend-required error; they do not simulate a completed job.

## Connect your own backend

The frontend includes TypeScript request and response types. [API integration](docs/api.md) explains the inputs for projects, skills, templates and generation tasks, the response envelope, and where to replace the demo transport.

Keep provider credentials on your server. Replacing the transport is an integration task: authentication, authorization, storage and task execution are not supplied by this repository. The public build does not connect to the hosted DramaCanvas API.

## Project structure

```text
src/pages/        Selected product pages
src/components/   Shared UI and canvas components
src/content/      Public skill content and selected articles
src/i18n/         Existing interface translations
src/services/api/ Frontend API contracts and clients
src/demo/         Isolated transport and example data
public/           Logo and placeholder artwork
docs/             API integration and release scope
```

Built with React, TypeScript, Vite, Ant Design, Tailwind CSS and Zustand.

## Contributing

Bug reports, clearer documentation and translation improvements are welcome. Include the route, steps to reproduce and expected behavior. Use fictional examples in issues and pull requests; do not attach account exports, private prompts, API keys or personal media. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License and acknowledgments

Code is distributed under the [MIT License](LICENSE), with upstream notices preserved in [NOTICE](NOTICE). This frontend builds on Open AI Canvas and Infinite Canvas. Third-party packages retain their own licenses. The DramaCanvas name and logo identify the project and do not imply endorsement of derivatives.
