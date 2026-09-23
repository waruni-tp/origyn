export type AssignmentType = "individual" | "group";

export interface AssignmentResponse {
  id: number;
  title: string | null;
  assignment_type: AssignmentType;
  extracted_text: string;
  created_at: string;
}

const API_BASE_URL = "http://127.0.0.1:8000";

export async function submitAssignment(params: {
  assignmentType: AssignmentType;
  title: string;
  pastedText?: string;
  file?: File;
}): Promise<AssignmentResponse> {
  const token = localStorage.getItem("access_token");
  const formData = new FormData();

  formData.append("assignment_type", params.assignmentType);
  formData.append("title", params.title);

  if (params.file) {
    formData.append("file", params.file);
  } else if (params.pastedText) {
    formData.append("pasted_text", params.pastedText);
  }

  const response = await fetch(`${API_BASE_URL}/assignments/submit`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      // Note: no Content-Type header here -- the browser sets it automatically
      // for FormData, including the required multipart boundary string.
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: "Submission failed" }));
    const message = Array.isArray(errorData.detail)
      ? errorData.detail.map((e: { msg: string }) => e.msg).join(", ")
      : errorData.detail;
    throw new Error(message || "Submission failed");
  }

  return response.json();
}