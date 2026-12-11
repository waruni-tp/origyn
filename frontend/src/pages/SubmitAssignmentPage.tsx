
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { submitAssignment, type AssignmentType } from "../api/assignments";

export default function SubmitAssignmentPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [assignmentType, setAssignmentType] =
    useState<AssignmentType>("individual");
  const [inputMode, setInputMode] = useState<"file" | "paste">("file");
  const [file, setFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [collaboratorInput, setCollaboratorInput] = useState("");
  const [collaborators, setCollaborators] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAssignmentTypeChange = (type: AssignmentType) => {
    setAssignmentType(type);

    if (type === "individual") {
      setCollaborators([]);
      setCollaboratorInput("");
    }

    setError(null);
  };

  const handleAddCollaborator = () => {
    const name = collaboratorInput.trim();

    if (!name) return;

    if (name.length > 100) {
      setError("Each collaborator name must be 100 characters or fewer.");
      return;
    }

    if (collaborators.length >= 20) {
      setError("You can add a maximum of 20 collaborators.");
      return;
    }

    const alreadyExists = collaborators.some(
      (existingName) => existingName.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setError("This collaborator has already been added.");
      return;
    }

    setCollaborators((current) => [...current, name]);
    setCollaboratorInput("");
    setError(null);
  };

  const handleRemoveCollaborator = (name: string) => {
    setCollaborators((current) =>
      current.filter((collaborator) => collaborator !== name)
    );
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (inputMode === "file" && !file) {
      setError("Please choose a file to upload.");
      return;
    }

    if (inputMode === "paste" && !pastedText.trim()) {
      setError("Please paste some text.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitAssignment({
        assignmentType,
        title: title || "Untitled Assignment",
        file: inputMode === "file" ? file! : undefined,
        pastedText: inputMode === "paste" ? pastedText : undefined,
        collaborators:
          assignmentType === "group" ? collaborators : undefined,
      });

      navigate(`/report/${result.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-[#8271B8] focus:ring-4 focus:ring-[#8271B8]/10 dark:border-slate-700 dark:bg-[#292635] dark:text-slate-100 dark:placeholder:text-slate-500";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300";

  const modeButtonClass = (active: boolean) =>
    `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
      active
        ? "bg-[#8271B8] text-white shadow-sm"
        : "bg-slate-100 text-slate-600 hover:bg-[#F0ECF8] hover:text-[#8271B8] dark:bg-[#393748] dark:text-slate-300 dark:hover:bg-[#464156]"
    }`;

  return (
    <div className="mx-auto w-full max-w-4xl transition-colors duration-300">
      {/* Heading */}
      <div className="mb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
          Submit Assignment
        </h1>

        <p className="mt-1.5 text-sm leading-5 text-slate-500 dark:text-slate-400">
          Upload your assignment or paste your text to begin the integrity
          analysis.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#DDD5E9] bg-[#F8F6FB] p-4 pb-8 shadow-[0_8px_30px_rgba(35,30,55,0.04)] transition-colors duration-300 sm:p-5 sm:pb-8 dark:border-slate-700/60 dark:bg-[#252331]"
      >
        {/* Title */}
        <div>
          <label className={labelClass}>Assignment Title</label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Essay on Climate Policy"
            className={inputClass}
          />
        </div>

        {/* Assignment type */}
        <div>
          <label className={labelClass}>Assignment Type</label>

          <div className="flex flex-wrap gap-3">
            {(["individual", "group"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => handleAssignmentTypeChange(type)}
                className={modeButtonClass(assignmentType === type)}
              >
                {type === "individual" ? "Individual" : "Group"}
              </button>
            ))}
          </div>

          {assignmentType === "group" && (
            <p className="mt-1.5 text-xs leading-5 text-slate-400 dark:text-slate-400">
              Personal writing comparison is disabled for group assignments.
            </p>
          )}
        </div>

        {/* Group collaborators */}
        {assignmentType === "group" && (
          <div>
            <label className={labelClass}>Group Members (Optional)</label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={collaboratorInput}
                maxLength={100}
                onChange={(e) => setCollaboratorInput(e.target.value)}
                placeholder="Enter a group member's name"
                className={`${inputClass} min-w-0 flex-1`}
              />

              <button
                type="button"
                onClick={handleAddCollaborator}
                disabled={
                  !collaboratorInput.trim() || collaborators.length >= 20
                }
                className="rounded-xl bg-slate-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#464156] dark:hover:bg-[#514B64]"
              >
                Add member
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-5 text-slate-400 dark:text-slate-400">
              Add up to 20 group members. These names appear on your assignment
              report only and do not grant access to the report.
            </p>

            {collaborators.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {collaborators.map((name) => (
                  <div
                    key={name}
                    className="flex items-center gap-2 rounded-full border border-[#D9D0EF] bg-[#F3F0FA] px-3 py-1 dark:border-[#51476B] dark:bg-[#393348]"
                  >
                    <span className="text-sm text-slate-700 dark:text-slate-200">
                      {name}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveCollaborator(name)}
                      aria-label={`Remove ${name}`}
                      className="font-bold text-slate-400 transition hover:text-red-500"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-400">
              {collaborators.length}/20 members added
            </p>
          </div>
        )}

        {/* Input method */}
        <div>
          <label className={labelClass}>Assignment Content</label>

          <div className="mb-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setInputMode("file")}
              className={modeButtonClass(inputMode === "file")}
            >
              Upload File
            </button>

            <button
              type="button"
              onClick={() => setInputMode("paste")}
              className={modeButtonClass(inputMode === "paste")}
            >
              Paste Text
            </button>
          </div>

          {inputMode === "file" ? (
            <div className="rounded-xl border-2 border-dashed border-slate-200 bg-white p-4 text-center transition-colors hover:border-[#B7A8EB] dark:border-slate-700 dark:bg-[#292635]">
              <div className="mb-2 flex justify-center text-[#8271B8] dark:text-[#B7A8EB]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="27"
                  height="27"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="M17 8l-5-5-5 5" />
                  <path d="M12 3v12" />
                </svg>
              </div>

              <label className="cursor-pointer">
                <span className="text-sm font-medium text-[#8271B8] hover:underline dark:text-[#B7A8EB]">
                  Choose a file
                </span>

                <input
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>

              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-400">
                Supported formats: PDF and DOCX
              </p>

              {file && (
                <p className="mt-2 break-all text-sm font-medium text-slate-700 dark:text-slate-200">
                  {file.name}
                </p>
              )}
            </div>
          ) : (
            <textarea
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              rows={5}
              placeholder="Paste your assignment text here..."
              className={`${inputClass} resize-y`}
            />
          )}
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300"
          >
            {error}
          </div>
        )}

        {/* Submit */}
        <div className="border-t border-[#DDD5E9] pt-3 dark:border-slate-700">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#8271B8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#7160A5] hover:shadow-md focus:outline-none focus:ring-4 focus:ring-[#8271B8]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Analyzing..." : "Submit for Review"}
            {!isSubmitting && <span aria-hidden="true">→</span>}
          </button>
        </div>
      </form>
    </div>
  );
}
