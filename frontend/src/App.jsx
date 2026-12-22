import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './hooks/useToast';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SummarizerPage from './pages/SummarizerPage';
import MyNotesPage from './pages/MyNotesPage';
import SummaryDetailsPage from './pages/SummaryDetailsPage';
import StudyAssistantPage from './pages/StudyAssistantPage';
import FlashcardsPage from './pages/FlashcardsPage';
import QuizGeneratorPage from './pages/QuizGeneratorPage';
import ProfilePage from './pages/ProfilePage';
import AboutProjectPage from './pages/AboutProjectPage';
import SharedSummaryPage from './pages/SharedSummaryPage';

const Router = import.meta.env.VITE_GITHUB_PAGES === 'true' ? HashRouter : BrowserRouter;

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/about" element={<AboutProjectPage />} />
                <Route path="/share/:shareToken" element={<SharedSummaryPage />} />
              </Route>

              {/* Protected Workspace Routes */}
              <Route
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/summarizer" element={<SummarizerPage />} />
                <Route path="/notes" element={<MyNotesPage />} />
                <Route path="/summaries/:id" element={<SummaryDetailsPage />} />
                <Route path="/assistant" element={<StudyAssistantPage />} />
                <Route path="/flashcards" element={<FlashcardsPage />} />
                <Route path="/quiz" element={<QuizGeneratorPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
