<p align="center">
  <img src="DECISION/frontend/public/decision-logo.png" alt="DECISION logo" width="220" />
</p>

<h1 align="center">DECISION</h1>

<p align="center">
  Clarify a choice with Gemini, then analyze, challenge, and get a recommendation.
</p>

<p align="center">
  <a href="https://react.dev/"><img alt="React 19" src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" /></a>
  <a href="https://vite.dev/"><img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" /></a>
  <a href="https://expressjs.com/"><img alt="Express 5" src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" /></a>
  <a href="https://www.postgresql.org/"><img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-pg-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" /></a>
  <a href="https://ai.google.dev/gemini-api/docs"><img alt="Gemini" src="https://img.shields.io/badge/Gemini-3.5_Flash_Lite-8E75B2?style=for-the-badge&logo=google-gemini&logoColor=white" /></a>
  <a href="https://nodejs.org/"><img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" /></a>
</p>

<p align="center">
  <a href="#features">Features</a> ·
  <a href="#tech-stack">Tech stack</a> ·
  <a href="#setup">Setup</a> ·
  <a href="#environment">Environment</a> ·
  <a href="#api">API</a> ·
  <a href="#project-structure">Project structure</a> ·
  <a href="#template-notes">Template notes</a>
</p>

The GitHub repository is named **DECISISON**. Run the app from the `DECISION/` directory. The UI calls `VITE_API_URL`, or `http://localhost:3000` when that variable is unset.

<a id="features"></a>

## ✨ Features

- **Navigation.** Overview, My decisions, and Insights are all clickable. Choosing one closes an open decision and shows that page. The logo button returns to Overview. The sidebar shows the avatar letter “Y” and the name “My workspace”. There is no sign-in.
- **New decision.** “New decision” opens a dialog titled “A decision to make.” The title is required; a whitespace-only title is ignored. Notes are optional. The notes placeholder is “What matters most to you? What should be considered?” A “Speak” button on the notes field uses the browser’s `SpeechRecognition` or `webkitSpeechRecognition` (`en-US`, continuous, final results only) and appends the transcript to the notes. While it listens the button says “Stop” and the line is “Listening...”. If the browser has no speech recognition: “Speech recognition is not supported in this browser.” If the microphone is blocked: “Microphone access was denied. Allow microphone access to dictate.” Other failures say “Speech recognition stopped. Please try again.” or “Could not start speech recognition. Please try again.” Closing the dialog stops recognition. Submit is “Save decision”, or “Please wait...” while the request runs.
- **Options to compare.** The dialog starts with two optional option fields and can add up to four. Remove is available only when there are more than two. The counter is how many fields are non-blank, out of 4. Placeholders are “Accept the offer”, “Decline the offer”, and “Another possibility...”. The hint is “Add up to four options to include them in the analysis, or leave them blank.” Blank fields are dropped. The remaining options are numbered into the `/api/gemini/clarify` and `/api/gemini/analyze` text, or that text says “No options provided yet.” Create stores them in the `options` column. Edit loads `decision.options` when that array has at least two entries; otherwise it starts from two blank fields.
- **Clarification before analysis.** Submit `POST`s `/api/gemini/clarify` with the title and notes. The overlay heading is “Understanding your situation...” and the body is “DECISION is processing your information. This may take a moment.” If no message is set, the heading is “Working on your decision...”. On success the first dialog closes and “Let's understand your situation.” opens, using the model’s introduction. Each question shows its reason and an optional answer. “Back” returns to the first dialog. “Analyze my decision” (or “Analyzing...” while it runs) `POST`s `/api/gemini/analyze` with the title, the initial notes, and each question plus its answer, or “Not provided — this information is unknown.” The prompt tells the model not to invent answers. The page then `POST`s `/api/decisions` with the analysis and that clarification object. The overlay heading for that step is “Analyzing your decision...”. Errors stay in the open dialog. Success closes the dialogs and opens the analysis page. The client rejects a clarification payload whose `questions` field is not an array.
- **Edit.** Each card has Edit. It opens the same dialog, titled “Refine your decision.”, with the title, notes, and saved options filled in, and `PUT`s `/api/decisions/:id`. The button reads “Save changes”. That call does not run Gemini again. The overlay heading is “Saving your changes...”. A whitespace-only title is ignored. If the title, notes, or options differ from the stored row, `analysis_stale` becomes true and `clarification`, `comparison`, `recommendation`, and `challenge` are set to null. `analysis` and `simulator` stay. The analysis page then shows “Your decision has changed.” and only the Simulator tab. The notice says to create a new decision to analyze the updated details. Success updates the list and the open analysis when it is the same decision.
- **Analysis page.** Tabs are Summary (the default), Compare, Recommendation, Challenge, and Simulator. When `analysis_stale` is true, only Simulator stays in the tab list. Summary shows the title, notes, summary, factors, risks, missing information, questions, and one next step, plus “The final choice is yours.” “Back to overview” returns to the list. Empty arrays render “No factors identified.”, “No risks identified.”, “No missing information identified.”, or “No additional questions.”
- **Saved list.** On load the page `GET`s `/api/decisions`. While that runs, Overview and My decisions say “Loading your saved decisions…”. On failure they show “Unable to load saved decisions.” plus the error, and “Retry loading decisions”. Cards are newest first. A card shows the title, notes (or “No notes added”), the label “In progress” or “Completed”, the date from `createdAt`, and Delete. Clicking a card opens its analysis.
- **Delete.** Delete asks `window.confirm`. On confirm the page `DELETE`s `/api/decisions/:id`, removes the card, and leaves the analysis page if that decision was open. A failed delete calls `alert` with the error message.
- **Counts.** “All decisions” is the length of the list. “Completed” counts rows whose `status` is `completed`. “In progress” is the rest, including a missing status. Each card says “Completed” or “In progress” from that same check.
- **Complete or reopen.** On the analysis page, “✓ Complete decision” `PUT`s `/api/decisions/:id/status` with `completed`. “↻ Reopen decision” sends `in_progress`. While the request runs the button says “Updating...”. The badge and the line “This decision has been marked as completed.” or “You are still working through this decision.” follow the saved status. A failure is shown under the button. The list is updated in memory from the returned row.
- **My decisions.** The page title is “My decisions.” Search matches the title or notes, case-insensitively. The filter is All decisions, In progress, or Completed. In progress means any status other than `completed`. Each row has Open, Edit, and Delete. Empty workspace: “No decisions yet. Create your first one from Overview.” No matches: “No decisions match your search.”
- **AI recommendation.** On the Recommendation tab, “Generate Recommendation →” `POST`s `/api/gemini/recommend` with the title, notes, analysis, and clarification, then `PUT`s `/api/decisions/:id/recommendation`. The page shows the recommended option, rationale, confidence and why, counterarguments (“Why this might be wrong”), what could change the result (“What might change our mind”), and missing information (“What we still need to know”). Empty lists read “No counterarguments identified.”, “No additional factors identified.”, and “No major missing information identified.” While it runs, the first button says “Evaluating your decision...”. “Regenerate Recommendation ↻” repeats the calls and says “Generating...” while it runs. The recommendation cards stay hidden until the request finishes. The saved object reloads from `decision.recommendation`, and the in-memory list is updated from the returned row.
- **Compare.** The Compare tab says “Compare your options.” With fewer than two saved options it says “At least two options are required. Edit your decision to add them.” Otherwise “Compare Options →” `POST`s `/api/gemini/compare` and `PUT`s `/api/decisions/:id/comparison`. The button reads “Comparing your options...” and the page says “Evaluating advantages, disadvantages, risks and long-term impact...”. The table columns are the option names. Rows are Advantages, Disadvantages, Risks, Long-term impact, and Unknowns. An empty cell says “Unknown”. “What stands out” lists `overallNotes` when that array is not empty. “Regenerate Comparison ↻” repeats the calls and says “Comparing...” while it runs. The saved object reloads from `decision.comparison`, and the list is updated from the returned row.
- **Insights.** The page title is “Insights.” It shows total decisions, completed, in progress, and AI recommendations (rows that are not stale and have `recommendation`). Factor and risk rankings skip rows with `analysis_stale`. Completion rate is `Math.round(completed / total * 100)`, or 0 when the list is empty, with the line “N of M decisions completed.” Common factors and recurring risks are the top 5 strings from each decision’s `analysis.factors` and `analysis.risks`, trimmed, grouped case-insensitively, and sorted by count. Empty states: “No factors available yet. Analyze a decision to see patterns.” and “No risks available yet. Analyze a decision to see patterns.” The footer says insights describe recurring patterns, not decision quality.
- **Saved context.** On the Summary tab, “View original context and answers” opens “Your Context”: the original notes, or “No additional context was provided.”, and each stored clarification question, reason, and answer. A blank answer reads “Not answered”. If no questions were stored: “No clarification questions were recorded for this decision.”
- **Voice.** A newly saved analysis speaks its summary once. Reopening a decision does not. The script starts “Alright, I've finished analyzing your decision.” Stale analyses are not spoken. On the Recommendation tab, when a recommendation exists, “Listen to recommendation” speaks it. The button says “Preparing audio...” while the request runs. The script starts “Alright, let's take a look at your decision.” Generating or regenerating a recommendation does not speak it. The `<audio>` element is hidden (`display: none`) and has no controls. A new request pauses the current clip. When the MP3 is ready the page calls `play()`. If the browser blocks that, it logs “Browser blocked automatic audio playback:”. A failed request shows the error on the Recommendation tab. Both scripts `POST` `/api/elevenlabs/speak`. Dictation in the new-decision dialog is the browser speech API, not ElevenLabs.
- **Challenge.** On the Challenge tab, “Challenge My Decision →” `POST`s `/api/gemini/challenge`, then `PUT`s `/api/decisions/:id/challenge`. The page shows the core assumption, blind spots, counterarguments, overlooked risks, an alternative perspective, and challenging questions. While it runs, the button reads “Challenging your decision...” and the page says “Examining your assumptions and looking for blind spots...”. Errors appear under the button. A saved challenge hides the first button and shows “Challenge Again ↻”, which runs the same two calls. Opening a decision uses `decision.challenge` from the loaded row. The in-memory list is not updated until the next load.
- **What If Simulator.** The Simulator tab renders `Simulator`. “Add a factor” takes a name, a baseline of 0 or more, a unit (the field starts as `$`), “Better when” Lower or Higher (default Lower), and importance 1–5 (default 3). The simulated value starts equal to the baseline. “Reset scenario” puts every simulated value back to its baseline. “Save Scenario →” `PUT`s `/api/decisions/:id/simulator` with `{ variables }` and then shows “Scenario saved successfully.” The score and interpretation come from `calculateSimulation`. A zero baseline shows “Impact cannot be calculated from a zero baseline.” The disclaimer says this is a weighted comparison of percentage changes, not a prediction. An empty list shows “No factors added yet”. A saved scenario reloads from `decision.simulator.variables`, and the open decision in memory is updated with that simulator object. The simulator data is kept when an edit marks the analysis stale.
- **API status.** On load the page requests `/api/health` on `API_BASE_URL` and the top bar shows “Connecting to local API”, “Local API connected”, or “Local API unavailable”. A successful decision load also sets the status to connected.

The footer still says “Private by design · Stored in this browser”. Decisions are loaded from and written to Postgres. The page does not use `localStorage` or `sessionStorage`.

The UI does not call `POST /api/gemini/test` or `GET /api/gemini/ping-ai`.

<a id="tech-stack"></a>

## 🧰 Tech stack

Two independent npm packages. There is no root `package.json`, workspace, Docker setup, or test runner.

| Part | Stack |
| --- | --- |
| UI | React 19 and React DOM (`^19.3.1`), Vite 8 (`^8.4.0`), `@vitejs/plugin-react` (`^6.3.0`). JavaScript and JSX. |
| UI lint | Oxlint (`^1.94.0`). |
| API | Node.js ESM, Express 5 (`^5.3.0`), `cors` (`^2.8.6`), `dotenv` (`^18.0.10`), `@google/genai` (`^3.7.0`), `pg` (`^8.23.1`). Dev server: nodemon (`^3.1.14`). |

`pg` is used. `database.js` creates a `Pool` from `DATABASE_URL` with `ssl: { rejectUnauthorized: false }`. `gemini.service.js` calls `models.generateContent` on the model `gemini-3.5-flash-lite` with `thinkingLevel: "low"`, `maxOutputTokens: 1024`, and a 30 second timeout. Structured analysis asks for JSON and parses `response.text`.

Lockfile pins include React 19.3.1, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1, Oxlint 1.96.0, Express 5.3.0, `@google/genai` 3.7.0, `pg` 8.23.1, and nodemon 3.1.14.

<a id="requirements"></a>

## 📋 Requirements

- [Node.js](https://nodejs.org/) 22.12 or newer to run the API and the UI together. Vite 8 declares `^20.19.0 || >=22.12.0`. `@google/genai` declares `node >= 22`, and the server loads that package at startup.
- npm.
- `DATABASE_URL` for a Postgres database. The process exits if the variable is missing or `SELECT NOW()` fails, so the HTTP server does not start.
- `GEMINI_API_KEY` for analysis, `/api/gemini/test`, and `/api/gemini/ping-ai`. Health and decision reads do not check this key until a Gemini call runs.
- `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` for `/api/elevenlabs/speak`. There is no new npm package; the route calls the ElevenLabs HTTP API with `fetch`.

<a id="setup"></a>

## 🚀 Setup

Use two terminals.

**API**

```bash
cd DECISION/backend
npm install
npm run dev
```

`npm run dev` runs `nodemon src/server.js`. Startup checks the database, creates the `decisions` table when it is missing, then listens on `PORT` or **3000**. Logs include `Tiger Data connected successfully!`, `Decisions table is ready!`, `Challenge column is ready!`, `Simulator column is ready!`, `Options column is ready!`, `Recommendation column is ready!`, `Clarification column is ready!`, `Comparison column is ready!`, and `DECISION backend listening on port …`. A failed startup logs `Server startup failed:` and exits.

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

**Lint** (frontend only):

```bash
cd DECISION/frontend
npm run lint
```

`npm run lint` runs Oxlint.

<a id="environment"></a>

## 🔐 Environment

The server loads environment variables with `dotenv`.

| Variable | Required | Role |
| --- | --- | --- |
| `DATABASE_URL` | Yes, to boot | Postgres connection string for `new Pool({ connectionString })`. If it is unset, importing `database.js` throws `DATABASE_URL is missing in .env`. |
| `GEMINI_API_KEY` | For Gemini routes | Key passed to `new GoogleGenAI({ apiKey })`. If it is unset when a Gemini function runs, that function throws `GEMINI_API_KEY is missing in .env`. |
| `ELEVENLABS_API_KEY` | For speech | Sent as the `xi-api-key` header to ElevenLabs. |
| `ELEVENLABS_VOICE_ID` | For speech | Path segment in `https://api.elevenlabs.io/v1/text-to-speech/{voiceId}`. If either speech variable is missing, `/api/elevenlabs/speak` returns HTTP 500 `{ "success": false, "error": "ElevenLabs configuration is missing." }`. |
| `PORT` | No | API HTTP port. Defaults to `3000`. |
| `VITE_API_URL` | No | Frontend base URL in `DECISION/frontend/.env`. Defaults to `http://localhost:3000`. Trailing slashes are removed. See `DECISION/frontend/.env.example`. |

No `.env` file is in the current tree. `DECISION/.gitignore` ignores `.env`, `.env.local`, and `.env.*.local` under `DECISION/`. `DECISION/frontend/.gitignore` ignores those env files, plus `node_modules`, `dist`, logs, and editor files. Put `DATABASE_URL`, `GEMINI_API_KEY`, and `PORT` in `DECISION/backend/.env` locally. Do not commit that file.

```bash
# DECISION/backend/.env
DATABASE_URL=postgres://USER:PASSWORD@HOST:5432/DATABASE
GEMINI_API_KEY=your-gemini-api-key
ELEVENLABS_API_KEY=your-elevenlabs-api-key
ELEVENLABS_VOICE_ID=your-voice-id
PORT=3000
```

```bash
# DECISION/frontend/.env
VITE_API_URL=http://localhost:3000
```

The UI uses `VITE_API_URL`. If the API is not at that origin, the top bar stays on “Local API unavailable” and the decision requests fail.

<a id="api"></a>

## 🔌 API

Base URL with the defaults: `http://localhost:3000`.

CORS uses the `cors` package defaults, and `express.json()` is mounted. Routes are `/api/health`, `/api/gemini`, `/api/decisions`, and `/api/elevenlabs`.

| Method | Path | What it does | UI |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Liveness JSON for the top bar | Yes |
| `POST` | `/api/gemini/test` | Sends `prompt` to Gemini and returns the text | No |
| `POST` | `/api/gemini/clarify` | Returns 3–5 clarification questions | Yes, before analysis |
| `POST` | `/api/gemini/analyze` | Returns a structured decision analysis | Yes, after clarification |
| `POST` | `/api/gemini/challenge` | Returns a structured challenge of an existing analysis | Yes, from the analysis page |
| `POST` | `/api/gemini/recommend` | Returns a structured recommendation | Yes, from the Recommendation tab |
| `POST` | `/api/gemini/compare` | Compares 2–4 saved options | Yes, from the Compare tab |
| `GET` | `/api/gemini/ping-ai` | Asks the model to reply `OK` | No |
| `GET` | `/api/decisions` | Lists saved decisions, newest first | Yes, on load |
| `POST` | `/api/decisions` | Inserts one decision | Yes, after analysis |
| `PUT` | `/api/decisions/:id` | Updates title and description only | Yes, from Edit |
| `PUT` | `/api/decisions/:id/status` | Sets `in_progress` or `completed` | Yes, from the analysis page |
| `PUT` | `/api/decisions/:id/challenge` | Stores the challenge JSON | Yes, after a challenge |
| `PUT` | `/api/decisions/:id/simulator` | Stores `{ variables }` for the What If Simulator | Yes, Save Scenario |
| `PUT` | `/api/decisions/:id/recommendation` | Stores the AI recommendation JSON | Yes, after generate or regenerate |
| `PUT` | `/api/decisions/:id/comparison` | Stores the side-by-side comparison JSON | Yes, after compare or regenerate |
| `DELETE` | `/api/decisions/:id` | Deletes one decision | Yes, after confirm |
| `POST` | `/api/elevenlabs/speak` | Returns an MP3 for `text` | Yes, new-analysis summary and Listen to recommendation |

### `POST /api/elevenlabs/speak`

Body: `{ "text": "<string>" }`. A missing value or a non-string is HTTP 400 `{ "success": false, "error": "Text is required." }`. A string of only spaces is sent. Longer than 5000 characters is HTTP 400 `{ "success": false, "error": "Text is too long. Maximum is 5000 characters." }`.

The route calls ElevenLabs text-to-speech with `model_id` `eleven_multilingual_v2`, `output_format` `mp3_44100_128`, `stability` `0.5`, and `similarity_boost` `0.75`.

Success is HTTP 200 with `Content-Type: audio/mpeg` and the MP3 bytes. It is not JSON.

If ElevenLabs rejects the request, the route logs `ElevenLabs error:` plus the response text and returns that HTTP status with `{ "success": false, "error": "ElevenLabs could not generate speech." }`. Any other failure is HTTP 500 `{ "success": false, "error": "Speech generation failed." }`.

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

### `POST /api/gemini/clarify`

Body: `{ "description": "<non-empty string>" }`.

A missing value, a non-string, `""`, or a string that trims to empty is HTTP 400 `{ "success": false, "error": "Decision description is required." }`.

`decision-clarification.service.js` asks for 3 to 5 questions that are specific to this description, not generic, not already answered, and not advice. The route returns the parsed object.

HTTP 200:

```json
{
  "success": true,
  "clarification": {
    "introduction": "string",
    "questions": [
      { "id": "string", "question": "string", "reason": "string" }
    ]
  }
}
```

HTTP 500 is `{ "success": false, "error": "Failed to generate clarification questions." }`, logged as `Decision clarification failed:`. The Gemini error message is not sent to the client. The route logs `Generating clarification questions...` and `Clarification questions generated!`.

The create flow sends:

```text
Decision: <title>

Additional context:
<notes, or "No additional context provided.">
```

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

The create flow sends this `description` after the clarification step:

```text
Decision: <title>

Initial context:
<notes, or "No additional context provided.">

Clarification questions and answers:
Question 1: <question>
Answer: <answer, or "Not provided — this information is unknown.">

IMPORTANT:
Treat unanswered questions as unknown information.
Do not invent answers or make assumptions about missing details.
```

### `POST /api/gemini/challenge`

Body: `{ "title", "description", "analysis" }`. `title` and `analysis` must be truthy. Otherwise HTTP 400 `{ "success": false, "error": "Decision title and analysis are required." }`. `description` may be omitted.

`decision-challenge.service.js` asks Gemini to challenge the decision constructively: assumptions, blind spots, counterarguments, underestimated risks, another perspective, and hard questions. It must not invent facts, disagree for its own sake, or choose for the user, and it must not repeat the previous analysis. The route returns the parsed object.

HTTP 200:

```json
{
  "success": true,
  "challenge": {
    "coreAssumption": "string",
    "blindSpots": ["string"],
    "counterArguments": ["string"],
    "overlookedRisks": ["string"],
    "alternativePerspective": "string",
    "challengingQuestions": ["string"]
  }
}
```

HTTP 500 is always `{ "success": false, "error": "Failed to challenge decision." }`, logged as `Decision challenge failed:`. The Gemini error message is not sent to the client.

### `POST /api/gemini/recommend`

Body: `{ "title", "description", "analysis", "clarification" }`. `title` and `analysis` must be truthy. Otherwise HTTP 400 `{ "success": false, "error": "Title and analysis are required" }`. `description` and `clarification` may be omitted; the prompt uses “No additional context provided.” and `{}` when they are missing.

The prompt asks for a reasonable course of action, why, counterarguments, confidence (`Low`, `Medium`, or `High`), what could change the recommendation, and missing information. It must not invent facts or treat the recommendation as objective truth. The route returns the parsed object.

HTTP 200:

```json
{
  "success": true,
  "recommendation": {
    "recommendedOption": "string",
    "rationale": "string",
    "confidence": "Low | Medium | High",
    "confidenceReason": "string",
    "counterarguments": ["string"],
    "whatCouldChangeRecommendation": ["string"],
    "missingInformation": ["string"]
  }
}
```

HTTP 500 is `{ "success": false, "error": "Failed to generate recommendation" }`, logged as `Recommendation generation failed:`.

### `POST /api/gemini/compare`

Body: `{ "title", "description", "options", "analysis", "clarification" }`. `title` is required. `options` must be an array of 2 to 4 non-blank strings. Otherwise HTTP 400 `{ "success": false, "error": "A title and 2–4 valid options are required." }`.

The prompt compares every option in the given order with the same categories, and it must say “Unknown” when information is missing. The route returns the parsed object.

HTTP 200:

```json
{
  "success": true,
  "comparison": {
    "options": [
      {
        "name": "string",
        "advantages": ["string"],
        "disadvantages": ["string"],
        "risks": ["string"],
        "longTermImpact": ["string"],
        "unknowns": ["string"]
      }
    ],
    "overallNotes": ["string"]
  }
}
```

The route logs `Comparing decision options...` and `Decision comparison completed!`. HTTP 500 is `{ "success": false, "error": "Failed to compare decision options." }`, logged as `Decision comparison failed:`.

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
  analysis_stale BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(50) DEFAULT 'in_progress',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

Then, on every startup:

```sql
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS challenge JSONB;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS simulator JSONB;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS analysis_stale BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS clarification JSONB;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS recommendation JSONB;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS options JSONB DEFAULT '[]'::jsonb;
ALTER TABLE decisions ADD COLUMN IF NOT EXISTS comparison JSONB;
```

Logs are `Decisions table is ready!`, `Challenge column is ready!`, `Simulator column is ready!`, `Options column is ready!`, `Recommendation column is ready!`, `Clarification column is ready!`, then `Comparison column is ready!`. `options` defaults to an empty JSON array. `comparison` is nullable. List responses alias `created_at` as `createdAt` and include `options`, `comparison`, `clarification`, `challenge`, `simulator`, `recommendation`, `analysis`, `analysis_stale`, and `status`. JSON fields come back as objects. Inserts do not write the client’s `createdAt`; the database sets `created_at`. A new row’s `challenge`, `simulator`, and `comparison` are null until their save routes run. `clarification` and `options` are stored on insert when the body includes them.

### `GET /api/decisions`

HTTP 200: `{ "success": true, "decisions": [ { "id", "title", "description", "options", "comparison", "clarification", "challenge", "simulator", "recommendation", "analysis", "analysis_stale", "status", "createdAt" } ] }`, newest `created_at` first.

HTTP 500: `{ "success": false, "error": "Failed to fetch decisions" }`.

### `POST /api/decisions`

Body: `{ "id", "title", "description", "analysis", "clarification", "options" }`. `id`, a title that trims to a non-empty string, and `analysis` are required. Otherwise HTTP 400 `{ "success": false, "error": "ID, title and analysis are required" }`. `description` is trimmed and stored as `""` when missing. `title` is trimmed. `clarification` and `options` are stored as JSON when they are truthy, and as `null` otherwise. `id` must be a UUID or the insert fails. The UI sends `clarification` as `{ introduction, questions }`, and each question also has `answer`. It sends `options` as an array of the non-blank option strings.

HTTP 201: `{ "success": true, "decision": { ...row } }`.

HTTP 500: `{ "success": false, "error": "Failed to save decision" }`.

### `DELETE /api/decisions/:id`

HTTP 200: `{ "success": true, "message": "Decision deleted successfully" }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to delete decision" }`.

### `PUT /api/decisions/:id`

Updates `title`, `description`, and `options`. Body must include a title that trims to a non-empty string. Otherwise HTTP 400 `{ "success": false, "error": "Title is required" }`. `description` is trimmed and stored as `""` when missing. `options` is stored as JSON when it is truthy, and as `null` otherwise.

If the new title, description, or options differ from the stored values, the update sets `analysis_stale` to true and sets `clarification`, `comparison`, `recommendation`, and `challenge` to null. `analysis` and `simulator` are left as they are.

HTTP 200: `{ "success": true, "decision": { ...row } }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to update decision" }`.

Edit on a card or on My decisions calls this route. It does not change `analysis`, `simulator`, or `status` directly.

### `PUT /api/decisions/:id/status`

Body: `{ "status": "in_progress" }` or `{ "status": "completed" }`. Any other value is HTTP 400 `{ "success": false, "error": "Invalid decision status" }`.

HTTP 200: `{ "success": true, "decision": { ...row } }`, including `clarification`, `challenge`, `simulator`, `analysis`, and `status`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to update decision status" }`.

No new column is added. `status` already exists and still defaults to `in_progress` on insert.

### `PUT /api/decisions/:id/challenge`

Body: `{ "challenge": { ... } }`. `challenge` must be a non-array object. Otherwise HTTP 400 `{ "success": false, "error": "Valid challenge data is required" }`. The value is stored with `JSON.stringify` in the `challenge` column.

HTTP 200: `{ "success": true, "challenge": <stored JSON> }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to save challenge" }`.

### `PUT /api/decisions/:id/simulator`

Body: `{ "simulator": { ... } }`. `simulator` must be a non-array object. Otherwise HTTP 400 `{ "success": false, "error": "Valid simulator data is required" }`. The value is stored with `JSON.stringify` in the `simulator` column. The route does not run `calculateSimulation`.

HTTP 200: `{ "success": true, "simulator": <stored JSON> }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to save simulator" }`.

`Simulator.jsx` imports `calculateSimulation` from `DECISION/frontend/src/utils/simulator-engine.js` and renders under the challenge section. The saved body is `{ "simulator": { "variables": [ ... ] } }`. Each variable needs `id`, `name`, `baselineValue`, `simulatedValue`, `unit`, `direction` (`"higher"` or `"lower"`), and `importance`. The UI ids are `factor-<timestamp>`. A failed add shows “Enter a valid factor name and baseline value.” Save is disabled while a request is in flight or while the current values cannot be calculated. A calculation error is caught in the component, so the outcome reads “The current values cannot be calculated. Check your inputs.” Baseline and simulated values must be finite numbers ≥ 0. Importance must be a finite number from 1 to 5. Anything else throws `Invalid simulator variable: <name>`.

For each variable, `difference` is simulated minus baseline. `percentageChange` is that difference divided by the baseline, times 100, or `null` when the baseline is 0. `impactPercent` equals `percentageChange` when direction is `"higher"`, and the negation of it when direction is `"lower"`. `score` is the importance-weighted average of the non-null impacts, or `null` when every baseline is 0. `interpretation` is one of:

- `Positive impact on the selected factors.`
- `Negative impact on the selected factors.`
- `No overall change in the selected factors.`
- `Not enough baseline data to calculate an overall impact.`

The function returns `{ results, score, interpretation }`. `results` repeats each variable with the calculated fields.

### `PUT /api/decisions/:id/recommendation`

Body: `{ "recommendation": { ... } }`. `recommendation` must be truthy. Otherwise HTTP 400 `{ "success": false, "error": "Recommendation is required" }`. The value is stored with `JSON.stringify` in the `recommendation` column.

HTTP 200: `{ "success": true, "decision": { ...row, including recommendation } }`.

HTTP 404: `{ "success": false, "error": "Decision not found" }`.

HTTP 500: `{ "success": false, "error": "Failed to save recommendation" }`.

### `PUT /api/decisions/:id/comparison`

Body: `{ "comparison": { ... } }`. `comparison` must be a non-array object. Otherwise HTTP 400 `{ "success": false, "error": "Valid comparison data is required." }`. The value is stored with `JSON.stringify` in the `comparison` column.

HTTP 200: `{ "success": true, "decision": { ...row, including comparison } }`.

HTTP 404: `{ "success": false, "error": "Decision not found." }`.

HTTP 500: `{ "success": false, "error": "Failed to save comparison." }`.

<a id="project-structure"></a>

## 🗂️ Project structure

```text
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
│   │       │   └── init-database.js      # table plus options, comparison, analysis_stale, and the other JSON columns
│   │       ├── routes/
│   │       │   ├── health.routes.js
│   │       │   ├── gemini.routes.js      # test, clarify, analyze, compare, ping-ai, challenge, recommend
│   │       │   ├── decision.routes.js    # list, save, edit, delete, status, challenge, simulator, recommendation, comparison
│   │       │   └── elevenlabs.routes.js  # POST /api/elevenlabs/speak
│   │       └── services/
│   │           ├── gemini.service.js
│   │           ├── decision-clarification.service.js
│   │           ├── decision-analyzer.service.js
│   │           ├── decision-challenge.service.js
│   │           ├── decision-recomendation.service.js
│   │           └── decision-comparison.service.js
│   └── frontend/
│       ├── package.json
│       ├── vite.config.js
│       ├── index.html
│       ├── .oxlintrc.json
│       ├── .gitignore
│       ├── README.md
│       ├── .env.example
│       ├── public/decision-logo.png
│       ├── public/favicon.svg
│       └── src/
│           ├── config/api.js            # VITE_API_URL, default localhost:3000
│           ├── main.jsx
│           ├── App.jsx                   # pages, clarify, analyze, save, edit, delete, status
│           ├── App.css
│           ├── index.css
│           ├── utils/
│           │   └── simulator-engine.js   # calculateSimulation
│           └── components/
│               ├── Sidebar.jsx
│               ├── Topbar.jsx
│               ├── Overview.jsx          # list, Edit, Delete
│               ├── DecisionModal.jsx
│               ├── ClarificationModal.jsx
│               ├── AnalysisView.jsx      # tabs, status, voice, compare, challenge
│               └── Simulator.jsx         # What If Simulator
```

Frontend `node_modules` is not in git. `DECISION/backend/node_modules` is.

<a id="scripts"></a>

## 📜 Scripts

| Directory | Script | Command |
| --- | --- | --- |
| `DECISION/backend` | `dev` | `nodemon src/server.js` |
| `DECISION/backend` | `start` | `node src/server.js` |
| `DECISION/frontend` | `dev` | `vite` |
| `DECISION/frontend` | `build` | `vite build` |
| `DECISION/frontend` | `preview` | `vite preview` |
| `DECISION/frontend` | `lint` | `oxlint` |

There is no test script and no CI workflow in the repository.

<a id="template-notes"></a>

## 🧱 Template notes

`DECISION/frontend/README.md` repeats the Vite + React template notes below. This frontend depends on `@vitejs/plugin-react` (the Oxc plugin). `@vitejs/plugin-react-swc` is not installed. `DECISION/frontend/vite.config.js` registers the React plugin only, so the React Compiler stays off. `DECISION/frontend/.oxlintrc.json` enables the `react` and `oxc` plugins, with `react/rules-of-hooks` as an error and `react/only-export-components` as a warning (`allowConstantExport: true`).

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

### React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

### Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
