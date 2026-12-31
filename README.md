# Fieldnotes — MERN + AI Knowledge Workspace

A portfolio project for demonstrating full-stack product work and grounded AI answers. Fieldnotes collects project notes and gives users a simple workspace assistant that retrieves relevant notes before answering.

## Features

- Responsive React dashboard with workspace navigation, project activity, note search, and assistant chat.
- Express REST endpoints to list and create notes, plus a health endpoint.
- MongoDB/Mongoose document model with input validation and timestamps.
- Retrieval-assisted LLM answers: rank relevant notes, pass only those notes to the model, request citations, and bound the response size.
- Local lexical retrieval fallback when no OpenAI key is configured. The frontend also includes a small in-memory preview if the API is offline.
- API key stays on the server; it is never bundled into the browser.

## Run locally

1. Install Node.js 20 or newer and MongoDB (local or Atlas).
2. Copy `.env.example` to `.env` and set `MONGODB_URI`. `OPENAI_API_KEY` is optional for local search; add one to enable generated answers.
3. Install and launch:

   ```sh
   npm install
   npm run dev
   ```

4. Open `http://localhost:5173`.

The Vite dev server proxies `/api` calls to Express at port 5000. To build the frontend, run `npm run build`. Deploy the static `dist` app and Express API separately, set the environment variables, and configure your host to route `/api` to the API service.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and database status |
| GET | `/api/documents` | Recent notes |
| POST | `/api/documents` | Create a note (`title`, `content`, optional `project`, `type`) |
| POST | `/api/ai/ask` | Answer a question from retrieved notes (`question`) |

## AI and retrieval notes

This starter uses a transparent lexical ranking pass before the LLM call so the first version works without embeddings infrastructure. It is a practical MVP, not semantic retrieval. A strong next iteration is chunked note ingestion plus OpenAI embeddings and MongoDB Atlas Vector Search, with a lexical fallback, retrieval evaluation examples, and token/cost logging. The system prompt constrains answers to retrieved sources and treats note contents as untrusted text.

## Portfolio walkthrough

Describe the end-to-end flow: React sends a question to Express; the API validates it, retrieves the best note matches, and either returns a local grounded excerpt or asks the LLM to answer from those sources. Talk through why the API key stays server-side, why answers show sources, and how you would evaluate retrieval quality before introducing vector search.

**Before sharing:** add your own name and project screenshots, connect a real MongoDB database and AI key, deploy it, then replace this README's demo details with your actual implementation notes and live links. Don't describe the sample notes or deployment as your personal production work until you have built and verified those parts.
