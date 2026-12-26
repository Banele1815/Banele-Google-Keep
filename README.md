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
