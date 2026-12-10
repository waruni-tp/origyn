import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  getAssignment,
  type AssignmentResponse,
} from "../api/assignments";

export default function ReportPage() {
  const { id } = useParams();

  const [assignment, setAssignment] =
    useState<AssignmentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAssignment = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setError("Invalid assignment ID.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        const result = await getAssignment(Number(id));
        setAssignment(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load assignment."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAssignment();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen p-8 text-white">
        <p className="text-slate-400">Loading assignment...</p>
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="min-h-screen p-8 text-white">
        <h1 className="text-2xl font-bold mb-4">
          Unable to Load Assignment
        </h1>

        <p className="text-red-400 mb-6">
          {error || "Assignment not found."}
        </p>

        <Link
          to="/dashboard"
          className="text-blue-400 hover:text-blue-300"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const collaborators = assignment.collaborators ?? [];

  return (
    <div className="min-h-screen p-8 text-white">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <p className="text-sm text-slate-400 mb-2">
            ASSIGNMENT REPORT
          </p>

          <h1 className="text-3xl font-bold mb-3">
            {assignment.title || "Untitled Assignment"}
          </h1>

          <p className="text-slate-400">
            Assignment #{assignment.id}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 mb-8">
          <div className="bg-slate-800 rounded-lg p-5">
            <p className="text-sm text-slate-400 mb-2">
              Assignment Type
            </p>

            <p className="text-lg font-semibold capitalize">
              {assignment.assignment_type}
            </p>
          </div>

          <div className="bg-slate-800 rounded-lg p-5">
            <p className="text-sm text-slate-400 mb-2">
              Submitted On
            </p>

            <p className="text-lg font-semibold">
              {new Date(assignment.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        {assignment.assignment_type === "group" && (
          <div className="bg-slate-800 rounded-lg p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">
              Group Members
            </h2>

            {collaborators.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {collaborators.map((name, index) => (
                  <span
                    key={`${name}-${index}`}
                    className="px-3 py-2 rounded-full bg-slate-700 text-slate-200 text-sm"
                  >
                    {name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm">
                No group member names were added.
              </p>
            )}

            <p className="text-xs text-slate-500 mt-4">
              Group member names are informational only. They do not
              have access to this report.
            </p>
          </div>
        )}

        <div className="bg-slate-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-3">
            Integrity Analysis
          </h2>

          <p className="text-slate-400">
            Detailed integrity report and analysis will be available
            in a later phase.
          </p>
        </div>
      </div>
    </div>
  );
}
