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

The frontend in this repository is that Vite + React setup, built out as a workspace for writing down a choice, asking Gemini to analyze it, and keeping the result in Postgres. The GitHub repository is named **DECISISON**. Run the app from the `DECISION/` directory. `DECISION/frontend/README.md` repeats the Vite template notes above.

This frontend depends on `@vitejs/plugin-react` (the Oxc plugin). `@vitejs/plugin-react-swc` is not installed. `DECISION/frontend/vite.config.js` registers the React plugin only, so the React Compiler stays off. `DECISION/frontend/.oxlintrc.json` enables the `react` and `oxc` plugins, with `react/rules-of-hooks` as an error and `react/only-export-components` as a warning (`allowConstantExport: true`).

## Features

- **Overview.** Sidebar, top bar, and dashboard. The headline is “Make room for clear thinking.” “Overview” is the only enabled sidebar item. “My decisions” and “Insights” are disabled. The sidebar shows the avatar letter “Y” and the name “My workspace”. There is no sign-in.
- **New decision.** “New decision” opens a dialog. The title is required; a whitespace-only title is ignored. Notes are optional. Submit is labeled “Analyze decision”.
- **Analysis before save.** The page `POST`s the title and notes to `/api/gemini/analyze`, then `POST`s the returned analysis to `/api/decisions`. While that runs, the form is disabled and an overlay reads “Thinking through your decision...”. The dialog shows the error message if either call fails. On success the dialog closes and the analysis page opens.
- **Analysis page.** Shows the title, notes, summary, factors, risks, missing information, questions, and one next step, plus “The final choice is yours.” “Back to overview” returns to the list. Empty arrays render “No factors identified.”, “No risks identified.”, “No missing information identified.”, or “No additional questions.”
- **Saved list.** On load the page `GET`s `/api/decisions`. Cards are newest first. A card shows the title, notes (or “No notes added”), the label “In progress”, the date from `createdAt`, and Delete. Clicking a card opens its analysis. A failed load is logged in the console and the list stays empty.
- **Delete.** Delete asks `window.confirm`. On confirm the page `DELETE`s `/api/decisions/:id`, removes the card, and leaves the analysis page if that decision was open. A failed delete calls `alert` with the error message.
- **Counts.** “All decisions” and “In progress” both follow the length of the list. “Completed” is always `0`. The database `status` column defaults to `in_progress`, and no route changes it.
- **API status.** On load the page requests `http://localhost:3000/api/health` and the top bar shows “Connecting to local API”, “Local API connected”, or “Local API unavailable”.

The footer still says “Private by design · Stored in this browser”. Decisions are loaded from and written to Postgres. The page does not use `localStorage` or `sessionStorage`.

The UI does not call `PUT /api/decisions/:id`, `POST /api/gemini/test`, or `GET /api/gemini/ping-ai`.

## Tech stack

Two independent npm packages. There is no root `package.json`, workspace, Docker setup, or test runner.

| Part | Stack |
| --- | --- |
| UI | React 19 and React DOM (`^19.3.1`), Vite 8 (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`). JavaScript and JSX. |
| UI lint | Oxlint (`^1.94.0`). |
| API | Node.js ESM, Express 5 (`^5.3.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`), `@google/genai` (`^3.7.0`), `pg` (`^8.23.1`). Dev server: nodemon (`^3.1.14`). |

`pg` is used. `database.js` creates a `Pool` from `DATABASE_URL` with `ssl: { rejectUnauthorized: false }`. `gemini.service.js` calls `models.generateContent` on the model `gemini-3.5-flash-lite` with `thinkingLevel: "low"`, `maxOutputTokens: 1024`, and a 30 second timeout. Structured analysis asks for JSON and parses `response.text`.

Lockfile pins include React 19.3.1, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Oxlint 1.96.0, Express 5.3.0, `@google/genai` 3.7.0, `pg` 8.23.1, and nodemon 3.1.14.

## Requirements

- [Node.js](https://nodejs.org/) 22.12 or newer to run the API and the UI together. Vite 8 declares `^20.19.0 || >=22.12.0`. `@google/genai` declares `node >= 22`, and the server loads that package at startup.
- npm.
- `DATABASE_URL` for a Postgres database. The process exits if the variable is missing or `SELECT NOW()` fails, so the HTTP server does not start.
- `GEMINI_API_KEY` for analysis, `/api/gemini/test`, and `/api/gemini/ping-ai`. Health and decision reads do not check this key until a Gemini call runs.

## Install and run

Use two terminals. The UI calls `http://localhost:3000`.

**API**

```bash
cd DECISION/backend
npm install
npm run dev
```

`npm run dev` runs `nodemon src/server.js`. Startup checks the database, creates the `decisions` table when it is missing, then listens on `PORT` or **3000**. Logs include `Tiger Data connected successfully!`, `Decisions table is ready!`, and `DECISION backend listening on port …`. A failed startup logs `Server startup failed:` and exits.

`npm start` runs the same file with `node`.

Optional Gemini check, from `DECISION/backend` (not an npm script):

```bash
node test-gemini.js
```

That script calls `gemini-3.5-flash-lite` with a 60 second timeout and prints the text or `Gemini error:`.

**UI**

```bash
cd DECISION/frontend
npm install
npm run dev
```

Vite’s default URL is [http://localhost:5173](http://localhost:5173). The document title is `DECISION`.

**Build**

```bash
cd DECISION/frontend
npm run build
npm run preview
```

`npm run build` writes `DECISION/frontend/dist`. `npm run preview` serves that build. Express serves the API only.

**Lint** (frontend only): `npm run lint` runs Oxlint.

## Configuration

The server loads environment variables with `dotenv`.

| Variable | Role |
| --- | --- |
| `DATABASE_URL` | Postgres connection string for `new Pool({ connectionString })`. If it is unset, importing `database.js` throws `DATABASE_URL is missing in .env`. |
| `GEMINI_API_KEY` | Key passed to `new GoogleGenAI({ apiKey })`. If it is unset when a Gemini function runs, that function throws `GEMINI_API_KEY is missing in .env`. |
| `PORT` | HTTP port. Defaults to `3000`. |

No `.env` file is in the current tree. `DECISION/.gitignore` ignores `.env`, `.env.local`, and `.env.*.local` under `DECISION/`. `DECISION/frontend/.gitignore` ignores those env files, plus `node_modules`, `dist`, logs, and editor files. Put `DATABASE_URL`, `GEMINI_API_KEY`, and `PORT` in `DECISION/backend/.env` locally. Do not commit that file.

The UI always uses `http://localhost:3000`. A different `PORT` leaves the top bar on “Local API unavailable” and the decision requests fail.

## API

Base URL with the default port: `http://localhost:3000`.

CORS uses the `cors` package defaults, and `express.json()` is mounted. Routes are `/api/health`, `/api/gemini`, and `/api/decisions`.

### `GET /api/health`

```json
{
  "status": "OK",
  "app": "DECISION",
  "message": "DECISION API is running!"
}
```

### `POST /api/gemini/test`

Body: `{ "prompt": "<non-empty string>" }`.

A missing value, `""`, or a non-string is HTTP 400 `{ "error": "Prompt is required" }`. A string of only spaces is sent as the prompt.

HTTP 200: `{ "success": true, "result": "<response.text>" }`.

HTTP 500: `{ "success": false, "error": "<Error.message>" }`, logged as `Gemini error:`. A missing key uses the message `GEMINI_API_KEY is missing in .env`.

### `POST /api/gemini/analyze`

Body: `{ "description": "<non-empty string>" }`.

A missing value, `""`, or a non-string is HTTP 400 `{ "error": "Decision description is required" }`. A string of only spaces is accepted.

The prompt tells the model to act as DECISION, not to choose for the user, not to invent facts, and to fill this JSON schema. The route returns the parsed object, not markdown.

HTTP 200:

```json
{
  "success": true,
  "analysis": {
    "summary": "string",
    "factors": ["string"],
    "missingInformation": ["string"],
    "risks": ["string"],
    "questions": ["string"],
    "nextStep": "string"
  }
}
```

The prompt caps clarifying questions at 5. Invalid model JSON becomes HTTP 500 with `error` `Gemini returned invalid JSON`. Other failures are HTTP 500 `{ "success": false, "error": "<Error.message>" }`, logged as `Decision analysis error:`.

The page sends this `description`:

```text
Decision: <title>

Additional context:
<notes, or "No additional context provided.">
```

### `GET /api/gemini/ping-ai`

No body. Calls the model with `Reply with exactly: OK`.

HTTP 200: `{ "success": true, "result": "<response.text>" }`.

HTTP 500: `{ "success": false, "error": "<Error.message>" }`, logged as `Gemini ping error:`.

### Decisions table

`initializeDatabase()` runs at startup:

```sql
CREATE TABLE IF NOT EXISTS decisions (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT DEFAULT '',
  analysis JSONB NOT NULL,
  status VARCHAR(50) DEFAULT 'in_progress',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

List and write responses alias `created_at` as `createdAt`. `analysis` comes back as a JSON object. Inserts do not write the client’s `createdAt`; the database sets `created_at`.

### `GET /api/decisions`

HTTP 200: `{ "success": true, "decisions": [ { "id", "title", "description", "analysis", "status", "createdAt" } ] }`, newest `created_at` first.

HTTP 500: `{ "success": false, "error": "Failed to fetch decisions" }`.

### `POST /api/decisions`

Body: `{ "id", "title", "description", "analysis" }`. `id`, a title that trims to a non-empty string, and `analysis` are required. Otherwise HTTP 400 `{ "success": false, "error": "ID, title and analysis are required" }`. `description` is trimmed and stored as `""` when missing. `title` is trimmed. `id` must be a UUID or the insert fails.

HTTP 201: `{ "success": true, "decision": { ...row } }`.

HTTP 500: `{ "success": false, "error": "Failed to save decision" }`.

### `DELETE /api/decisions/:id`

HTTP 200: `{ "success": true, "message": "Decision deleted successfully" }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to delete decision" }`.

### `PUT /api/decisions/:id`

Updates `title` and `description` only. Body must include a title that trims to a non-empty string. Otherwise HTTP 400 `{ "success": false, "error": "Title is required" }`. `description` is trimmed and stored as `""` when missing.

HTTP 200: `{ "success": true, "decision": { ...row } }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to update decision" }`.

The current UI does not call this route.

## Project structure

```
.
├── README.md
├── DECISION/
│   ├── .gitignore
│   ├── backend/
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── test-gemini.js
│   │   ├── node_modules/                 # still committed
│   │   └── src/
│   │       ├── server.js                 # health, gemini, decisions; DB before listen
│   │       ├── config/
│   │       │   ├── database.js           # pg Pool, DATABASE_URL
│   │       │   └── init-database.js      # CREATE TABLE IF NOT EXISTS decisions
│   │       ├── routes/
│   │       │   ├── health.routes.js
│   │       │   ├── gemini.routes.js
│   │       │   └── decision.routes.js
│   │       └── services/
│   │           ├── gemini.service.js
│   │           └── decision-analyzer.service.js
│   └── frontend/
│       ├── package.json
│       ├── vite.config.js
│       ├── index.html
│       ├── .oxlintrc.json
│       ├── .gitignore
│       ├── README.md
│       ├── public/decision-logo.png
│       └── src/
│           ├── main.jsx
│           ├── App.jsx                   # load, analyze, save, delete
│           ├── App.css
│           ├── index.css
│           └── components/
│               ├── Sidebar.jsx
│               ├── Topbar.jsx
│               ├── Overview.jsx          # list and Delete
│               ├── DecisionModal.jsx
│               └── AnalysisView.jsx
```

Frontend `node_modules` is not in git. `DECISION/backend/node_modules` is. `public/icons.svg` and `src/assets/` are leftover Vite starter files; the current UI does not import them.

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
