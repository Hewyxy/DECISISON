# DECISION

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## The application

The frontend in this repository is that Vite + React setup, built out as a local workspace for writing down choices. You add a decision with a title and optional notes, and the page lists what you added during that visit. The page also shows whether the API is reachable.

The API can send a free-form prompt, or a decision description, to Gemini. Saving a decision in the browser does not call those routes. The list on the page stays in React state.

The GitHub repository is named **DECISISON**. Run the app from the `DECISION/` directory. `DECISION/frontend/README.md` repeats the Vite template notes above.

This frontend depends on `@vitejs/plugin-react` (the Oxc plugin). `@vitejs/plugin-react-swc` is not installed. `DECISION/frontend/vite.config.js` registers the React plugin only, so the React Compiler stays off. `DECISION/frontend/.oxlintrc.json` enables the `react` and `oxc` plugins, with `react/rules-of-hooks` as an error and `react/only-export-components` as a warning (`allowConstantExport: true`).

## Features

- **Overview workspace.** A sidebar, top bar, and main dashboard. The headline is “Make room for clear thinking.”
- **New decision.** “New decision” (or “Create your first decision” when the list is empty) opens a dialog. The title is required; whitespace-only titles are ignored. Notes are optional. Saving adds the entry to the top of the list, closes the dialog, and clears the form. Cancel, the close button, and a click on the backdrop close the dialog without saving.
- **Decision cards.** Each card shows a number, the title, the notes (or “No notes added”), the label “In progress”, and the date from `Date.toLocaleDateString()` (no time). Ids come from `crypto.randomUUID()`.
- **Counts.** “All decisions” and “In progress” both follow the length of the list. “Completed” is always `0`. There is no control to edit, delete, or mark a decision complete, so every card stays “In progress”.
- **Empty state.** With no entries, the dashboard shows “Nothing on the table yet.”
- **API status in the top bar.** On load the page requests `http://localhost:3000/api/health`:
  - while the request is in flight: “Connecting to local API”
  - HTTP success: “Local API connected”
  - network failure or a non-OK response: “Local API unavailable”
  The JSON body is not rendered.
- **Placeholder navigation.** “Overview” is the only enabled sidebar item. “My decisions” and “Insights” are disabled buttons.
- **Static workspace label.** The sidebar shows the avatar letter “Y” and the name “My workspace”. There is no sign-in.
- **Gemini on the API.** `POST /api/gemini/test` generates text from a prompt. `POST /api/gemini/analyze` sends a decision description through the same client and returns the model’s write-up. Request and response shapes are in [API](#api). No file under `DECISION/frontend/src` calls either route.

Decisions on the page are React state. A reload starts from an empty list. The page does not read or write `localStorage` or `sessionStorage`. The lines “Saved in this browser” and “Private by design · Stored in this browser” are static copy in the sidebar and footer.

The layout is a dark theme (gold accent, serif headings) with breakpoints in the sidebar, overview, top bar, and dialog styles for narrower windows.

## Tech stack

Two independent npm packages. There is no root `package.json`, workspace, Docker setup, or test runner.

| Part | Stack |
| --- | --- |
| UI | React 19 and React DOM (`^19.3.1`), Vite 8 (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`). JavaScript and JSX. |
| UI lint | Oxlint (`^1.94.0`). |
| API | Node.js ESM, Express 5 (`^5.3.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`), `@google/genai` (`^3.7.0`). Dev server: nodemon (`^3.1.14`). |

`package-lock.json` in each package pins the install (lockfile version 3). Current locks include React 19.3.1, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Oxlint 1.96.0, Express 5.3.0, `@google/genai` 3.7.0, and nodemon 3.1.14.

`DECISION/backend/src/services/gemini.service.js` imports `GoogleGenAI` from `@google/genai` and calls `models.generateContent` with the model name `gemini-3.8-flash`. `pg` (`^8.23.1`) is listed in the API `package.json`. No file under `DECISION/backend/src` imports it.

## Requirements

- [Node.js](https://nodejs.org/) 22.12 or newer to run the API and the UI together. Vite 8 declares `^20.19.0 || >=22.12.0`. `@google/genai` declares `node >= 22`, and `server.js` loads the Gemini routes at startup.
- npm (the repo ships `package-lock.json` files).
- A Gemini API key in `GEMINI_API_KEY` for `POST /api/gemini/test` and `POST /api/gemini/analyze`. The health check does not need it.

## Install and run

Use two terminals. The UI’s health check is hardcoded to port 3000, which is the API default.

**API**

```bash
cd DECISION/backend
npm install
npm run dev
```

`npm run dev` runs `nodemon src/server.js`. The process listens on `PORT` or **3000**, and logs `DECISION backend listening on port …`.

`npm start` runs the same file with `node` (no reload).

**UI**

```bash
cd DECISION/frontend
npm install
npm run dev
```

Vite prints a local URL. With the default config that is [http://localhost:5173](http://localhost:5173). The document title is `DECISION`.

When the API is up, the top bar should read “Local API connected”. You can add a decision and see it in “Recent decisions”.

**Production-style commands**

```bash
cd DECISION/frontend
npm run build
npm run preview
```

`npm run build` writes the static UI to `DECISION/frontend/dist`. `npm run preview` serves that build. The Express process serves the API only; it does not host `dist`.

**Lint** (frontend only):

```bash
cd DECISION/frontend
npm run lint
```

## Configuration

The server loads environment variables with `dotenv`.

| Variable | Role |
| --- | --- |
| `PORT` | HTTP port. Defaults to `3000` when unset. |
| `GEMINI_API_KEY` | API key passed to `new GoogleGenAI({ apiKey })` in `gemini.service.js`. If it is unset, that function throws `GEMINI_API_KEY is missing in .env`. The Gemini routes catch that and respond with HTTP 500. |

No `.env` file is committed. `DECISION/.gitignore` ignores `.env`, `.env.local`, and `.env.*.local` anywhere under `DECISION/`. `DECISION/frontend/.gitignore` ignores those same env files, plus `node_modules`, `dist`, logs, and editor files. Create `DECISION/backend/.env` locally with `PORT` and `GEMINI_API_KEY`. Do not commit the key.

The UI always calls `http://localhost:3000/api/health`. If you move the API off port 3000, the top bar stays on “Local API unavailable” unless something else answers on port 3000.

## API

Base URL when using the default port: `http://localhost:3000`.

CORS is enabled with the `cors` package defaults, and `express.json()` is mounted. Routes are mounted at `/api/health` and `/api/gemini`.

### `GET /api/health`

```json
{
  "status": "OK",
  "app": "DECISION",
  "message": "DECISION API is running!"
}
```

```bash
curl http://localhost:3000/api/health
```

### `POST /api/gemini/test`

Sends `prompt` to Gemini and returns the model text.

Request body:

```json
{ "prompt": "Explain the tradeoff in one paragraph." }
```

`prompt` must be a non-empty string. A missing value, `""`, or a non-string is HTTP 400:

```json
{ "error": "Prompt is required" }
```

A string of only spaces is sent through as the prompt.

Success is HTTP 200. `result` is `response.text` from `ai.models.generateContent` (`model`: `gemini-3.8-flash`, `contents`: the prompt string):

```json
{
  "success": true,
  "result": "…"
}
```

Failure inside the client, including a missing `GEMINI_API_KEY`, is HTTP 500. The route logs `Gemini error:` and the error object.

```json
{
  "success": false,
  "error": "GEMINI_API_KEY is missing in .env"
}
```

```bash
curl -X POST http://localhost:3000/api/gemini/test \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"Explain the tradeoff in one paragraph."}'
```

### `POST /api/gemini/analyze`

Turns `description` into an analysis prompt and returns the model’s text. `decision-analyzer.service.js` tells the model to act as DECISION, not to choose for the user, and not to invent facts. It asks for this exact markdown structure:

```markdown
## 1. Decision Summary
## 2. Important Factors
## 3. Missing Information
## 4. Potential Risks
## 5. Clarifying Questions
## 6. Next Step
```

Clarifying questions are capped at 5 in the prompt. The route does not parse the markdown. `analysis` is the raw string from `generateText`.

Request body:

```json
{ "description": "Should I take the offer?" }
```

`description` must be a non-empty string. A missing value, `""`, or a non-string is HTTP 400:

```json
{ "error": "Decision description is required" }
```

A string of only spaces is accepted and placed inside the analysis prompt.

Success is HTTP 200:

```json
{
  "success": true,
  "analysis": "## 1. Decision Summary\n…"
}
```

The route logs `Analyzing decision...` before the call and `Decision analysis completed!` after it.

Failure is HTTP 500, logged as `Decision analysis error:`:

```json
{
  "success": false,
  "error": "GEMINI_API_KEY is missing in .env"
}
```

```bash
curl -X POST http://localhost:3000/api/gemini/analyze \
  -H 'Content-Type: application/json' \
  -d '{"description":"Should I take the offer?"}'
```

## Project structure

```
.
├── README.md
├── DECISION/
│   ├── .gitignore                     # .env, .env.local, .env.*.local
│   ├── backend/
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── node_modules/              # still committed; no backend .gitignore
│   │   └── src/
│   │       ├── server.js              # Express app; mounts /api/health and /api/gemini
│   │       ├── routes/
│   │       │   ├── health.routes.js   # GET /api/health
│   │       │   └── gemini.routes.js   # POST /api/gemini/test and /analyze
│   │       └── services/
│   │           ├── gemini.service.js          # GoogleGenAI client, model gemini-3.8-flash
│   │           └── decision-analyzer.service.js  # analysis prompt around a description
│   └── frontend/
│       ├── package.json
│       ├── package-lock.json
│       ├── vite.config.js             # @vitejs/plugin-react only; default Vite port
│       ├── index.html                 # title DECISION, favicon.svg
│       ├── .oxlintrc.json
│       ├── .gitignore                 # node_modules, dist, env files, logs
│       ├── README.md                  # same Vite template notes as this file’s opening
│       ├── public/
│       │   ├── decision-logo.png      # sidebar brand
│       │   ├── favicon.svg
│       │   └── icons.svg              # Vite starter sprite; current UI does not use it
│       └── src/
│           ├── main.jsx
│           ├── App.jsx                # health check, decision state, dialog
│           ├── App.css                # shell layout
│           ├── index.css              # tokens, reset, focus, selection
│           ├── assets/                # Vite starter images; current UI does not import them
│           └── components/
│               ├── Sidebar.jsx / .css
│               ├── Topbar.jsx / .css
│               ├── Overview.jsx / .css
│               └── DecisionModal.jsx / .css
```

Frontend `node_modules` is not in git. `DECISION/backend/node_modules` is. `npm install` in each directory still matches that directory’s lockfile.

## Scripts

| Directory | Script | Command |
| --- | --- | --- |
| `DECISION/backend` | `dev` | `nodemon src/server.js` |
| `DECISION/backend` | `start` | `node src/server.js` |
| `DECISION/frontend` | `dev` | `vite` |
| `DECISION/frontend` | `build` | `vite build` |
| `DECISION/frontend` | `preview` | `vite preview` |
| `DECISION/frontend` | `lint` | `oxlint` |

There is no test script and no CI workflow in the repository.
