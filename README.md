# FocusFlow AI

FocusFlow AI is a responsive productivity workspace that brings note-taking, task management and AI-assisted organisation together. It evolved from a Google Keep-inspired application and is built as a full-stack JavaScript project.

## Features

- Create, edit, search, pin, archive, restore and delete notes
- Organise notes with categories, reminders and light/dark themes
- Manage tasks with filtering, sorting, bulk actions and recurring schedules
- Use Google Gemini to summarise notes and extract actionable tasks
- Retry temporary Gemini provider errors and fall back to a configured model
- Keep the Gemini API key on the server; it is never bundled into the frontend

## Technology

- React 19, Vite 8 and JavaScript
- Node.js and Express 5
- Google Gen AI JavaScript SDK / Gemini API
- Browser localStorage for notes, tasks and theme preferences
- Git and GitHub pull-request workflow

## Run locally

Requirements: Node.js 22.12+ (or a compatible current LTS release) and npm.

1. Install frontend dependencies from the repository root:

   ```bash
   npm install
   ```

2. Install backend dependencies:

   ```bash
   npm --prefix server install
   ```

3. Create `server/.env` from `server/.env.example` and add your Google AI Studio key:

   ```env
   GEMINI_API_KEY=your_google_ai_studio_api_key
   GEMINI_MODEL=gemini-3.8-flash
   GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
   PORT=3001
   ```

   Never commit `server/.env` or paste the key into frontend code. The repository ignores environment files.

4. Start the API in one terminal:

   ```bash
   npm --prefix server run dev
   ```

5. Start Vite in another terminal:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite. During development, Vite proxies `/api` requests to the Express server at port 3001.

## Test-note samples

The following three deliberately different samples are included in `test-notes/`. Run each through the AI Notes Assistant and inspect the summary and extracted actions before adding them to Task Manager.

| Sample | What it checks | Expected behaviour |
|---|---|---|
| `01-project-kickoff.md` | Named owners and explicit deadlines | Extract the named actions and preserve the dates as written. |
| `02-ambiguous-follow-up.md` | Missing owner and vague timing | Keep owner and due date empty where the notes do not specify them; do not invent a calendar date. |
| `03-no-action-items.md` | Notes with no actionable commitments | Produce a concise summary and an empty action-item list. |

These are test fixtures, not evidence of a completed test run. Record the actual output and any corrections during manual testing before submission.

## Design decisions

- **React and Vite:** keep the interface responsive and fast to develop.
- **Express API:** keep the Gemini credential on the server rather than exposing it in browser code.
- **Structured JSON output:** make summaries and action items predictable for the interface and Task Manager.
- **Conservative extraction:** leave owner, due date and priority blank when the source notes do not clearly provide them. This is safer than inventing commitments.
- **Browser localStorage:** keep the mini-project simple and usable without account setup or a paid database. This means data is local to the browser and does not sync between devices.

## How AI was used to build this project

AI coding assistants were used during development to help reason about React components, implement and refine the Gemini API integration, diagnose bugs, and improve documentation. Changes were reviewed and iterated through GitHub branches and pull requests rather than accepted blindly. The Gemini model is also used at runtime to summarise notes and extract action items; the server validates the returned structure before sending it to the client.

## AI limitations and how they are handled

A key risk for an organiser is presenting an assumption as a fact. For example, a note such as “follow up with the supplier soon” does not identify an owner or a calendar due date. The prompt explicitly requires empty owner and due-date fields when these are not stated, and the server normalises missing or malformed fields to empty strings. The interface displays “Owner not specified” and “No due date” rather than implying that details were known.

This is a documented edge case and mitigation, not a claim that every model response is always correct. The three sample notes should be run through the app and the actual output reviewed before submission.

## What I would improve with more time

- Add automated tests for API validation, response parsing and date/owner edge cases.
- Add cloud-backed persistence and authentication so notes can sync across devices.
- Add user confirmation and editing of AI-extracted actions before saving them.
- Improve observability and rate-limit handling for the AI endpoint.

## API

- `GET /api/health` — reports API health and whether a Gemini key is configured (never returns the key).
- `POST /api/ai/organize` — accepts `{ "notes": "..." }` and returns a summary plus extracted action items.

The AI endpoint validates input and limits note content to 20,000 characters. Its prompt instructs Gemini not to invent owners, deadlines or priorities.

## Production deployment

The repository includes a Render Blueprint at `render.yaml`. It configures one Node web service that builds the Vite frontend and serves it from Express alongside the API.

1. In Render, create a new Blueprint deployment from this GitHub repository.
2. Add the real `GEMINI_API_KEY` as a secret environment variable when prompted. Do not add it to GitHub or the frontend.
3. Deploy the service. Render builds the frontend and starts the Express server.
4. Once deployed, verify `/api/health` on the generated Render URL and test the AI organiser in the browser.

A successful GitHub build does not by itself mean the public service has been deployed. The live URL should only be published after the Render deployment and browser checks succeed.

## Data storage

Notes, tasks and theme preferences currently use browser `localStorage`. They persist in the same browser and website origin, but they are not synchronised across devices or users and are not backed up to a cloud database. Cloud accounts and cross-device sync are future enhancements, not current features.

## Build

```bash
npm install
npm --prefix server install
npm run build
```

## Author

**Gcina Banele Kubeka**

- GitHub: [Banele1815](https://github.com/Banele1815)
- Portfolio: [gcina-banele-portfolio.netlify.app](https://gcina-banele-portfolio.netlify.app)
- LinkedIn: [Gcina Banele Kubeka](https://www.linkedin.com/in/gcina-banele-kubeka)
