# Fieldnotes Jobs

Fieldnotes Jobs is a job search and application tracker built with React, Express, and MongoDB. Search and filter opportunities, save roles to a shortlist, prepare an AI-tailored application draft from a pasted job link or description, and track progress through application stages. Drafts use candidate details you provide and must be reviewed before you submit them on the employer's site.

The app includes clearly marked sample listings for preview. They are placeholders, not live openings. Users can add their own listings with a link to the employer's application page. Applications are submitted on the employer's site; Fieldnotes keeps the search organized and tracks progress.

## Features

- Search listings by title, company, location, and skills
- Filter roles by remote, hybrid, and on-site work style
- Save jobs and move them through applied, interview, and offer stages
- Add a role and its external application link
- Persist jobs in MongoDB when configured, with a local browser preview fallback
- Generate a tailored resume summary and cover letter with the `/api/application/draft` endpoint
- Deploy as a Vite app with Express API routes on Vercel

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`. During local development the server starts a temporary MongoDB instance if `MONGODB_URI` is not set.

## Environment variables

- `MONGODB_URI` — MongoDB connection string. Add it as a Vercel Secret for the Production environment.
- `OPENAI_API_KEY` — required for AI application drafts. Set it as a Vercel Secret in the Production environment.
- `OPENAI_MODEL` — optional model override; defaults to `gpt-4o-mini`.
- `CLIENT_ORIGIN` — local client origin for Express CORS.

## API

- `GET /api/health` — API and database state
- `GET /api/jobs?q=&type=&stage=` — list jobs with optional filters
- `POST /api/jobs` — add a job to the tracker
- `PATCH /api/jobs/:id` — update its application stage

The public Vercel app does not scrape job boards or submit applications for you. Connect a live job source before treating listings as current; the Apply button opens each listing's external URL.
