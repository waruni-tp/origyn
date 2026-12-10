
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAssignments,
  updateWritingSampleSelection,
  type AssignmentSummary,
} from "../api/assignments";

const REQUIRED_SAMPLES = 3;
const MIN_WORDS = 200;

export default function WritingSamplesPage() {
  const [assignments, setAssignments] = useState<AssignmentSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadAssignments = useCallback(async () => {
    try {
      setError("");
      const data = await getAssignments();
      setAssignments(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load assignments."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const selectedCount = assignments.filter(
    (assignment) =>
      assignment.is_writing_sample &&
      assignment.writing_sample_eligible
  ).length;

  const handleSelection = async (
    assignment: AssignmentSummary,
    selected: boolean
  ) => {
    setUpdatingId(assignment.id);
    setError("");
    setSuccess("");

    try {
      const updated = await updateWritingSampleSelection(
        assignment.id,
        selected
      );

      setAssignments((current) =>
        current.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      setSuccess(
        selected
          ? "Writing sample selected successfully."
          : "Writing sample removed successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update selection."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 px-4 py-8 text-white sm:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/dashboard"
              className="text-sm text-slate-400 transition hover:text-white"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="mt-4 text-3xl font-bold">
              Writing Samples
            </h1>
            <p className="mt-2 text-slate-400">
              Build a personal writing style profile using your previous work.
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-700 bg-slate-800 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold">
                Your writing profile
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Select at least {REQUIRED_SAMPLES} eligible individual
                assignments.
              </p>
            </div>

            <div className="rounded-lg bg-slate-900 px-5 py-3 text-center">
              <p className="text-2xl font-bold text-blue-400">
                {selectedCount}/{REQUIRED_SAMPLES}
              </p>
              <p className="text-xs text-slate-400">
                Selected samples
              </p>
            </div>
          </div>

          <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-700">
            <div
              className="h-full rounded-full bg-blue-500 transition-all"
              style={{
                width: `${Math.min(
                  (selectedCount / REQUIRED_SAMPLES) * 100,
                  100
                )}%`,
              }}
            />
          </div>

          <p className="mt-3 text-sm text-slate-400">
            {selectedCount >= REQUIRED_SAMPLES
              ? "You have enough samples to establish your writing profile."
              : `Select ${REQUIRED_SAMPLES - selectedCount} more qualifying sample(s) to establish your profile.`}
          </p>
        </div>

        <div className="mb-6 rounded-xl border border-blue-900/60 bg-blue-950/30 p-5">
          <h3 className="font-semibold text-blue-300">
            Before selecting your samples
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>• Only individual assignments can be selected.</li>
            <li>• Each assignment must contain at least {MIN_WORDS} words.</li>
            <li>• You must confirm that the selected work represents your own writing.</li>
            <li>• You can change your selections at any time.</li>
          </ul>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Writing Style Consistency is an indicator of similarity to your
            selected writing samples. It is not proof of authorship or a
            guarantee that an assignment was written by AI or a human.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/40 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-lg border border-green-800 bg-green-950/30 p-4 text-sm text-green-300">
            {success}
          </div>
        )}

        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            Previous assignments
          </h2>
          <button
            onClick={loadAssignments}
            disabled={isLoading}
            className="text-sm text-blue-400 transition hover:text-blue-300 disabled:opacity-50"
          >
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="rounded-xl bg-slate-800 p-8 text-center text-slate-400">
            Loading assignments...
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-xl bg-slate-800 p-8 text-center">
            <p className="text-slate-300">
              No previous assignments found.
            </p>
            <Link
              to="/submit"
              className="mt-4 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium hover:bg-blue-700"
            >
              Submit your first assignment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {assignments.map((assignment) => {
              const eligible =
                assignment.writing_sample_eligible;

              return (
                <div
                  key={assignment.id}
                  className="rounded-xl border border-slate-700 bg-slate-800 p-5"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-white">
                        {assignment.title || `Assignment #${assignment.id}`}
                      </h3>

                      <div className="mt-2 flex flex-wrap gap-2 text-xs">
                        <span className="rounded-full bg-slate-700 px-3 py-1 text-slate-300">
                          {assignment.assignment_type === "individual"
                            ? "Individual"
                            : "Group"}
                        </span>
                        <span className="rounded-full bg-slate-700 px-3 py-1 text-slate-300">
                          {assignment.word_count} words
                        </span>
                        <span className="rounded-full bg-slate-700 px-3 py-1 text-slate-400">
                          {new Date(assignment.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <p
                        className={`mt-3 text-sm ${
                          eligible ? "text-green-400" : "text-slate-400"
                        }`}
                      >
                        {assignment.eligibility_message}
                      </p>
                    </div>

                    <div className="shrink-0">
                      {eligible ? (
                        <button
                          onClick={() =>
                            handleSelection(
                              assignment,
                              !assignment.is_writing_sample
                            )
                          }
                          disabled={updatingId !== null}
                          className={`w-full rounded-lg px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${
                            assignment.is_writing_sample
                              ? "border border-slate-600 bg-slate-700 text-white hover:bg-slate-600"
                              : "bg-blue-600 text-white hover:bg-blue-700"
                          }`}
                        >
                          {updatingId === assignment.id
                            ? "Updating..."
                            : assignment.is_writing_sample
                              ? "Remove sample"
                              : "Select sample"}
                        </button>
                      ) : (
                        <span className="inline-block rounded-lg bg-slate-700 px-4 py-2 text-sm text-slate-500">
                          Not eligible
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-500">
          Your selections can be updated whenever you need to.
        </p>
      </div>
    </div>
  );
}
