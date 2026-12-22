import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Cpu,
  Database,
  Layers,
  Workflow,
  CheckCircle2,
  FileText,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AboutProjectPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 p-8 text-white shadow-glow">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
          <GraduationCap className="h-4 w-4" />
          Academic Minor Project Documentation
        </div>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
          AI Notes Summarizer
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-indigo-100 sm:text-base">
          “Turn Long Notes Into Smart Summaries.” — An intelligent full-stack MERN + Google Gemini
          web application designed to help college students convert lengthy study materials into
          structured summaries, flashcards, practice quizzes, and interactive Q&A.
        </p>
      </div>

      {/* Project Objective */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          <BookOpen className="h-5 w-5 text-indigo-600" />
          1. Project Objective
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Students regularly deal with extensive PDF handouts, Word lecture notes, and dense
          textbook chapters. Manually condensing this material before examinations is time-consuming.
          AI Notes Summarizer automates document ingestion, identifies high-yield concepts and
          definitions, simplifies academic jargon, and generates active-recall study tools
          (flashcards and quizzes) inside a clean SaaS dashboard.
        </p>
      </section>

      {/* Technology Stack */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          <Cpu className="h-5 w-5 text-violet-600" />
          2. Technology Stack
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              title: 'Frontend',
              items: ['React.js (Vite)', 'Tailwind CSS', 'React Router', 'Lucide Icons & jsPDF'],
            },
            {
              title: 'Backend',
              items: ['Node.js & Express.js', 'RESTful API Architecture', 'JWT & bcryptjs Auth', 'Multer File Upload'],
            },
            {
              title: 'Database & Storage',
              items: ['MongoDB & Mongoose', 'Structured Schemas', 'Local JSON Demo Fallback', 'Zero-Crash Boot'],
            },
            {
              title: 'AI & Parsing',
              items: ['Google Gemini API', 'Local Extractive NLP Fallback', 'pdf-parse (PDF)', 'mammoth (DOCX)'],
            },
          ].map((col) => (
            <div
              key={col.title}
              className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50"
            >
              <h3 className="text-sm font-bold text-indigo-600 dark:text-indigo-400">{col.title}</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                {col.items.map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Methodology */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-slate-900 dark:text-white">
          <Workflow className="h-5 w-5 text-blue-600" />
          3. System Architecture &amp; Methodology
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          {[
            {
              step: 'Step 1: Ingestion',
              desc: 'Multer receives PDF, DOCX, or TXT files in memory, validates MIME/size, and extracts clean text via pdf-parse or mammoth.',
            },
            {
              step: 'Step 2: Preprocessing',
              desc: 'Whitespace normalization, word counting, and regex-based chapter/section heading detection prepare structured context.',
            },
            {
              step: 'Step 3: AI Processing',
              desc: 'Google Gemini generates JSON-structured summaries, flashcards, and quizzes; if offline/unconfigured, the local TF-scoring engine runs Demo Mode.',
            },
            {
              step: 'Step 4: Persistence & Export',
              desc: 'Results are stored in MongoDB (or local Demo Store) and rendered for PDF/TXT export, printing, sharing, and interactive revision.',
            },
          ].map((m) => (
            <div
              key={m.step}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-indigo-600 dark:text-indigo-400">
                {m.step}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {m.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Implemented Features & Applications */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            4. Core Implemented Modules
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>• JWT Authentication + 1-Click Demo Student Account</li>
            <li>• Multi-format Document Upload (PDF, DOCX, TXT) &amp; Text Paste</li>
            <li>• Short, Medium &amp; Detailed Structured Summaries</li>
            <li>• Key Points, Keywords, Simplify Notes &amp; Chapter-wise Summaries</li>
            <li>• Interactive 3D Flashcards &amp; MCQ + Short-Answer Quiz Generator</li>
            <li>• Grounded AI Study Assistant Chat &amp; PDF/TXT Export + Share Links</li>
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
            <Layers className="h-5 w-5 text-violet-600" />
            5. Academic &amp; Real-World Applications
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <li>• Rapid last-minute exam preparation from bulky university PDFs</li>
            <li>• Self-assessment through automated MCQs and active-recall flashcards</li>
            <li>• Simplifying complex research papers for undergraduate learners</li>
            <li>• Collaborative peer revision using shareable summary links</li>
            <li>• Organized digital note repository searchable by topic and file type</li>
          </ul>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
        <Link
          to={isAuthenticated ? '/summarizer' : '/register'}
          className="gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold"
        >
          <FileText className="h-4 w-4" />
          <span>{isAuthenticated ? 'Go to AI Summarizer' : 'Try the Application'}</span>
        </Link>
        {!isAuthenticated && (
          <Link
            to="/login"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            Login / Demo Account
          </Link>
        )}
      </div>
    </div>
  );
}
