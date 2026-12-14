
import { api } from "./client";

export type AssignmentType = "individual" | "group";

export interface PassageResponse {
  id: number;
  text: string;
  order_index: number;
  ai_written_percent: number;
  is_flagged: boolean;
  flag_reason: string | null;
}

export interface AssignmentSummary {
  id: number;
  title: string | null;
  assignment_type: AssignmentType;
  created_at: string;
  word_count: number;
  is_writing_sample: boolean;
  writing_sample_eligible: boolean;
  eligibility_message: string;
}

export interface AssignmentResponse {
  id: number;
  title: string | null;
  assignment_type: AssignmentType;
  extracted_text: string;
  created_at: string;
  ai_written_percent?: number | null;
  human_written_percent?: number | null;
  writing_consistency_percent?: number | null;
  profile_status?: string | null;
  profile_message?: string | null;
  is_writing_sample?: boolean;
  collaborators?: string[] | null;
  passages?: PassageResponse[];
}

const API_BASE_URL = "http://127.0.0.1:8000";


export async function getAssignments(): Promise<AssignmentSummary[]> {
  return api.get<AssignmentSummary[]>("/assignments");
}


export async function updateWritingSampleSelection(
  assignmentId: number,
  isWritingSample: boolean
): Promise<AssignmentSummary> {
  return api.patch<AssignmentSummary>(
    `/assignments/${assignmentId}/writing-sample`,
    { is_writing_sample: isWritingSample }
  );
}


export async function deleteAssignment(
  assignmentId: number
): Promise<void> {
  const token = localStorage.getItem("access_token");

  const response = await fetch(
    `${API_BASE_URL}/assignments/${assignmentId}`,
    {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    }
  );

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ detail: "Unable to delete assignment." }));

    const message = Array.isArray(errorData.detail)
      ? errorData.detail.map((e: { msg: string }) => e.msg).join(", ")
      : errorData.detail;

    throw new Error(message || "Unable to delete assignment.");
  }
}


export async function submitAssignment(params: {
  assignmentType: AssignmentType;
  title: string;
  pastedText?: string;
  file?: File;
  collaborators?: string[];
}): Promise<AssignmentResponse> {
  const token = localStorage.getItem("access_token");
  const formData = new FormData();

  formData.append("assignment_type", params.assignmentType);
  formData.append("title", params.title);

  if (params.assignmentType === "group") {
    formData.append(
      "collaborators_json",
      JSON.stringify(params.collaborators ?? [])
    );
  }

  if (params.file) {
    formData.append("file", params.file);
  } else if (params.pastedText) {
    formData.append("pasted_text", params.pastedText);
  }

  const response = await fetch(`${API_BASE_URL}/assignments/submit`, {
    method: "POST",
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response
      .json()
      .catch(() => ({ detail: "Submission failed" }));

    const message = Array.isArray(errorData.detail)
      ? errorData.detail.map((e: { msg: string }) => e.msg).join(", ")
      : errorData.detail;

    throw new Error(message || "Submission failed");
  }

  return response.json();
}


export async function getAssignment(
  assignmentId: number
): Promise<AssignmentResponse> {
  return api.get<AssignmentResponse>(`/assignments/${assignmentId}`);
}
