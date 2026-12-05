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

The frontend in this repository is that Vite + React setup, built out as a local workspace for writing down choices. You add a decision with a title and optional notes, and the page lists what you added during that visit. A separate Express API exposes a health check, and the page shows whether that API is reachable.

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

Decisions are React state on the page. A reload starts from an empty list. The source does not read or write `localStorage`, `sessionStorage`, or a decisions endpoint. The lines “Saved in this browser” and “Private by design · Stored in this browser” are static copy in the sidebar and footer.

The layout is a dark theme (gold accent, serif headings) with breakpoints in the sidebar, overview, top bar, and dialog styles for narrower windows.

## Tech stack

Two independent npm packages. There is no root `package.json`, workspace, Docker setup, or test runner.

| Part | Stack |
| --- | --- |
| UI | React 19 and React DOM (`^19.3.1`), Vite 8 (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`). JavaScript and JSX. |
| UI lint | Oxlint (`^1.94.0`). |
| API | Node.js ESM, Express 5 (`^5.3.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`). Dev server: nodemon (`^3.1.14`). |

`package-lock.json` in each package pins the install (lockfile version 3). Current locks include React 19.3.1, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Oxlint 1.96.0, Express 5.3.0, and nodemon 3.1.14.

The API `package.json` also lists `@google/genai` (`^3.7.0`) and `pg` (`^8.23.1`). No file under `DECISION/backend/src` imports them. The app does not call a model and does not open a database.

## Requirements

- [Node.js](https://nodejs.org/) `^20.19.0` or `>=22.12.0` (the range Vite 8 declares).
- npm (the repo ships `package-lock.json` files).

`@google/genai` declares `node >= 22`. The server does not import that package, so the health API and the UI run on the Vite range above.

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

The server loads environment variables with `dotenv` and reads one of them:

| Variable | Role |
| --- | --- |
| `PORT` | HTTP port. Defaults to `3000` when unset. |

No `.env` file is committed. `DECISION/.gitignore` ignores `.env`, `.env.local`, and `.env.*.local` anywhere under `DECISION/`. `DECISION/frontend/.gitignore` ignores those same env files, plus `node_modules`, `dist`, logs, and editor files. You can create `DECISION/backend/.env` locally if you want `dotenv` to set `PORT`.

The UI always calls `http://localhost:3000/api/health`. If you move the API off port 3000, the top bar stays on “Local API unavailable” unless something else answers on port 3000.

## API

Base URL when using the default port: `http://localhost:3000`.

CORS is enabled with the `cors` package defaults, and `express.json()` is mounted. The only route is the health check.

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
│   │       ├── server.js              # Express app
│   │       └── routes/
│   │           └── health.routes.js   # GET /api/health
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
