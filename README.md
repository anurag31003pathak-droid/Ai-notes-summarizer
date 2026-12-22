# AI Notes Summarizer

**Tagline:** *“Turn Long Notes Into Smart Summaries.”*

A full-stack MERN + Google Gemini AI web application built as an academic minor project. It allows students to upload study notes (`PDF`, `DOCX`, `TXT`) or paste text directly and convert lengthy material into structured summaries, key points, keywords, flashcards, practice quizzes, and an interactive Q&A study assistant.

---

## Key Features

- **Authentication & Demo Mode**
  - JWT + `bcryptjs` authentication (`/register`, `/login`, `/profile`) with password validation.
  - One-click **Demo Student Account** (`demo@ainotes.edu` / `Demo@1234`) with pre-seeded sample notes, summaries, flashcards, and quizzes.
  - Graceful **Demo Mode** when `MONGODB_URI` or `GEMINI_API_KEY` is not set—never crashes, and clearly labels Demo Mode vs Google Gemini AI output.
- **Document Processing**
  - Extracts text from `.pdf` (`pdf-parse`), `.docx` (`mammoth`), and `.txt` files (up to 10 MB), plus direct text pasting.
- **AI Notes Summarizer**
  - **Short**, **Medium**, and **Detailed** summary lengths.
  - Structured output: Main Heading, Short Introduction, Important Points, Key Concepts, Important Definitions, Easy-to-Understand Explanation, Chapter-wise Breakdown, Important Keywords, and Conclusion.
- **Additional AI Study Tools**
  - **Key Points Extractor** & **Important Keywords**
  - **Simplify Notes** (beginner-friendly explanations)
  - **Chapter-wise Summary** (auto-detects headings/sections)
  - **Interactive 3D Flashcards** with mastery tracking & shuffle
  - **Practice Quiz Generator** (MCQs with instant grading + short-answer questions)
  - **AI Study Assistant** (chat Q&A grounded in any uploaded note)
- **Notes & Summary Management**
  - Search, filter by file type, sort by date/title, rename notes/summaries, delete, copy, print, download as **PDF** (`jsPDF`) or **TXT**, and toggle **secure shareable links** (`/share/:shareToken`).
- **Modern SaaS UI**
  - Light & Dark mode, responsive sidebar navigation, loading skeletons, and empty states.

---

## Folder Structure

```
ai-notes-summarizer/
├── backend/
│   ├── config/          # MongoDB connection with demo fallback
│   ├── controllers/     # Auth, Notes, AI, and Summary controllers
│   ├── middleware/      # JWT protect, Multer upload, error handler
│   ├── models/          # Mongoose schemas (User, Note, Summary, Flashcard, Quiz)
│   ├── routes/          # Express REST API routes
│   ├── services/        # aiService (Gemini + Demo NLP), documentService, dataService, demoStore
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # Navbar, Sidebar, SummaryCard, DemoBanner, Loading/Empty states
│   │   ├── context/     # AuthContext, ThemeContext
│   │   ├── hooks/       # Toast notifications
│   │   ├── layouts/     # PublicLayout, DashboardLayout
│   │   ├── pages/       # 12+ complete pages (Landing, Dashboard, Summarizer, Notes, etc.)
│   │   ├── services/    # API client
│   │   └── utils/       # PDF/TXT export utilities
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### 1. Prerequisites
- **Node.js** v18+ and **npm**
- *(Optional)* **MongoDB** (local or Atlas URI)
- *(Optional)* **Google Gemini API Key**

> **Note:** Both MongoDB and Gemini API are optional. If omitted, the application runs automatically in **Demo Mode** using local JSON storage (`backend/data/demo-db.json`) and the built-in Local Extractive NLP Engine.

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` into `backend/.env`:

```bash
cp .env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=5001
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/ai-notes-summarizer
JWT_SECRET=your_super_secret_jwt_key
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
```

Leave `MONGODB_URI` or `GEMINI_API_KEY` blank to run in Demo Mode.

### 4. Run Locally

Open two terminals:

**Terminal 1 (Backend API on port 5001):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend Vite Dev Server on port 5173):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## REST API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/demo`, `GET /api/auth/profile`, `PUT /api/auth/profile`
- **Notes:** `POST /api/notes/upload`, `GET /api/notes`, `GET /api/notes/:id`, `PUT /api/notes/:id`, `DELETE /api/notes/:id`
- **AI:** `POST /api/ai/summarize`, `POST /api/ai/keypoints`, `POST /api/ai/keywords`, `POST /api/ai/simplify`, `POST /api/ai/flashcards`, `GET /api/ai/flashcards`, `PATCH /api/ai/flashcards/:id`, `POST /api/ai/quiz`, `GET /api/ai/quizzes`, `POST /api/ai/ask`
- **Summaries:** `GET /api/summaries`, `GET /api/summaries/:id`, `PUT /api/summaries/:id`, `DELETE /api/summaries/:id`, `GET /api/summaries/shared/:shareToken`
- **Health:** `GET /api/health`
