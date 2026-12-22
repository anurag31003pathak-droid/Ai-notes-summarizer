import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrainCircuit, Menu, Moon, Sun, X, Sparkles } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/useToast';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, demoLogin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleDemo = async () => {
    try {
      setDemoLoading(true);
      await demoLogin();
      showToast('Signed in to Demo Student Account!', 'success');
      navigate('/dashboard');
    } catch (error) {
      showToast(error.message || 'Demo login failed', 'error');
    } finally {
      setDemoLoading(false);
    }
  };

  const scrollToSection = (sectionId) => {
    setOpen(false);
    navigate('/');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 text-white shadow-glow">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
              AI Notes Summarizer
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
          <button
            type="button"
            onClick={() => scrollToSection('features')}
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            Features
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('how-it-works')}
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('faq')}
            className="hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            FAQ
          </button>
          <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            About Project
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <Link to="/dashboard" className="gradient-btn rounded-xl px-4 py-2 text-sm font-semibold">
              Open Dashboard
            </Link>
          ) : (
            <>
              <button
                onClick={handleDemo}
                disabled={demoLoading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
              >
                <Sparkles className="h-4 w-4" />
                {demoLoading ? 'Starting...' : 'Try Demo'}
              </button>
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log in
              </Link>
              <Link to="/register" className="gradient-btn rounded-xl px-4 py-2 text-sm font-semibold">
                Get Started
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={toggleTheme}
            className="rounded-xl border border-slate-200 p-2 text-slate-600 dark:border-slate-800 dark:text-slate-300"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 dark:border-slate-800 dark:text-slate-200"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium">
            <button type="button" onClick={() => scrollToSection('features')} className="py-1.5 text-left">
              Features
            </button>
            <button type="button" onClick={() => scrollToSection('how-it-works')} className="py-1.5 text-left">
              How It Works
            </button>
            <button type="button" onClick={() => scrollToSection('faq')} className="py-1.5 text-left">
              FAQ
            </button>
            <Link to="/about" onClick={() => setOpen(false)} className="py-1.5">
              About Project
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="gradient-btn rounded-xl px-4 py-2.5 text-center font-semibold"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <button
                    onClick={() => {
                      setOpen(false);
                      handleDemo();
                    }}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                  >
                    Try Demo Account
                  </button>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-slate-200 px-4 py-2.5 text-center font-semibold dark:border-slate-700"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="gradient-btn rounded-xl px-4 py-2.5 text-center font-semibold"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
