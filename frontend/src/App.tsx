import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { Sidebar } from "./components/Sidebar";

// Pages (to be written next)
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Dashboard } from "./pages/Dashboard";
import { ResumeAnalyzer } from "./pages/ResumeAnalyzer";
import { JobDescriptionMatch } from "./pages/JobDescriptionMatch";
import { InterviewPrep } from "./pages/InterviewPrep";
import { MockInterviewSession } from "./pages/MockInterviewSession";
import { Generators } from "./pages/Generators";
import { CareerInsights } from "./pages/CareerInsights";
import { History } from "./pages/History";
import { Profile } from "./pages/Profile";
import { AIResumeBuilder } from "./pages/AIResumeBuilder";
import { VideoMockInterview } from "./pages/VideoMockInterview";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Guard component for protected pages
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-4 border-muted border-t-primary animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

// Layout component wrapping private pages
const PrivateLayout: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-background">
      <Sidebar />
      <main className="flex-1 px-4 py-6 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/resumes" element={<ResumeAnalyzer />} />
          <Route path="/builder" element={<AIResumeBuilder />} />
          <Route path="/job-match" element={<JobDescriptionMatch />} />
          <Route path="/mock-interview" element={<InterviewPrep />} />
          <Route path="/mock-interview/session/:id" element={<MockInterviewSession />} />
          <Route path="/video-interview" element={<VideoMockInterview />} />
          <Route path="/generators" element={<Generators />} />
          <Route path="/career-insights" element={<CareerInsights />} />
          <Route path="/history" element={<History />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Workspace Layout */}
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <PrivateLayout />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </Router>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
