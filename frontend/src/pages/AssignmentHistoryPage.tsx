
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAssignments,
  deleteAssignment,
  type AssignmentSummary,
  type AssignmentType,
} from "../api/assignments";

type HistoryFilter = "all" | AssignmentType;

const PAGE_SIZE = 10;

export default function AssignmentHistoryPage() {
  const [assignments, setAssignments] = useState<AssignmentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState("");

  const selectedAssignment = assignments.find(
    (assignment) => assignment.id === confirmDeleteId
  );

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

  // Reset pagination whenever the search or filter changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [search, filter]);

  // Close the modal using Escape.
  useEffect(() => {
    if (confirmDeleteId === null || deletingId !== null) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setConfirmDeleteId(null);
        setDeleteError("");
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [confirmDeleteId, deletingId]);

  // Sort the complete assignment list.
  const sortedAssignments = useMemo(
    () =>
      [...assignments].sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      ),
    [assignments]
  );

  // Search and filter across ALL assignments.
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

  // Only limit the list AFTER searching and filtering.
  const visibleAssignments = useMemo(
    () => filteredAssignments.slice(0, visibleCount),
    [filteredAssignments, visibleCount]
  );

  const hasMoreAssignments =
    visibleCount < filteredAssignments.length;

  const handleLoadMore = () => {
    setVisibleCount((previous) =>
      Math.min(previous + PAGE_SIZE, filteredAssignments.length)
    );
  };

  const individualCount = assignments.filter(
    (item) => item.assignment_type === "individual"
  ).length;

  const groupCount = assignments.filter(
    (item) => item.assignment_type === "group"
  ).length;

  const handleDelete = async (assignmentId: number) => {
    setDeletingId(assignmentId);
    setDeleteError("");

    try {
      await deleteAssignment(assignmentId);

      setAssignments((previous) =>
        previous.filter((assignment) => assignment.id !== assignmentId)
      );

      setConfirmDeleteId(null);
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : "Unable to delete this assignment. Please try again."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenDeleteConfirmation = (assignmentId: number) => {
    setDeleteError("");
    setConfirmDeleteId(assignmentId);
  };

  const handleCloseDeleteConfirmation = () => {
    if (deletingId !== null) return;

    setConfirmDeleteId(null);
    setDeleteError("");
  };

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

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-[#8271B8] focus:ring-4 focus:ring-[#8271B8]/10 dark:border-slate-700 dark:bg-[#292635] dark:text-slate-100 dark:placeholder:text-slate-500";

  const cardClass =
    "rounded-xl border border-[#DDD5E9] bg-white p-4 shadow-sm transition-colors duration-300 dark:border-slate-700/60 dark:bg-[#292635]";

  return (
    <>
      <div className="mx-auto w-full max-w-4xl min-w-0 transition-colors duration-300">

        {/* Heading */}
        <div className="mb-4">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
            My Assignments
          </h1>

          <p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-slate-400">
            View all your previous submissions.
          </p>
        </div>

        {/* Main content */}
        <div className="space-y-4 rounded-2xl border border-[#DDD5E9] bg-[#F8F6FB] p-4 pb-8 shadow-[0_8px_30px_rgba(35,30,55,0.04)] transition-colors duration-300 sm:p-5 sm:pb-8 dark:border-slate-700/60 dark:bg-[#252331]">

          {/* Statistics */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            {/* Total submissions */}
            <div className={`${cardClass} flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Total submissions
                </p>

                <p className="mt-2 text-2xl font-semibold text-slate-800 dark:text-white">
                  {assignments.length}
                </p>
              </div>

              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EAE5F2] text-[#8271B8] dark:bg-[#393348] dark:text-[#B7A8EB]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8" />
                  <path d="M8 17h8" />
                </svg>
              </span>
            </div>

            {/* Individual assignments */}
            <div className={`${cardClass} flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Individual assignments
                </p>

                <p className="mt-2 text-2xl font-semibold text-[#8271B8] dark:text-[#B7A8EB]">
                  {individualCount}
                </p>
              </div>

              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EAE5F2] text-[#8271B8] dark:bg-[#393348] dark:text-[#B7A8EB]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21a7 7 0 0 1 14 0" />
                </svg>
              </span>
            </div>

            {/* Group assignments */}
            <div className={`${cardClass} flex items-center justify-between gap-3`}>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                  Group assignments
                </p>

                <p className="mt-2 text-2xl font-semibold text-[#8271B8] dark:text-[#B7A8EB]">
                  {groupCount}
                </p>
              </div>

              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EAE5F2] text-[#8271B8] dark:bg-[#393348] dark:text-[#B7A8EB]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
            </div>
          </div>

          {/* Search and filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by assignment title or ID..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value as HistoryFilter)
              }
              className={`${inputClass} sm:w-52`}
            >
              <option value="all">All assignments</option>
              <option value="individual">Individual</option>
              <option value="group">Group</option>
            </select>
          </div>

          {/* Loading */}
          {isLoading ? (
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[#D2C6E2] border-t-[#8271B8] dark:border-slate-700 dark:border-t-[#B7A8EB]" />

              <p className="text-sm text-slate-500 dark:text-slate-400">
                Loading your assignment history...
              </p>
            </div>
          ) : error ? (
            /* Loading error */
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
            >
              <p>{error}</p>

              <button
                type="button"
                onClick={loadAssignments}
                className="mt-2 font-medium underline"
              >
                Try again
              </button>
            </div>
          ) : assignments.length === 0 ? (
            /* Empty history */
            <div className="py-12 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAE5F2] text-[#8271B8] dark:bg-[#393348] dark:text-[#B7A8EB]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8" />
                  <path d="M8 17h5" />
                </svg>
              </div>

              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">
                No assignments yet
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Your submitted assignments will appear here.
              </p>

              <Link
                to="/dashboard/submit"
                className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#8271B8] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#7563AA]"
              >
                Submit your first assignment
              </Link>
            </div>
          ) : filteredAssignments.length === 0 ? (
            /* No search results */
            <div className="py-12 text-center">
              <h2 className="font-semibold text-slate-800 dark:text-white">
                No matching assignments
              </h2>

              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Try changing your search or assignment filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 text-sm font-medium text-[#8271B8] hover:text-[#655395] dark:text-[#B7A8EB]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            /* Assignment list */
            <div className="space-y-3">
              <h2 className="text-base font-semibold text-slate-800 dark:text-white">
                My Assignments
              </h2>

              {visibleAssignments.map((assignment) => (
                <div
                  key={assignment.id}
                  className="rounded-xl border border-[#DDD5E9] bg-white p-4 shadow-sm transition duration-200 hover:border-[#C5B7DC] dark:border-slate-700/60 dark:bg-[#292635] dark:hover:border-slate-600"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

                    {/* Assignment details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="break-words text-sm font-semibold text-slate-800 dark:text-white">
                          {assignment.title ||
                            `Assignment #${assignment.id}`}
                        </h3>

                        <span className="rounded-full bg-[#EAE5F2] px-2.5 py-1 text-xs font-medium text-[#7563AA] dark:bg-[#393348] dark:text-[#C8BCE8]">
                          #{assignment.id}
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="rounded-full bg-[#EAE5F2] px-3 py-1 text-xs font-medium text-[#7563AA] dark:bg-[#393348] dark:text-[#C8BCE8]">
                          {assignment.assignment_type === "group"
                            ? "Group"
                            : "Individual"}
                        </span>

                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-[#393348] dark:text-slate-300">
                          {assignment.word_count} words
                        </span>

                        {assignment.is_writing_sample && (
                          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                            Writing sample
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Submitted: {formatDate(assignment.created_at)}
                      </p>
                    </div>

                    {/* Report and delete actions */}
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        to={`/report/${assignment.id}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8271B8] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#7160A5]"
                      >
                        View Report

                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M5 12h14" />
                          <path d="m12 5 7 7-7 7" />
                        </svg>
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          handleOpenDeleteConfirmation(assignment.id)
                        }
                        disabled={deletingId !== null}
                        title="Delete assignment"
                        aria-label={`Delete assignment ${assignment.id}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-500 transition hover:border-red-300 hover:bg-red-100 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-950/60"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="19"
                          height="19"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M8 6V4h8v2" />
                          <path d="m19 6-1 14H6L5 6" />
                          <path d="M10 11v5" />
                          <path d="M14 11v5" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {/* Load more assignments */}
              {hasMoreAssignments && (
                <div className="flex justify-center pt-3">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    className="group inline-flex items-center gap-2 rounded-xl border border-[#D2C6E2] bg-white px-6 py-3 text-sm font-semibold text-[#7563AA] shadow-sm transition hover:border-[#B7A8EB] hover:bg-[#F0EDF6] hover:text-[#655395] dark:border-slate-700 dark:bg-[#292635] dark:text-[#B7A8EB] dark:hover:border-[#8271B8] dark:hover:bg-[#393348]"
                  >
                    View More

                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-transform duration-200 group-hover:translate-y-0.5"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Centered delete confirmation modal */}
      {selectedAssignment && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/55 px-4 py-6 backdrop-blur-[3px]"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              deletingId === null
            ) {
              handleCloseDeleteConfirmation();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            aria-describedby="delete-modal-description"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#DDD5E9] bg-[#F8F6FB] shadow-[0_25px_80px_rgba(15,10,30,0.3)] dark:border-slate-700 dark:bg-[#252331]"
          >
            {/* Modal header */}
            <div className="flex items-center gap-3 border-b border-red-100 bg-red-50/80 px-5 py-5 dark:border-red-900/40 dark:bg-red-950/25 sm:px-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                  <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                </svg>
              </div>

              <div>
                <h2
                  id="delete-modal-title"
                  className="text-base font-semibold text-red-800 dark:text-red-300"
                >
                  Permanently delete assignment?
                </h2>
              </div>
            </div>

            {/* Modal body */}
            <div className="px-5 py-5 sm:px-6">
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                Are you sure you want to permanently delete{" "}
                <span className="font-semibold text-slate-900 dark:text-white">
                  "{selectedAssignment.title ||
                    `Assignment #${selectedAssignment.id}`}"
                </span>
                ?
              </p>

              <p
                id="delete-modal-description"
                className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400"
              >
                The assignment, its report data, and its passages will be
                permanently deleted. You cannot undo this action.
              </p>

              {deleteError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300"
                >
                  {deleteError}
                </div>
              )}

              {/* Modal actions */}
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCloseDeleteConfirmation}
                  disabled={deletingId !== null}
                  className="rounded-xl border border-[#DDD5E9] bg-white px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-[#F0EDF6] disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-[#292635] dark:text-slate-300 dark:hover:bg-[#393348]"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(selectedAssignment.id)}
                  disabled={deletingId !== null}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletingId === selectedAssignment.id ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Deleting...
                    </>
                  ) : (
                    "Yes, delete permanently"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
