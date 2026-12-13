# LLM API Backend

Minimal Express server demonstrating safe OpenAI **Responses API** usage with:
- Environment-based API key (`OPENAI_API_KEY` in `.env`, ignored by git)
- Separate developer `instructions` and user `input`
- Live HTTP streaming
- Strict **Structured Outputs** JSON extraction

## Setup

1. Install dependencies:
   ```powershell
   npm install
   ```
2. Copy `.env.example` to `.env` and add your real OpenAI API key:
   ```env
   OPENAI_API_KEY=sk-your-real-key-here
   ```
3. Start the server:
   ```powershell
   npm start
   ```

## Endpoints

### `POST /api/ai`
Accepts `{ "topic": "..." }` (or `{ "message": "..." }`) and returns `{ "answer": "..." }` using controlled study-helper instructions.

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

## Test Scripts

With the server running and a valid `OPENAI_API_KEY` in `.env`:
```powershell
node test-prompts.js
node test-event-extractor.js
```
