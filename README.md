# CareerPulse AI

An AI-powered career assistant built with React 19, TypeScript, Tailwind CSS, FastAPI, and SQLAlchemy. CareerPulse AI analyzes resumes, computes ATS keyword matches, simulates interactive mock interviews with real-time feedback, drafts cover letters and emails, and generates career roadmaps.

It demonstrates clean architecture, JWT authentication, file parsing, and structured Google Gemini API integrations with automated mock fallback handlers for local verification.

---

## Folder Structure

```text
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   │   ├── career.py          # Career insights & roadmap recommends
│   │   │   ├── generators.py      # Cover letters & emails writer
│   │   │   ├── history.py         # Searchable feed queries & deletion logs
│   │   │   ├── interviews.py      # Mock session controllers
│   │   │   └── resumes.py         # File uploads, analyzer & ATS matcher
│   │   ├── auth.py                # JWT auth guards, password hashing, registration
│   │   ├── config.py              # Environment variables parser
│   │   ├── database.py            # SQLAlchemy connection configurations
│   │   ├── gemini_service.py      # Gemini API integrations & Mock fallbacks
│   │   ├── main.py                # FastAPI app initialization & dashboard aggregates
│   │   ├── models.py              # DB schema relationships definition
│   │   ├── parsers.py             # PDF (PyMuPDF) and DOCX (python-docx) parsing
│   │   └── schemas.py             # Pydantic request/response validations
│   ├── requirements.txt           # Python backend packages listing
│   └── .env                       # Environment configs (API Keys, DB URL)
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Sidebar.tsx        # Responsive left drawer navigation
    │   │   ├── Skeleton.tsx       # Apple-style animated layouts
    │   │   └── Toast.tsx          # Dynamic notification context provider
    │   ├── context/
    │   │   └── AuthContext.tsx    # Session sync, profile updates, localStorage token binding
    │   ├── pages/
    │   │   ├── CareerInsights.tsx # Skill gap analyzes & timeline roadmaps
    │   │   ├── Dashboard.tsx      # Recharts overview metrics panels
    │   │   ├── Generators.tsx     # Letter & Email writer selectors
    │   │   ├── History.tsx        # Unified table search, view modal, and file export
    │   │   ├── JobDescriptionMatch.tsx # ATS comparison parameters
    │   │   ├── Login.tsx          # Glassmorphic sign-in card
    │   │   ├── MockInterviewSession.tsx # Interactive live chat terminal & evaluation
    │   │   ├── InterviewPrep.tsx  # Interview launcher home
    │   │   ├── Profile.tsx        # Preference bindings & portfolio links
    │   │   └── Register.tsx       # Signup handler
    │   ├── utils/
    │   │   └── api.ts             # Fetch HTTP API client wrapper
    │   ├── App.tsx                # React Router & guards configs
    │   ├── index.css              # Dark/light theme design variables
    │   └── main.tsx               # App mounting script
    ├── tailwind.config.js         # Custom colors configuration
    └── postcss.config.js          # Tailwind compile runner configurations
```

---

## Installation & Setup

### 1. Prerequisites
- **Node.js**: v20+
- **Python**: v3.10+

### 2. Backend Setup
1. Open terminal in `backend/` folder:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (Command Prompt)
   .\venv\Scripts\activate
   # On macOS/Linux
   source venv/bin/activate
   ```
3. Install backend dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Setup environment file:
   - Create a `.env` file (copied from `.env.example` or edited manually):
     ```ini
     DATABASE_URL=sqlite:///./resume_copilot.db
     JWT_SECRET=supersecrettokenkeyforlocaltestingchangeinproduction!
     GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
     ```
5. Run the FastAPI development server:
   ```bash
   python -m uvicorn app.main:app --port 8002 --reload
   ```
   The backend API documentations will be available at `http://127.0.0.1:8002/docs`.

### 3. Frontend Setup
1. Open a new terminal in `frontend/` folder:
   ```bash
   cd frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Boot up the Vite dev web server:
   ```bash
   npm run dev
   ```
   The client application will open at `http://localhost:5173`.

---

## Configuration & Environment Variables

| Variable | Description | Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLAlchemy database link. Swaps to Postgres in production. | `sqlite:///./resume_copilot.db` |
| `JWT_SECRET` | Secret key used to sign JWT tokens. | `supersecretkeychangeinproduction12345!` |
| `GEMINI_API_KEY` | Google Gemini API credentials. Falls to mock mode if empty. | `""` |

---

## Deployment Guide

### Database (Supabase)
1. Initialize a new PostgreSQL database on Supabase.
2. Extract the connection URI (e.g. `postgresql://postgres:password@db.supabase.com:5432/postgres`).
3. Set this URI as the `DATABASE_URL` environment variable on your backend deployment.

### Backend (Render)
1. Create a new **Web Service** on Render.
2. Select your repository folder `backend/`.
3. Set environment parameters:
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.5 --port $PORT`
4. Define Env Variables: `DATABASE_URL`, `JWT_SECRET`, `GEMINI_API_KEY`.

### Frontend (Vercel)
1. Initialize a new project on Vercel importing the `frontend/` folder.
2. Configure framework presets to **Vite**.
3. Set the `Output Directory` configuration to `dist`.
4. Trigger deploy.

---

## Features Showcase

* **Drag-and-Drop Parser:** Extracts text streams from PDF and DOCX files without temporary storage.
* **Ternary ATS Comparison:** Evaluates overall match percentage, keyword frequency, readabilities, formatting styles, and provides inline improvements.
* **Mock Chat Simulator:** An interactive console interface prompting questions one-by-one and returning communication, technical, and grammar corrections.
* **Unified History logs:** Filters past drafts by type, exports files directly as TXT, and deletes entries.
