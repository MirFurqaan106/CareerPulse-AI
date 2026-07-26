import { API_BASE_URL } from "../context/AuthContext";

// Retrieve token from localStorage
const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Base fetch wrapper
const request = async <T>(
  url: string,
  options: RequestInit = {}
): Promise<T> => {
  const headers = {
    ...getAuthHeaders(),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("token");
      if (window.location.pathname !== "/login" && window.location.pathname !== "/register") {
        window.location.href = "/login";
      }
    }
    let errorMessage = "An error occurred. Please try again.";
    try {
      const errorJson = await response.json();
      errorMessage = errorJson.detail || errorMessage;
    } catch {
      // JSON parse failed, use fallback
    }
    throw new Error(errorMessage);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
};

export const api = {
  // Auth
  register: (body: any) =>
    request<any>("/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  login: (body: any) =>
    request<{ access_token: string; token_type: string }>("/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  updateProfile: (body: any) =>
    request<any>("/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  // Dashboard Statistics
  getDashboardStats: () => request<any>("/dashboard/stats"),

  // Resumes
  listResumes: () => request<any[]>("/resumes"),
  
  getResume: (id: number) => request<any>(`/resumes/${id}`),

  tailorResume: (body: any) =>
    request<any>("/resumes/tailored", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  uploadResume: (formData: FormData) => {
    const token = localStorage.getItem("token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    // Note: Do not set Content-Type header; fetch sets boundary automatically for multipart/form-data
    return fetch(`${API_BASE_URL}/resumes/upload`, {
      method: "POST",
      headers,
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Upload failed");
      }
      return res.json();
    });
  },

  analyzeResume: (id: number) =>
    request<any>(`/resumes/${id}/analyze`, { method: "POST" }),

  calculateAtsScore: (id: number) =>
    request<any>(`/resumes/${id}/ats-score`, { method: "POST" }),

  matchJobDescription: (id: number, formData: FormData) => {
    const token = localStorage.getItem("token");
    const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
    return fetch(`${API_BASE_URL}/resumes/${id}/job-match`, {
      method: "POST",
      headers,
      body: formData,
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Matching failed");
      }
      return res.json();
    });
  },

  // Interviews
  startInterviewSession: (body: {
    resume_id: number;
    job_description_id?: number;
    difficulty: string;
    question_type: string;
  }) =>
    request<any>("/interviews/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  submitInterviewAnswer: (sessionId: number, answer: string) =>
    request<any>(`/interviews/sessions/${sessionId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answer }),
    }),

  listInterviewSessions: () => request<any[]>("/interviews/sessions"),

  getInterviewSession: (id: number) => request<any>(`/interviews/sessions/${id}`),

  // Generators
  generateCoverLetter: (body: {
    resume_id: number;
    company_name: string;
    job_role: string;
    job_description?: string;
    tone: string;
  }) =>
    request<any>("/generators/cover-letter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  generateEmail: (body: {
    email_type: string;
    company_name: string;
    job_role: string;
    details?: string;
  }) =>
    request<any>("/generators/email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  // Career
  getCareerInsights: (resumeId: number) =>
    request<any>(`/career/insights/${resumeId}`),

  // History & Logs
  getHistory: () => request<any>("/history"),

  deleteHistoryItem: (type: string, id: number) =>
    request<void>(`/history/${type}/${id}`, { method: "DELETE" }),
};
