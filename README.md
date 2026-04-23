# HCP CRM – AI-First Interaction Logger

A CRM tool built for pharmaceutical field representatives to log and manage interactions with Healthcare Professionals (HCPs). The system supports two ways to log an interaction — a structured form or a conversational AI chat interface powered by a LangGraph agent running on Groq.

---

## What This Is

Field reps spend a lot of time documenting doctor visits, calls, and meetings. This tool makes that faster by letting them either fill out a standard form or just describe what happened in plain text. The AI agent handles the rest — it finds the right HCP, extracts the details, and logs it to the database.

---

## Tech Stack

**Backend**
- Python + FastAPI
- SQLAlchemy ORM + Alembic (migrations)
- PostgreSQL
- LangGraph (agent orchestration)
- Groq API — `llama-3.3-70b-versatile`

**Frontend**
- React + Redux Toolkit
- React Router
- Axios
- Google Inter font

---

## Project Structure

```
backend/
├── app/
│   ├── api/v1/          # Route handlers (hcp, interactions, materials, agent)
│   ├── agent/           # LangGraph graph, state, and tools
│   ├── models/          # SQLAlchemy models
│   ├── schemas/         # Pydantic schemas
│   ├── services/        # Business logic layer
│   ├── config.py
│   ├── database.py
│   └── main.py

frontend/
├── src/
│   ├── app/             # Redux store + axios config
│   ├── components/      # ChatPanel, InteractionForm, HCPSearch, Layout
│   ├── features/        # Redux slices (agent, hcp, interactions)
│   └── pages/           # LogInteraction, InteractionHistory, HCPList
```

---

## LangGraph Agent

The agent is the core of the chat interface. When a rep sends a message like _"Met Dr. Mehta today, discussed CardioPlus efficacy, she seemed positive"_, the agent:

1. Calls `search_hcp` to find the doctor by name
2. Calls `log_interaction` with the extracted details
3. Replies with a confirmation including the interaction ID

The agent runs as a stateful graph with a loop between the LLM node and a tool execution node. It only exits the loop when the LLM stops calling tools.

### Tools

| Tool | Purpose |
|---|---|
| `search_hcp` | Searches HCPs by name, specialty, or institution |
| `log_interaction` | Extracts structured data from the rep's message and writes to the database |
| `edit_interaction` | Updates an existing logged interaction by ID |
| `get_interaction_history` | Fetches past interactions for a specific HCP |
| `suggest_followup` | Recommends next steps based on sentiment trends and interaction history |

Each tool is a standalone function created via LangChain's `@tool` decorator and injected with the current database session at request time.

---

## API Endpoints

### HCPs
| Method | Route | Description |
|---|---|---|
| GET | `/api/v1/hcps/` | List all HCPs |
| GET | `/api/v1/hcps/search?q=` | Search HCPs |
| GET | `/api/v1/hcps/{id}` | Get single HCP |
| POST | `/api/v1/hcps/` | Create HCP |
| PATCH | `/api/v1/hcps/{id}` | Update HCP |
| DELETE | `/api/v1/hcps/{id}` | Delete HCP |

### Interactions
| Method | Route | Description |
|---|---|---|
| GET | `/api/v1/interactions/` | List all interactions |
| GET | `/api/v1/interactions/hcp/{hcp_id}` | Get interactions for an HCP |
| GET | `/api/v1/interactions/{id}` | Get single interaction |
| POST | `/api/v1/interactions/` | Create interaction |
| PATCH | `/api/v1/interactions/{id}` | Update interaction |
| DELETE | `/api/v1/interactions/{id}` | Delete interaction |

### Agent
| Method | Route | Description |
|---|---|---|
| POST | `/api/v1/agent/chat` | Send a message to the LangGraph agent |

---

## Key Design Decisions

**Session injection per request** — Each API request builds a fresh LangGraph graph with its own database session. This prevents session bleed between concurrent requests and keeps the agent stateless at the infrastructure level.

**Async-safe agent execution** — The LangGraph graph runs synchronously (Groq + LangChain tools don't support async natively), so it's wrapped in `run_in_executor` inside the FastAPI async handler to avoid blocking the event loop.

**Tool date handling** — The system prompt injects today's real date so the LLM never needs to guess or use a placeholder. The `log_interaction` tool also validates the date defensively and falls back to `datetime.now()` if the LLM passes something invalid.

**Separation of concerns** — Routes handle HTTP, services handle business logic, models define schema. This is the same pattern I follow in production and keeps things easy to extend or debug.

---

## Frontend

Three pages:

- **Log Interaction** — Split view. Left side toggles between the structured form and a chat panel. Right side always shows the chat assistant.
- **Interaction History** — Table of all logged interactions with search, sentiment filter, detail modal, edit, and delete.
- **HCP Directory** — Card grid of all HCPs with a modal for viewing their interaction history. Includes an inline form to add new HCPs.

Redux manages three slices: `agent`, `hcp`, and `interactions`. The chat slice tracks conversation history and passes it back to the backend on each message so the agent has context across turns.

---

## Setup

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Create a `.env` file:

```
DATABASE_URL=postgresql://user:password@localhost:5432/hcp_crm
GROQ_API_KEY=your_groq_api_key
APP_ENV=development
```

Run migrations and start the server:

```bash
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend

```bash
cd frontend
npm install
```

Create a `.env` file:

```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

```bash
npm run dev
```

---

## Health Check

```
GET /health
→ { "status": "ok", "env": "development" }
```

---