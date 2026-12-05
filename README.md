# DECISION

DECISION is a small local web app for writing down choices you are still thinking through. The browser UI is an overview workspace: you add a decision with a title and optional notes, and the page lists what you added during that visit. A separate Express API exposes a health check, and the page shows whether that API is reachable.

The GitHub repository is named **DECISISON**. The application you run lives in the `DECISION/` directory. The root of this repo previously contained only the heading `tabArcheologist`; that name now refers to an earlier scaffold kept under `tab-archaeologist/` (see [Earlier scaffold](#earlier-scaffold)).

## Features

What the current UI does:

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
| UI | React 19 and React DOM (`^19.3.1`), Vite 8 (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`). JavaScript and JSX, not TypeScript. |
| UI lint | Oxlint (`^1.94.0`), with `react/rules-of-hooks` as an error and `react/only-export-components` as a warning. |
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

No `.env` file is committed. You can create `DECISION/backend/.env` if you want `dotenv` to set `PORT`. `DECISION/frontend/.gitignore` ignores `.env` files; the backend directory has no `.gitignore`.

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
├── README.md                          # this file
├── DECISION/
│   ├── backend/
│   │   ├── package.json
│   │   ├── package-lock.json
│   │   ├── node_modules/              # committed
│   │   └── src/
│   │       ├── server.js              # Express app
│   │       └── routes/
│   │           └── health.routes.js   # GET /api/health
│   └── frontend/
│       ├── package.json
│       ├── package-lock.json
│       ├── vite.config.js             # React plugin only; default Vite port
│       ├── index.html                 # title DECISION, favicon.svg
│       ├── .oxlintrc.json
│       ├── .gitignore
│       ├── README.md                  # heading DECISION, body is the Vite template text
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
└── tab-archaeologist/                 # earlier scaffold; see below
```

`DECISION/backend/node_modules` and `tab-archaeologist/backend/node_modules` are checked in. Frontend `node_modules` directories are not. `npm install` in each app directory you actually run still matches that directory’s lockfile.

`DECISION/frontend/README.md` is titled DECISION and then repeats the Vite + React template readme (HMR, Oxlint, the React Compiler). It does not describe this workspace. Use this root README for the project.

## Earlier scaffold

`tab-archaeologist/` is the first layout, from before the app directory was named `DECISION`. It is still in the tree.

- `tab-archaeologist/frontend` is the default Vite + React starter: a counter, hero images, and links to Vite docs and community sites. Its `package.json` name is `frontend`, and `index.html` titles the page `frontend`.
- `tab-archaeologist/backend/src/package.json` is named `tab-archaeologist`. Its scripts point at `src/server.js`. The server file that is present is an empty `src/servers.js`, and `src/routes/health.routes.js` is empty.

Run the app from `DECISION/`, not from `tab-archaeologist/`.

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

## Recent history

All of this landed on 4 Dec 2026:

1. Initial commit: this README contained only `# tabArcheologist`.
2. `Created structure`: the `tab-archaeologist/` frontend starter and backend package.
3. `Renamed Project`: the `DECISION/` backend and a first frontend that only printed the health-check message.
4. `Initial page was created`: replaced that screen with an app shell, `public/decision-logo.png`, and the first stub files for the sidebar, top bar, overview, and dialog.
5. `Fixed formating` and `Formating was fixed again` (the messages spell it “formating”): the component behavior and the dark-theme styles that the app uses now.
6. `Delete DECISION/backend/.env`: the backend env file was removed from the repo. The server still loads `dotenv` and still defaults `PORT` to 3000.
