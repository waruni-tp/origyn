
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  getAssignment,
  type AssignmentResponse,
  type PassageResponse,
} from "../api/assignments";

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "N/A";
  }

  return `${value.toFixed(2)}%`;
}

function ScoreBar({
  label,
  value,
  color,
}: {
  label: string;
  value: number | null | undefined;
  color: string;
}) {
  const validValue =
    value !== null &&
    value !== undefined &&
    Number.isFinite(value)
      ? Math.min(100, Math.max(0, value))
      : null;

  return (
    <div>
      <div className="flex justify-between items-center mb-2 gap-3">
        <span className="text-sm text-slate-300">{label}</span>

        <span className="text-sm font-semibold text-white tabular-nums">
          {formatPercent(value)}
        </span>
      </div>

      <div className="h-3 rounded-full bg-slate-700 overflow-hidden">
        {validValue !== null && (
          <div
            className={`h-full rounded-full ${color} transition-all duration-500`}
            style={{ width: `${validValue}%` }}
          />
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  description,
  accent,
}: {
  label: string;
  value: string;
  description: string;
  accent: string;
}) {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
      <p className="text-sm text-slate-400 mb-3">{label}</p>

      <p className={`text-3xl font-bold ${accent} mb-2`}>
        {value}
      </p>

      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}

function PassageCard({
  passage,
}: {
  passage: PassageResponse;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border p-5 ${
        passage.is_flagged
          ? "border-red-500/40 bg-red-500/5"
          : "border-slate-700 bg-slate-800"
      }`}
    >
      <div className="flex flex-wrap justify-between items-start gap-4">
        <div>
          <div className="flex items-center flex-wrap gap-2 mb-2">
            <span className="text-sm font-semibold text-white">
              Passage {passage.order_index + 1}
            </span>

            {passage.is_flagged ? (
              <span className="text-xs px-2 py-1 rounded-full bg-red-500/15 text-red-300 border border-red-500/20">
                Flagged for review
              </span>
            ) : (
              <span className="text-xs px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                Not flagged
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Passage-level AI estimate
          </p>
        </div>

        <p
          className={`text-2xl font-bold tabular-nums ${
            passage.is_flagged ? "text-red-300" : "text-emerald-300"
          }`}
        >
          {formatPercent(passage.ai_written_percent)}
        </p>
      </div>

      {passage.is_flagged && passage.flag_reason && (
        <div className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3">
          <p className="text-sm text-red-200">
            {passage.flag_reason}
          </p>
        </div>
      )}

      <div className="mt-4 border-t border-slate-700 pt-4">
        <button
          type="button"
          onClick={() => setExpanded((previous) => !previous)}
          className="text-sm text-blue-400 hover:text-blue-300 font-medium"
          aria-expanded={expanded}
        >
          {expanded ? "Hide passage text" : "View passage text"}
        </button>

        {expanded && (
          <p className="mt-4 text-sm leading-7 text-slate-300 whitespace-pre-wrap break-words">
            {passage.text}
          </p>
        )}
      </div>
    </div>
  );
}

function WritingStyleSection({
  assignment,
}: {
  assignment: AssignmentResponse;
}) {
  const score = assignment.writing_consistency_percent;
  const status = assignment.profile_status;
  const message = assignment.profile_message;

  let heading = "Writing-style consistency";
  let description = message || "No writing-style comparison information is available.";

  if (assignment.assignment_type === "group") {
    heading = "Writing-style comparison unavailable";
    description =
      message ||
      "Personal writing-style comparison is not performed for group assignments.";
  } else if (status === "text_too_short") {
    heading = "Not enough text to compare";
  } else if (status === "insufficient_data") {
    heading = "Writing profile not established";
  } else if (status === "established") {
    heading = "Writing-style consistency";
  }

  const hasScore =
    score !== null &&
    score !== undefined &&
    Number.isFinite(score);

  return (
    <section className="bg-slate-800 border border-slate-700 rounded-xl p-6">
      <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
        <div>
          <p className="text-xs tracking-wider text-slate-500 uppercase mb-2">
            Personal writing profile
          </p>

          <h2 className="text-xl font-semibold text-white">
            {heading}
          </h2>
        </div>

        {hasScore && (
          <span className="text-2xl font-bold text-blue-300 tabular-nums">
            {formatPercent(score)}
          </span>
        )}
      </div>

      {hasScore && (
        <ScoreBar
          label="Writing-style consistency"
          value={score}
          color="bg-blue-500"
        />
      )}

      <p className="text-sm text-slate-400 leading-6 mt-4">
        {description}
      </p>

      <p className="text-xs text-slate-500 mt-4 border-t border-slate-700 pt-4">
        This indicator compares writing characteristics against
        previously selected writing samples. It is not proof of
        authorship or AI usage.
      </p>

      {assignment.assignment_type === "individual" &&
        status !== "established" && (
          <Link
            to="/writing-samples"
            className="inline-block mt-4 text-sm text-blue-400 hover:text-blue-300"
          >
            Manage writing samples
          </Link>
        )}
    </section>
  );
}

export default function ReportPage() {
  const { id } = useParams();

  const [assignment, setAssignment] =
    useState<AssignmentResponse | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const fetchAssignment = async () => {
      if (!id || !/^\d+$/.test(id)) {
        setError("Invalid assignment ID.");
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        setAssignment(null);

        const result = await getAssignment(Number(id));

        if (active) {
          setAssignment(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load assignment."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };

    fetchAssignment();

    return () => {
      active = false;
    };
  }, [id]);

  const passages = assignment?.passages ?? [];

  const flaggedCount = useMemo(
    () => passages.filter((passage) => passage.is_flagged).length,
    [passages]
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 p-8 text-white">
        <div className="max-w-5xl mx-auto">
          <p className="text-slate-400">Loading integrity report...</p>
        </div>
      </div>
    );
  }

  if (error || !assignment) {
    return (
      <div className="min-h-screen bg-slate-900 p-8 text-white">
        <div className="max-w-3xl mx-auto">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-8">
            <h1 className="text-2xl font-bold mb-4">
              Unable to Load Assignment
            </h1>

            <p className="text-red-400 mb-6">
              {error || "Assignment not found."}
            </p>

            <Link
              to="/history"
              className="text-blue-400 hover:text-blue-300"
            >
              Return to Assignment History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const collaborators = assignment.collaborators ?? [];

  return (
    <div className="min-h-screen bg-slate-900 p-5 sm:p-8 text-white">
      <div className="max-w-5xl mx-auto">
        <nav className="flex flex-wrap gap-4 mb-8 text-sm">
          <Link
            to="/history"
            className="text-blue-400 hover:text-blue-300"
          >
            ← Assignment History
          </Link>

          <Link
            to="/dashboard"
            className="text-slate-400 hover:text-white"
          >
            Dashboard
          </Link>
        </nav>

        <header className="mb-8">
          <p className="text-xs tracking-[0.2em] text-blue-400 font-semibold mb-3">
            ORIGYN / INTEGRITY REPORT
          </p>

          <h1 className="text-3xl sm:text-4xl font-bold break-words mb-3">
            {assignment.title || "Untitled Assignment"}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
            <span>Assignment #{assignment.id}</span>

            <span className="text-slate-600">•</span>

            <span className="capitalize">
              {assignment.assignment_type} assignment
            </span>

            <span className="text-slate-600">•</span>

            <span>{formatDate(assignment.created_at)}</span>
          </div>
        </header>

        {assignment.assignment_type === "group" && (
          <section className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">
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
              <p className="text-sm text-slate-400">
                No group member names were added.
              </p>
            )}

            <p className="text-xs text-slate-500 mt-4">
              Group member names are informational only and do not
              grant access to this report.
            </p>
          </section>
        )}

        <section className="mb-8">
          <div className="mb-5">
            <p className="text-xs tracking-wider text-slate-500 uppercase mb-2">
              Overall analysis
            </p>

            <h2 className="text-2xl font-bold">
              Integrity Overview
            </h2>

            <p className="text-sm text-slate-400 mt-2">
              Classifier estimates for the complete submitted text.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 mb-5">
            <MetricCard
              label="AI-written estimate"
              value={formatPercent(assignment.ai_written_percent)}
              description="Classifier estimate for AI-written text"
              accent="text-red-300"
            />

            <MetricCard
              label="Human-written estimate"
              value={formatPercent(assignment.human_written_percent)}
              description="Classifier estimate for human-written text"
              accent="text-emerald-300"
            />
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">
            <ScoreBar
              label="AI-written estimate"
              value={assignment.ai_written_percent}
              color="bg-red-500"
            />

            <ScoreBar
              label="Human-written estimate"
              value={assignment.human_written_percent}
              color="bg-emerald-500"
            />
          </div>
        </section>

        <section className="mb-8">
          <div className="flex flex-wrap justify-between items-end gap-3 mb-5">
            <div>
              <p className="text-xs tracking-wider text-slate-500 uppercase mb-2">
                Detailed analysis
              </p>

              <h2 className="text-2xl font-bold">
                Passage Analysis
              </h2>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-2 rounded-lg bg-slate-800 text-slate-300">
                {passages.length} passages
              </span>

              <span className="px-3 py-2 rounded-lg bg-red-500/10 text-red-300">
                {flaggedCount} flagged
              </span>
            </div>
          </div>

          {passages.length > 0 ? (
            <div className="space-y-4">
              {passages.map((passage) => (
                <PassageCard
                  key={passage.id}
                  passage={passage}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <p className="text-slate-400 text-sm">
                No passage-level analysis is available for this assignment.
              </p>
            </div>
          )}

          <p className="text-xs text-slate-500 mt-4 leading-5">
            Passages are analysed independently. A passage is flagged
            when its AI-writing estimate reaches the system's configured
            threshold. A flag indicates text that may warrant further
            review, not confirmed AI authorship.
          </p>
        </section>

        <div className="mb-8">
          <WritingStyleSection assignment={assignment} />
        </div>

        <section className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-blue-200 mb-3">
            Understanding this report
          </h2>

          <p className="text-sm text-slate-300 leading-7">
            Origyn uses a machine-learning classifier to estimate
            whether submitted text resembles AI-written or
            human-written content. These percentages represent model
            predictions, not verified authorship probabilities.
          </p>

          <p className="text-sm text-slate-400 leading-7 mt-3">
            Writing patterns, subject matter, language proficiency,
            and other factors can influence model predictions.
            Flagged passages and writing-style differences should be
            reviewed in context and must not be treated as standalone
            evidence of academic misconduct.
          </p>
        </section>

        <footer className="flex flex-wrap gap-4 mt-8 pb-6">
          <Link
            to="/history"
            className="px-5 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition"
          >
            Back to Assignment History
          </Link>

          <Link
            to="/dashboard"
            className="px-5 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition"
          >
            Dashboard
          </Link>
        </footer>
      </div>
    </div>
  );
}
