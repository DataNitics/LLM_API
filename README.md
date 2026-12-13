# LLM API Backend

## AI feature proof

- **Feature:** Campus study helper (streaming explanations) & campus event extractor (structured JSON)
- **Backend route file:** [`server.js`](server.js)
  - `POST /api/ai` — Controlled study explanation with separate `instructions` and `input`
  - `POST /api/ai/stream` — Live HTTP streaming of text chunks to [`public/index.html`](public/index.html)
  - `POST /api/event/extract` — Structured Outputs (`json_schema`, `strict: true`, `additionalProperties: false`)
- **OpenAI API used:** Responses API (`client.responses.create`)
- **Key handling:** Reads `process.env.OPENAI_API_KEY` on the server only (`.env` is gitignored; see [`.env.example`](.env.example))
- **Output modes:** Both **Streaming** (`/api/ai/stream`) and **Structured Outputs** (`/api/event/extract`)
- **Error handling & limits:** Input length check (`MAX_INPUT_CHARS`, default `4000`), `max_output_tokens` on every call, daily request guard (`DAILY_REQUEST_LIMIT`, default `200`), targeted retries with `Retry-After` / exponential backoff + jitter for `429` and `503`, and safe user-facing error messages
- **Run locally:**
  1. Copy `.env.example` to `.env`
  2. Set `OPENAI_API_KEY=your_key_here` in `.env`
  3. Install dependencies: `npm install`
  4. Start the server: `npm start`
  5. Open `http://localhost:3000` for the streaming demo, or run the test scripts below

> Do not put your OpenAI API key in browser code, mobile code, screenshots, or commits.

## Architecture

![Secure OpenAI Responses API architecture](docs/architecture.jpg)

## Setup

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env` and add your real OpenAI API key:
   ```env
   OPENAI_API_KEY=replace_with_your_key
   ```
3. Start the server:
   ```powershell
   npm start
   ```

## Endpoints

### `POST /api/ai`
Accepts `{ "topic": "..." }` (or `{ "message": "..." }`) and returns `{ "answer": "...", "usage": ... }` using controlled study-helper instructions.

### `POST /api/ai/stream`
Accepts `{ "prompt": "..." }` (or `topic`/`message`) and streams `text/plain; charset=utf-8` chunks live as they arrive. Demo UI is served at `http://localhost:3000`.

### `POST /api/event/extract`
Extracts structured campus event details using `strict: true` and `additionalProperties: false`.

**Request**
```json
{
  "eventText": "Intro to Git & GitHub Workshop on Friday, 15 March 2026 at Seminar Hall B. Fee: Rs 50."
}
```

**Expected Response Shape**
```json
{
  "event": {
    "title": "Intro to Git & GitHub Workshop",
    "date_text": "Friday, 15 March 2026",
    "venue": "Seminar Hall B",
    "fee_rupees": 50,
    "tags": ["git", "github", "workshop"]
  }
}
```

**Schema Rules**
- All 5 fields are **required**: `title`, `date_text`, `venue`, `fee_rupees`, `tags`.
- Unknown optional values use `null` (`date_text`, `venue`, `fee_rupees`).
- `additionalProperties` is set to `false` so extra keys cannot appear.
- **UI note:** When `fee_rupees` is `null`, display `"Fee not mentioned"` rather than treating it as `0` (free).

## Cost and token tracking

- This app calls OpenAI from backend routes only.
- Each request sets `max_output_tokens` (`180` for `/api/ai` and `/api/ai/stream`, `250` for `/api/event/extract`).
- The server tracks a simple daily request count (`DAILY_REQUEST_LIMIT`, default `200`) and returns a friendly `429` message if exceeded.
- After each successful response, the server logs `openai_usage` with the route name, model, `response_id`, `daily_count`, and full `usage` object.
- Cost should be estimated using the current OpenAI pricing page for the selected model (prices are not hard-coded here).
- During testing, also check the OpenAI Usage Dashboard, because Playground usage counts too.

## Test Flow

With the server running and a valid `OPENAI_API_KEY` in `.env`:
```powershell
node test-prompts.js
node test-event-extractor.js
```
