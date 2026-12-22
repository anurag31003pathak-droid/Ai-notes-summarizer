import { useEffect, useState } from 'react';
import { User, Mail, GraduationCap, FileText, Sparkles, Sun, Moon, Save } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../hooks/useToast';
import LoadingState from '../components/LoadingState';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [course, setCourse] = useState(user?.course || '');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getProfile();
        setStats(data.stats);
        setName(data.user?.name || '');
        setCourse(data.user?.course || '');
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      return showToast('Name must be at least 2 characters.', 'error');
    }
    try {
      setSaving(true);
      await updateUserProfile({
        name: name.trim(),
        course: course.trim(),
        themePreference: theme,
      });
      showToast('Profile settings saved!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState message="Loading profile..." />;

  const initials = (name || user?.name || 'ST')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          User Profile &amp; Preferences
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your student profile, account details, and appearance preferences.
        </p>
      </div>

      {/* Overview Card */}
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-600 font-display text-xl font-bold text-white shadow-glow">
            {initials}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              {user?.name}
            </h2>
            <p className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5" /> {user?.email}
            </p>
            <p className="mt-0.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              {course || 'Student'}
            </p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-center dark:bg-slate-800/70">
            <p className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <FileText className="h-3.5 w-3.5 text-indigo-500" /> Documents
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalNotes ?? 0}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 px-4 py-3 text-center dark:bg-slate-800/70">
            <p className="flex items-center justify-center gap-1 text-xs text-slate-500">
              <Sparkles className="h-3.5 w-3.5 text-violet-500" /> Summaries
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
              {stats?.totalSummaries ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Settings Form */}
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
      >
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Account Settings
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Course / Department
            </label>
            <div className="relative">
              <GraduationCap className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Theme Preferences */}
        <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
          <h4 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
            Theme Preferences
          </h4>
          <div className="grid max-w-md grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                theme === 'light'
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="h-4 w-4" /> Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                theme === 'dark'
                  ? 'border-indigo-500 bg-indigo-950/60 text-indigo-300'
                  : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="h-4 w-4" /> Dark Mode
            </button>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="gradient-btn inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
