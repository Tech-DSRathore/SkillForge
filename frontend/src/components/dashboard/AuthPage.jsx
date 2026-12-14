
import { useState } from "react";
import { Code2, Mail, Lock, User, ArrowRight } from "lucide-react";
import {
  loginStudent,
  registerStudent,
} from "../../services/api";
import "./AuthPage.css";

function AuthPage({ onLoginSuccess }) {
  const [mode, setMode] = useState("login");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      let result;

      if (mode === "register") {
        result = await registerStudent(formData);
      } else {
        result = await loginStudent({
          email: formData.email,
          password: formData.password,
        });
      }

      await onLoginSuccess(result);

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <div className="auth-container">
      <div className="auth-card">

        <div className="auth-brand">
          <div className="auth-logo">
            <Code2 size={27} />
          </div>

          <h1>SkillForge</h1>
          <p>Build skills. Shape your future.</p>
        </div>

        <div className="auth-heading">
          <h2>
            {isRegister
              ? "Create your account"
              : "Welcome back!"}
          </h2>

          <p>
            {isRegister
              ? "Start your career development journey."
              : "Login to continue your journey."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {isRegister && (
            <div className="auth-field">
              <label>Full Name</label>

              <div className="auth-input">
                <User size={18} />

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Email Address</label>

            <div className="auth-input">
              <Mail size={18} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Password</label>

            <div className="auth-input">
              <Lock size={18} />

              <input
                type="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}

            {!loading && <ArrowRight size={18} />}
          </button>

        </form>

        <div className="auth-switch">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={() => {
              setMode(isRegister ? "login" : "register");
              setError("");
            }}
          >
            {isRegister ? "Login" : "Register"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default AuthPage;
