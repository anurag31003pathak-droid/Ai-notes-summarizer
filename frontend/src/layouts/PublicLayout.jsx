import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import DemoBanner from '../components/DemoBanner';
import { BrainCircuit } from 'lucide-react';

export default function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 dark:bg-slate-950">
      <DemoBanner compact />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
            <BrainCircuit className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <span>AI Notes Summarizer</span>
            <span className="font-normal text-slate-400">• Turn Long Notes Into Smart Summaries</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/about" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              About Project
            </Link>
            <Link to="/login" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Login
            </Link>
            <Link to="/register" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
