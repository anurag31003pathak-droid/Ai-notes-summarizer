import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Upload,
  FileText,
  Layers,
  CheckSquare,
  MessageSquareText,
  BookOpen,
  Zap,
  ShieldCheck,
  Clock,
  ChevronDown,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

const features = [
  {
    icon: FileText,
    title: 'PDF, DOCX & TXT Extraction',
    desc: 'Upload lecture handouts, textbook chapters, or raw notes and extract clean, structured text automatically.',
  },
  {
    icon: Sparkles,
    title: 'Multi-Length Smart Summaries',
    desc: 'Generate Short, Medium, or Detailed summaries complete with definitions, key concepts, and simple explanations.',
  },
  {
    icon: Layers,
    title: 'Interactive Flashcards',
    desc: 'Turn dense study material into flip-ready Q&A revision cards and track which concepts you have mastered.',
  },
  {
    icon: CheckSquare,
    title: 'Practice Quiz Generator',
    desc: 'Test your exam readiness with auto-generated multiple-choice and short-answer questions with explanations.',
  },
  {
    icon: MessageSquareText,
    title: 'AI Study Assistant',
    desc: 'Ask follow-up questions directly about any uploaded note and get clear, context-grounded answers.',
  },
  {
    icon: BookOpen,
    title: 'Chapter-wise Breakdown',
    desc: 'Automatically organize long documents into section and chapter summaries for effortless last-minute revision.',
  },
];

const steps = [
  {
    num: '01',
    title: 'Upload or Paste Notes',
    desc: 'Drop a PDF, DOCX, TXT file, or paste your lecture text directly into the workspace.',
  },
  {
    num: '02',
    title: 'Choose Study Format',
    desc: 'Pick Short, Medium, or Detailed summary length, or generate flashcards, keywords, and quizzes.',
  },
  {
    num: '03',
    title: 'Revise & Export',
    desc: 'Study interactively, chat with the assistant, or export clean PDF/TXT notes and share links.',
  },
];

const faqs = [
  {
    q: 'What file formats are supported for upload?',
    a: 'You can upload PDF (.pdf), Microsoft Word (.docx), and plain text (.txt) files up to 10 MB, or paste notes directly.',
  },
  {
    q: 'Do I need a paid Gemini API key to test this project?',
    a: 'No! If no Gemini API key is configured, the app automatically runs in Demo Mode using a built-in local extractive NLP engine and pre-loaded sample academic notes.',
  },
  {
    q: 'Can I save, rename, and export my summaries?',
    a: 'Yes. Every generated summary is saved to your library where you can rename it, copy it, print it, download it as PDF or TXT, or create a shareable link.',
  },
  {
    q: 'How does the Study Assistant answer my questions?',
    a: 'You select one of your uploaded notes and ask a question. The assistant grounds its response in that document using Google Gemini AI (or keyword retrieval in Demo Mode).',
  },
];

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [demoLoading, setDemoLoading] = useState(false);
  const { isAuthenticated, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleTryDemo = async () => {
    try {
      setDemoLoading(true);
      await demoLogin();
      showToast('Signed in to Demo Account!', 'success');
      navigate('/summarizer');
    } catch (error) {
      showToast(error.message || 'Could not start demo.', 'error');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 px-4 pb-20 pt-16 dark:from-indigo-950/30 dark:via-slate-950 dark:to-slate-950 sm:px-6 lg:px-8 lg:pt-24">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300">
            <GraduationCap className="h-4 w-4" />
            <span>Turn Long Notes Into Smart Summaries</span>
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Study Smarter, <span className="gradient-text">Not Harder.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
            Transform lengthy study notes into clear summaries, important points, flashcards, and
            practice questions with AI.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="gradient-btn inline-flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-semibold sm:text-base"
            >
              <span>Get Started</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {isAuthenticated ? (
              <Link
                to="/summarizer"
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:text-base"
              >
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>Upload Notes</span>
              </Link>
            ) : (
              <button
                onClick={handleTryDemo}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:text-base"
              >
                <Upload className="h-4 w-4 text-indigo-600" />
                <span>{demoLoading ? 'Opening Demo...' : 'Upload Notes (Try Demo)'}</span>
              </button>
            )}
          </div>

          {/* Preview Card */}
          <div className="mx-auto mt-14 max-w-4xl rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-rose-400" />
                <span className="h-3 w-3 rounded-full bg-amber-400" />
                <span className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs font-medium text-slate-500">
                  OS_Unit2_Scheduling_Deadlocks.pdf → Smart Summary
                </span>
              </div>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                Medium • 6 Key Points • 4 Flashcards
              </span>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/60 md:col-span-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Structured Exam Summary
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li>• FCFS executes in arrival order but risks the convoy effect.</li>
                  <li>• SJF minimizes average waiting time across ready processes.</li>
                  <li>• Deadlock requires Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.</li>
                </ul>
              </div>
              <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 p-4 text-white">
                <p className="text-xs font-semibold uppercase opacity-80">Instant Quiz Check</p>
                <p className="mt-2 text-sm font-semibold">
                  Which algorithm uses a fixed time quantum?
                </p>
                <div className="mt-3 inline-block rounded-lg bg-white/20 px-3 py-1 text-xs font-medium">
                  Answer: Round Robin (RR)
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              Everything Students Need to Revise Faster
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              One intelligent workspace for notes extraction, summarization, flashcards, quizzes, and Q&A.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all hover:-translate-y-1 hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-700"
                >
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600/10 to-blue-600/10 text-indigo-600 dark:from-indigo-500/20 dark:to-blue-500/20 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-slate-200/80 bg-white px-4 py-20 dark:border-slate-800 dark:bg-slate-900/50 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
              How It Works
            </h2>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Three quick steps from raw lecture notes to exam confidence.
            </p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.num}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="font-display text-3xl font-extrabold gradient-text">{s.num}</span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Clock className="mt-1 h-6 w-6 shrink-0 text-indigo-600" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Save Hours Before Exams</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Condense 20-page PDF handouts into crisp bullet points and definitions in seconds.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <Zap className="mt-1 h-6 w-6 shrink-0 text-violet-600" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Active Recall Built-In</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Reinforce memory immediately using generated flashcards and self-graded MCQs.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-blue-600" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Works Offline-Ready in Demo</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Includes full local Demo Mode fallback so academic evaluations run smoothly anywhere.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="border-t border-slate-200/80 bg-white px-4 py-20 dark:border-slate-800 dark:bg-slate-900/40 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-display text-3xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-10 space-y-3">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white sm:text-base"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-5 py-4 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
