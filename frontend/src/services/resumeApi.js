
const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/resumes`;

// =====================================
// COMMON API REQUEST
// =====================================

async function resumeRequest(endpoint, options = {}) {
  const token = localStorage.getItem("skillforge_token");

  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,

      headers: {
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),

        ...options.headers
      }
    }
  );

  const contentType = response.headers.get("content-type") || "";

  let data;

  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.blob();
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Resume request failed (${response.status}).`
    );
  }

  return data;
}

// =====================================
// UPLOAD RESUME
// =====================================

export async function uploadResume(file) {
  const formData = new FormData();

  formData.append("resume", file);

  return resumeRequest("/upload", {
    method: "POST",
    body: formData
  });
}

// =====================================
// GET RESUME HISTORY
// =====================================

export async function getResumes() {
  return resumeRequest("/");
}

// =====================================
// DOWNLOAD RESUME
// =====================================

export async function downloadResume(id, fileName) {
  const blob = await resumeRequest(
    `/download/${id}`
  );

  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = fileName || "resume.pdf";

  document.body.appendChild(link);

  link.click();

  link.remove();

  window.URL.revokeObjectURL(url);
}
