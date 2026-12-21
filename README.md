# FocusFlow AI

A productivity workspace evolved from a Google Keep-inspired React application. FocusFlow combines personal note management with an AI assistant that turns rough notes into concise summaries and clearly extracted action items.

## Features

- Create, edit, search, pin, archive, restore, and delete notes
- Organize notes with category tags, reminders, and light/dark themes
- Dashboard overview for notes and productivity
- AI Notes Assistant powered by Google Gemini
- Extract summaries and action items, including owners and due dates when explicitly present
- Automatic retry with exponential backoff for temporary Gemini server/capacity errors
- Configurable fallback Gemini model if the primary model remains unavailable
- Keep the Gemini API key on the Express server, never in the browser

## Stack

- React 19 and Vite 8
- Node.js and Express 5
- Google Gen AI JavaScript SDK
- Google Gemini Developer API
- Browser localStorage for note persistence

## Run locally

### 1. Install frontend dependencies

From the project root:

```bash
npm install
```

### 2. Configure the AI backend

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env`, then add your Google AI Studio API key:

```env
GEMINI_API_KEY=your_actual_api_key
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite
PORT=3001
```

Keep `server/.env` private. It is ignored by Git. You can change the primary and fallback model IDs in this file if model availability changes.

### 3. Start the backend

In a terminal, from the `server` directory:

```bash
npm run dev
```

The API runs at `http://localhost:3001`. You can check it at `http://localhost:3001/api/health`.

### 4. Start the frontend

Open a second terminal at the project root:

```bash
npm run dev
```

Open the local URL printed by Vite. Vite forwards `/api` requests to the backend during development.

## AI reliability strategy

For temporary provider/server errors (HTTP 500, 502, 503, and 504), FocusFlow retries the selected primary model twice using exponential backoff with a small random jitter. If it remains unavailable, the server tries the configured fallback model with the same retry policy.

The app does not automatically retry authentication, invalid-request, or quota/rate-limit errors (such as HTTP 400, 401, 403, or 429), because waiting and repeating those requests may not resolve the underlying issue. The UI keeps the user's pasted notes in place when a request fails so they can retry manually.

## AI endpoint

`POST /api/ai/organize`

Request:

```json
{ "notes": "Meeting notes go here..." }
```

Response:

```json
{
  "summary": "A concise summary.",
  "actionItems": [
    {
      "task": "Send the revised quote",
      "owner": "",
      "dueDate": "tomorrow",
      "priority": ""
    }
  ],
  "model": "gemini-3.8-flash"
}
```

The API validates input and limits note content to 20,000 characters. The extraction prompt instructs the model not to invent missing owners, deadlines, or priorities.

## Production build

From the project root:

```bash
npm run build
```

The frontend and backend must both be deployed for AI features to work in production. Configure the same environment variables in the backend hosting provider; never add the Gemini key to frontend environment variables.

## Local note storage

Notes remain in the browser under `keep-clone-notes-v1`; the selected theme is stored under `keep-clone-theme`. This data is tied to the browser and website origin.

## Author

**Gcina Banele Kubeka**

- GitHub: [Banele1815](https://github.com/Banele1815)
- Portfolio: [gcina-banele-portfolio.netlify.app](https://gcina-banele-portfolio.netlify.app)
- LinkedIn: [gcina-banele-kubeka](https://www.linkedin.com/in/gcina-banele-kubeka)
