
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAssignments,
  type AssignmentSummary,
  type AssignmentType,
} from "../api/assignments";

type HistoryFilter = "all" | AssignmentType;

export default function AssignmentHistoryPage() {
  const [assignments, setAssignments] = useState<AssignmentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");

  const loadAssignments = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const data = await getAssignments();
      setAssignments(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load assignment history."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const sortedAssignments = useMemo(() => {
    return [...assignments].sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sortedAssignments.filter((assignment) => {
      const matchesSearch =
        !query ||
        (assignment.title ?? "").toLowerCase().includes(query) ||
        String(assignment.id).includes(query);

      const matchesFilter =
        filter === "all" || assignment.assignment_type === filter;

      return matchesSearch && matchesFilter;
    });
  }, [sortedAssignments, search, filter]);

  const individualCount = assignments.filter(
    (item) => item.assignment_type === "individual"
  ).length;

  const groupCount = assignments.filter(
    (item) => item.assignment_type === "group"
  ).length;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <Link
            to="/dashboard"
            className="text-sm text-slate-400 transition hover:text-white"
          >
            &larr; Back to Dashboard
          </Link>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold">
                Assignment History
              </h1>
              <p className="mt-2 text-slate-400">
                View and revisit all your previous submissions.
              </p>
            </div>

            <button
              onClick={loadAssignments}
              disabled={isLoading}
              className="rounded-lg border border-slate-600 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isLoading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">
              Total submissions
            </p>
            <p className="mt-2 text-3xl font-bold text-white">
              {assignments.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">
              Individual assignments
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-400">
              {individualCount}
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <p className="text-sm text-slate-400">
              Group assignments
            </p>
            <p className="mt-2 text-3xl font-bold text-purple-400">
              {groupCount}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by assignment title or ID..."
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500"
          />

          <select
            value={filter}
            onChange={(event) =>
              setFilter(event.target.value as HistoryFilter)
            }
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
          >
            <option value="all">All assignments</option>
            <option value="individual">Individual</option>
            <option value="group">Group</option>
          </select>
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-800 bg-red-950/40 p-4 text-sm text-red-300">
            <p>{error}</p>
            <button
              onClick={loadAssignments}
              className="mt-2 font-medium text-red-200 underline hover:text-white"
            >
              Try again
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center text-slate-400">
            Loading your assignment history...
          </div>
        ) : !error && assignments.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
            <div className="mb-4 text-4xl">📚</div>
            <h2 className="text-lg font-semibold">
              No assignments yet
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Your submitted assignments will appear here.
            </p>
            <Link
              to="/submit"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Submit your first assignment
            </Link>
          </div>
        ) : !error && filteredAssignments.length === 0 ? (
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-10 text-center">
            <h2 className="font-semibold text-white">
              No matching assignments
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Try changing your search or assignment filter.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setFilter("all");
              }}
              className="mt-4 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Clear filters
            </button>
          </div>
        ) : !error ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                Your submissions
              </h2>
              <span className="text-xs text-slate-500">
                {filteredAssignments.length} result(s)
              </span>
            </div>

            {filteredAssignments.map((assignment) => (
              <div
                key={assignment.id}
                className="rounded-xl border border-slate-700 bg-slate-800 p-5 transition hover:border-slate-600"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words font-semibold text-white">
                        {assignment.title ||
                          `Assignment #${assignment.id}`}
                      </h3>

                      <span className="rounded-full bg-slate-700 px-2.5 py-1 text-xs text-slate-300">
                        #{assignment.id}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          assignment.assignment_type === "group"
                            ? "bg-purple-950/60 text-purple-300"
                            : "bg-blue-950/60 text-blue-300"
                        }`}
                      >
                        {assignment.assignment_type === "group"
                          ? "Group"
                          : "Individual"}
                      </span>

                      <span className="rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-300">
                        {assignment.word_count} words
                      </span>

                      {assignment.is_writing_sample && (
                        <span className="rounded-full bg-green-950/50 px-3 py-1 text-xs text-green-300">
                          Writing sample
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-xs text-slate-400">
                      Submitted: {formatDate(assignment.created_at)}
                    </p>
                  </div>

                  <div className="shrink-0">
                    <Link
                      to={`/report/${assignment.id}`}
                      className="inline-block w-full rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-medium text-white transition hover:bg-blue-700 sm:w-auto"
                    >
                      View Report
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-8 border-t border-slate-800 pt-5 text-center">
          <Link
            to="/submit"
            className="text-sm font-medium text-blue-400 transition hover:text-blue-300"
          >
            + Submit a new assignment
          </Link>
        </div>
      </div>
    </div>
  );
}
