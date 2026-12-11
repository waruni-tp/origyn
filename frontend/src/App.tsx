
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
      <div className="flex min-h-screen items-center justify-center bg-[#F6F4FA] text-slate-600 dark:bg-[#201E2C] dark:text-slate-300">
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
    <div className="min-h-screen bg-[#F6F4FA] dark:bg-[#201E2C]">
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="submit" replace />} />
          <Route path="submit" element={<SubmitAssignmentPage />} />
          <Route path="history" element={<AssignmentHistoryPage />} />
          <Route path="writing-samples" element={<WritingSamplesPage />} />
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

        <Route
          path="/report/:id"
          element={
            <ProtectedRoute>
              <ReportPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default App;
