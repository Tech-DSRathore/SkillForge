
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
