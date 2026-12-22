import { Sparkles } from 'lucide-react';

export default function LoadingState({ message = 'Processing your study material...' }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white/80 p-10 text-center shadow-soft dark:border-slate-800 dark:bg-slate-900/80">
      <div className="relative mb-4 flex h-14 w-14 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-indigo-500/25" />
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-glow">
          <Sparkles className="h-6 w-6 animate-pulse" />
        </div>
      </div>
      <p className="text-base font-semibold text-slate-800 dark:text-slate-100">{message}</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Extracting concepts, structure, and exam-ready insights...
      </p>
      <div className="mt-6 w-full max-w-md space-y-2.5">
        <div className="h-2.5 w-3/4 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-2.5 w-full animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
        <div className="h-2.5 w-5/6 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800" />
      </div>
    </div>
  );
}
