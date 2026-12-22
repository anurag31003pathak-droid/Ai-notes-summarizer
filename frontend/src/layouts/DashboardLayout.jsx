import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu, BrainCircuit } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import DemoBanner from '../components/DemoBanner';

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <DemoBanner compact />

        {/* Mobile Top Bar */}
        <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 dark:border-slate-700 dark:text-slate-200"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900 dark:text-white">
            <BrainCircuit className="h-5 w-5 text-indigo-600" />
            <span>AI Notes Summarizer</span>
          </div>
          <div className="w-9" />
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
