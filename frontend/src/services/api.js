
const API_BASE_URL = "http://localhost:5000";

// Check whether the backend is working
export const checkBackend = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/health`
    );

    if (!response.ok) {
      throw new Error("Backend request failed");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Backend connection error:", error);
    throw error;
  }
};
