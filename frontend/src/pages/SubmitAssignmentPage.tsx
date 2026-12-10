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

    if (!name) {
      return;
    }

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

  const handleSubmit = async (e: FormEvent) => {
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

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-6">
          Submit Assignment
        </h1>

        {error && (
          <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded text-red-200 text-sm">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-5 bg-slate-800 rounded-lg p-6"
        >
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Essay on Climate Policy"
              className="w-full px-3 py-2 rounded bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Assignment Type
            </label>

            <div className="flex gap-3">
              {(["individual", "group"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => handleAssignmentTypeChange(type)}
                  className={`px-4 py-2 rounded text-sm font-medium capitalize ${
                    assignmentType === type
                      ? "bg-blue-600 text-white"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {assignmentType === "group" && (
              <p className="text-xs text-slate-400 mt-2">
                Personal writing comparison is disabled for group assignments.
              </p>
            )}
          </div>

          {assignmentType === "group" && (
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Group Members (Optional)
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={collaboratorInput}
                  maxLength={100}
                  onChange={(e) => setCollaboratorInput(e.target.value)}
                  placeholder="Enter a group member's name"
                  className="flex-1 min-w-0 px-3 py-2 rounded bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={handleAddCollaborator}
                  disabled={
                    !collaboratorInput.trim() || collaborators.length >= 20
                  }
                  className="px-4 py-2 rounded bg-slate-600 text-white text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
                >
                  Add
                </button>
              </div>

              <p className="text-xs text-slate-400 mt-2">
                Add up to 20 group members. These names are displayed on your
                assignment report only and do not grant access to the report.
              </p>

              {collaborators.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {collaborators.map((name) => (
                    <div
                      key={name}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-700 border border-slate-600"
                    >
                      <span className="text-sm text-slate-200">{name}</span>

                      <button
                        type="button"
                        onClick={() => handleRemoveCollaborator(name)}
                        aria-label={`Remove ${name}`}
                        className="text-slate-400 hover:text-red-400 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-slate-500 mt-2">
                {collaborators.length}/20 members added
              </p>
            </div>
          )}

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Input Method
            </label>

            <div className="flex gap-3 mb-3">
              <button
                type="button"
                onClick={() => setInputMode("file")}
                className={`px-4 py-2 rounded text-sm font-medium ${
                  inputMode === "file"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Upload File
              </button>

              <button
                type="button"
                onClick={() => setInputMode("paste")}
                className={`px-4 py-2 rounded text-sm font-medium ${
                  inputMode === "paste"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                Paste Text
              </button>
            </div>

            {inputMode === "file" ? (
              <input
                type="file"
                accept=".pdf,.docx"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-slate-700 file:text-white hover:file:bg-slate-600"
              />
            ) : (
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                rows={8}
                placeholder="Paste your assignment text here..."
                className="w-full px-3 py-2 rounded bg-slate-700 text-white border border-slate-600 focus:outline-none focus:border-blue-500"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 rounded bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? "Analyzing..." : "Submit for Review"}
          </button>
        </form>
      </div>
    </div>
  );
}