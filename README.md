# CodeLens — AI-Powered Codebase Explorer

CodeLens analyzes a GitHub repository or uploaded ZIP and provides an AI-assisted overview of its structure, architecture, and code. Use it to explore files, view an architecture diagram, ask questions, and read generated tutorials.

## Features

- Analyze public GitHub repositories or upload a project ZIP.
- Browse the analyzed file structure and basic file/function/class metrics.
- View an architecture diagram with AI-identified concepts grouped by the directories of their supporting files.
- Create an account with an email and password; registered accounts persist across server restarts.
- Ask questions about the analyzed codebase.
- Read generated, project-specific tutorial chapters.
- Export analysis results as JSON.

Architecture components and their relationships are AI-inferred from the analyzed content. Treat them as navigation aids, not guaranteed facts. The file graph is not part of the current UI.

## Requirements

- Node.js and npm.
- An API key for a supported language model provider, such as Groq or Gemini.

## Setup

Install dependencies from the project root:

```bash
npm run install-all
```

Create `server/.env` from `server/.env.example`, then configure a supported model provider:

```env
PORT=5000
LLM_PROVIDER=GROQ
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.1-8b-instant

# Optional; increases GitHub API rate limits
GITHUB_TOKEN=your_github_token
```

Users can register through the login screen with any valid email and a password of at least 8 characters. Passwords are stored as salted scrypt hashes in `server/data/users.json`, which is excluded from version control. Existing installations may continue using optional legacy `LOGIN_USERS` and `MEMBER_EMAILS` entries; do not commit real credentials in `.env`.

Start the client and server from the project root:

```bash
npm run dev
```

The Vite client and Express API run together in development. The server health endpoint is available at `http://localhost:5000/api/health`.

## Tests and checks

Run backend tests:

```bash
npm test --prefix server
```

Run client lint and production build:

```bash
npm run lint --prefix client
npm run build --prefix client
```

## Project layout

```text
client/                 React + Vite user interface
  src/components/       Explorer, architecture, chat, and tutorial views
server/                 Express API
  services/             GitHub fetching, ZIP extraction, AI, and metrics
  test/                 Backend tests
```

## Analysis limitations

- GitHub analysis fetches up to 300 matching files, each no larger than 100 KB.
- ZIP uploads are limited to 50 MB by default; extracted file-count and total-size limits are configurable in the server environment.
- Function/class counts and some dependency relationships are heuristic and may be incomplete.
- Architecture diagrams rely on AI analysis and are not static-analysis guarantees.
- Sessions and analysis context are held in server memory and are lost when the server restarts. User accounts persist in a local JSON file, which is suitable for a single-instance prototype but not concurrent or multi-instance production deployments.
