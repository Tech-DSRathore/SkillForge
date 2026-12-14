
import { useEffect, useState } from "react";
import { checkBackend } from "./services/api";

function BackendStatus() {
  const [status, setStatus] = useState("Checking...");
  const [error, setError] = useState("");

  useEffect(() => {
    const connectBackend = async () => {
      try {
        const data = await checkBackend();

        if (data.success) {
          setStatus("Connected Successfully");
        } else {
          setStatus("Backend Not Responding");
        }
      } catch (err) {
        setStatus("Connection Failed");
        setError("Please check whether your backend server is running.");
      }
    };

    connectBackend();
  }, []);

  return (
    <div
      style={{
        padding: "12px 16px",
        margin: "15px 0",
        borderRadius: "8px",
        background: "#f3f4f6",
        color: "#333",
      }}
    >
      <strong>Backend Status: </strong>
      {status}

      {error && <p>{error}</p>}
    </div>
  );
}

export default BackendStatus;
