
// Backend address: set VITE_API_URL in frontend/.env (defaults to local backend)
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const TOKEN_KEY = "skillforge_token";

// =====================================
// COMMON API REQUEST
// =====================================

const apiRequest = async (endpoint, options = {}) => {
  const token = localStorage.getItem(TOKEN_KEY);

  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(!isFormData ? { "Content-Type": "application/json" } : {}),
    ...options.headers
  };

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers
    }
  );

  // Some errors (e.g. server crash) are not JSON, so read safely
  let data;
  try {
    data = await response.json();
  } catch {
    data = { message: `Server error (${response.status})` };
  }

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

// =====================================
// BACKEND CHECK
// =====================================

export const checkBackend = async () => {
  return apiRequest("/api/health");
};

// =====================================
// REGISTER
// =====================================

export const registerStudent = async (studentData) => {
  const data = await apiRequest("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(studentData)
  });

  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }

  return data;
};

// =====================================
// LOGIN
// =====================================

export const loginStudent = async (credentials) => {
  const data = await apiRequest("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });

  if (data.token) {
    localStorage.setItem(TOKEN_KEY, data.token);
  }

  return data;
};

// =====================================
// GET STUDENT PROFILE
// =====================================

export const getStudentProfile = async () => {
  return apiRequest("/api/students/me");
};

// =====================================
// UPDATE STUDENT PROFILE
// =====================================

export const updateStudentProfile = async (profileData) => {
  return apiRequest("/api/students/me", {
    method: "PATCH",
    body: JSON.stringify(profileData)
  });
};

// =====================================
// UPLOAD AND ANALYZE RESUME
// =====================================

export const uploadResume = async (file) => {
  const formData = new FormData();

  formData.append("resume", file);

  return apiRequest("/api/resumes/upload", {
    method: "POST",
    body: formData
  });
};

// =====================================
// GET RESUME HISTORY
// =====================================

export const getResumes = async () => {
  return apiRequest("/api/resumes");
};

// =====================================
// DOWNLOAD RESUME
// =====================================

export const downloadResume = async (resumeId, fileName) => {
  const token = localStorage.getItem(TOKEN_KEY);

  const response = await fetch(
    `${API_BASE_URL}/api/resumes/download/${resumeId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  if (!response.ok) {
    let message = "Unable to download resume.";

    try {
      const data = await response.json();
      message = data.message || message;
    } catch {
      // Keep default message
    }

    throw new Error(message);
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
};

// =====================================
// DASHBOARD
// =====================================

export const getDashboard = () => apiRequest("/api/dashboard");

// =====================================
// JOBS
// =====================================

const toQuery = (params = {}) => {
  const q = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") q.append(k, v);
  });
  const text = q.toString();
  return text ? `?${text}` : "";
};

export const getRecommendedJobs = (filters) =>
  apiRequest(`/api/jobs/recommended${toQuery(filters)}`);

export const getMyApplications = () => apiRequest("/api/jobs/my/applications");

export const saveJob = (id) => apiRequest(`/api/jobs/${id}/save`, { method: "POST" });

export const applyJob = (id) => apiRequest(`/api/jobs/${id}/apply`, { method: "POST" });

export const removeSavedJob = (id) => apiRequest(`/api/jobs/${id}/save`, { method: "DELETE" });

// =====================================
// SKILL GAP
// =====================================

export const getRoles = () => apiRequest("/api/skills/roles");

export const getSkillGap = (role) => apiRequest(`/api/skills/gap${toQuery({ role })}`);

// =====================================
// INTERVIEW PREPARATION
// =====================================

export const getInterviewQuestions = (category) =>
  apiRequest(`/api/interview/questions${toQuery({ category })}`);

export const setQuestionPracticed = (id, practiced) =>
  apiRequest(`/api/interview/${id}/practiced`, { method: practiced ? "POST" : "DELETE" });

// =====================================
// APTITUDE
// =====================================

export const startAptitudeTest = (category, count) =>
  apiRequest(`/api/aptitude/test${toQuery({ category, count })}`);

export const submitAptitudeTest = (payload) =>
  apiRequest("/api/aptitude/submit", { method: "POST", body: JSON.stringify(payload) });

export const getAptitudeHistory = () => apiRequest("/api/aptitude/history");

// =====================================
// AI ASSISTANT
// =====================================

export const getAssistantInfo = () => apiRequest("/api/assistant/info");

export const sendAssistantMessage = (message, history) =>
  apiRequest("/api/assistant/chat", { method: "POST", body: JSON.stringify({ message, history }) });

// =====================================
// SETTINGS
// =====================================

export const changePassword = (currentPassword, newPassword) =>
  apiRequest("/api/students/me/password", {
    method: "PATCH",
    body: JSON.stringify({ currentPassword, newPassword })
  });

export const deleteAccount = (password) =>
  apiRequest("/api/students/me", { method: "DELETE", body: JSON.stringify({ password }) });

// =====================================
// LOGOUT
// =====================================

export const logoutStudent = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// =====================================
// CHECK LOGIN
// =====================================

export const isStudentLoggedIn = () => {
  return Boolean(localStorage.getItem(TOKEN_KEY));
};
