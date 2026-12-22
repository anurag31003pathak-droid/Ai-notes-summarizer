import { Sparkles, Database } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DemoBanner({ compact = false }) {
  const { systemStatus } = useAuth();

  if (!systemStatus.checked || !systemStatus.isDemoMode) return null;

  return (
    <div
      className={`no-print border-b border-amber-200/80 bg-amber-50/90 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200 ${
        compact ? 'px-4 py-1.5 text-xs' : 'px-4 py-2 text-xs sm:text-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
          Demo Mode Active
        </span>
        <span className="inline-flex items-center gap-1.5 opacity-90">
          <Database className="h-3.5 w-3.5" />
          Storage: {systemStatus.dbMode === 'mongodb' ? 'MongoDB' : 'Local Demo Store'} • AI Engine:{' '}
          {systemStatus.aiMode === 'gemini'
            ? 'Google Gemini API'
            : 'Local Extractive Demo Engine (Set GEMINI_API_KEY for live Gemini AI)'}
        </span>
      </div>
    </div>
  );
}
