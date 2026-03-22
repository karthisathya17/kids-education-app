import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ChildSetup from "./pages/ChildSetup";
import Dashboard from "./pages/Dashboard";
import SubjectLessons from "./pages/SubjectLessons";
import LessonView from "./pages/LessonView";
import Achievements from "./pages/Achievements";
import ParentDashboard from "./pages/ParentDashboard";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-bounce text-5xl">🌟</div>
      </div>
    );
  }
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-bounce text-5xl">🌟</div>
      </div>
    );
  }
  if (user) return <Navigate to="/dashboard" />;
  return <>{children}</>;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/" element={
          <PublicRoute>
            <>
              <Navbar />
              <Landing />
            </>
          </PublicRoute>
        } />
        <Route path="/login" element={
          <PublicRoute><Login /></PublicRoute>
        } />
        <Route path="/register" element={
          <PublicRoute><Register /></PublicRoute>
        } />
        <Route path="/setup" element={
          <ProtectedRoute><ChildSetup /></ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard /></ProtectedRoute>
        } />
        <Route path="/subjects/:subjectId" element={
          <ProtectedRoute><SubjectLessons /></ProtectedRoute>
        } />
        <Route path="/lesson/:lessonId" element={
          <ProtectedRoute><LessonView /></ProtectedRoute>
        } />
        <Route path="/achievements" element={
          <ProtectedRoute><Achievements /></ProtectedRoute>
        } />
        <Route path="/parent" element={
          <ProtectedRoute><ParentDashboard /></ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App
