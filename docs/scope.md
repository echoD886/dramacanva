# What this release contains

Run `npm start` for the browser workspace and [local director backend](../backend/README.md). The storyboard node supports local paragraph splitting or generation using a configured model. The shot menu opens a static World Engine set. The project list imports and exports local archives. Agent tools also work through HTTP, CLI or MCP.

Frontend preview: selected home, short-drama, canvas, skill, video-template, asset-library, toolbox, pricing, model and blog interfaces; their shared components and styles; public skill descriptions; selected published articles; frontend API types; a local demo transport.

Excluded: Product Studio and About pages, admin pages and admin API actions, hosted service source, provider credentials, production environment files, database dumps, account records, original media libraries, real showcase project exports, operational scripts, private issues, pull requests and prior commit history.

The logo was supplied for this release. The English and Chinese READMEs use owner-supplied screenshots of the hosted product for visual reference; their pictured account state, media, projects and connected services are not included as runtime data. The French and Japanese READMEs retain the generated cover. Runtime artwork is represented by a local placeholder. Example showcase records are fictional, and empty library responses contain no user data.

## Frontend runtime boundary

- The shared Axios client uses the local adapter in `src/demo/transport.ts` and does not use a configurable production API URL.
- Direct browser fetches are restricted to local resources; `/api/` requests receive demo responses or an explicit unsupported-operation error.
- The HTML Content Security Policy blocks external connections, external embedded media and form submissions.
- Telemetry entry points are no-ops. Browser storage uses a separate public-preview namespace where the original application had a product-specific namespace.
- The browser saves workspace edits locally. An agent can save director projects as files and open copies in the browser. The local `/v1/` routes accept JSON from this workspace. Running `bun run dev` alone starts the frontend demo without these routes.
- Account, billing, cloud sync and hosted media generation requests under `/api/` stay disabled. Only storyboard generation sends the script to the model configured by the operator.

The [mannequin](../public/previs/LICENSE-mannequin.txt) is a CC0 mesh and rig by Quaternius.
