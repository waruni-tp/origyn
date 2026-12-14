
import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import SubmitAssignmentPage from "./pages/SubmitAssignmentPage";
import ReportPage from "./pages/ReportPage";
import WritingSamplesPage from "./pages/WritingSamplesPage";
import AssignmentHistoryPage from "./pages/AssignmentHistoryPage";
import { useAuth } from "./context/AuthContext";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F0EDF6] text-slate-600 dark:bg-[#201E2C] dark:text-slate-300">
        Loading Origyn...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <div className="min-h-screen bg-[#F0EDF6] transition-colors duration-300 dark:bg-[#201E2C]">
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected dashboard layout */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<Navigate to="/dashboard/submit" replace />} />
          <Route path="/dashboard/submit" element={<SubmitAssignmentPage />} />
          <Route path="/dashboard/history" element={<AssignmentHistoryPage />} />
          <Route path="/dashboard/writing-samples" element={<WritingSamplesPage />} />

          {/* Integrity report uses the shared dashboard layout */}
          <Route path="/report/:id" element={<ReportPage />} />
        </Route>

        {/* Redirect previous dashboard URLs */}
        <Route
          path="/submit"
          element={<Navigate to="/dashboard/submit" replace />}
        />

        <Route
          path="/history"
          element={<Navigate to="/dashboard/history" replace />}
        />

        <Route
          path="/writing-samples"
          element={<Navigate to="/dashboard/writing-samples" replace />}
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default App;
