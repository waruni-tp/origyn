import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DashboardPage() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <button
            onClick={logout}
            className="px-4 py-2 rounded bg-slate-700 text-white text-sm hover:bg-slate-600"
          >
            Log out
          </button>
        </div>
        <div className="bg-slate-800 rounded-lg p-6">
          <p className="text-slate-300">Welcome, {user?.full_name || user?.email}!</p>
          <p className="text-slate-500 text-sm mt-2">Assignment submission coming in Phase 5.</p>
          <Link
  to="/submit"
  className="inline-block mt-4 px-4 py-2 rounded bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
>
  Submit an Assignment
</Link>
<Link
  to="/writing-samples"
  className="inline-block mt-4 ml-3 px-4 py-2 rounded bg-slate-700 text-white text-sm font-medium hover:bg-slate-600"
>
  Manage Writing Samples
</Link>
        </div>
      </div>
    </div>
  );
}