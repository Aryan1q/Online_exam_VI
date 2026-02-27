import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./login.css";

const API_BASE_URL = "http://127.0.0.1:5000";

const LoginPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [error, setError] = useState("");

  const speak = (text) => {
    if ("speechSynthesis" in window) {
      const msg = new SpeechSynthesisUtterance(text);
      msg.rate = 1;
      msg.lang = "en-US";
      speechSynthesis.cancel();
      speechSynthesis.speak(msg);
    }
  };

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      speak("Please enter both email and password");
      setError("Please fill in all fields");
      return;
    }

    try {
      const endpoint =
        role === "student"
          ? `${API_BASE_URL}/student/login`
          : `${API_BASE_URL}/instructor/login`;

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email_id: email, instructer_email_id: email, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("userRole", role);
        localStorage.setItem("email", email);

        speak("Login successful. Redirecting to exam page.");
        navigate("/exam");
      } else {
        speak(data.message || data.error || "Login failed. Invalid credentials.");
        setError(data.message || data.error || "Invalid email or password");
      }
    } catch (err) {
      console.error("Login error:", err);
      speak("Error connecting to the server");
      setError("Server connection error");
    }
  };

  return (
    <div className="login">
      <div className="loginsignup-container">
        <h1 tabIndex="0">Login</h1>

        <div className="role-toggle">
          <label>
            <input
              type="radio"
              name="role"
              value="student"
              checked={role === "student"}
              onChange={() => setRole("student")}
            />
            Student
          </label>
          <label>
            <input
              type="radio"
              name="role"
              value="instructor"
              checked={role === "instructor"}
              onChange={() => setRole("instructor")}
            />
            Instructor
          </label>
        </div>

        <div className="loginsignup-fields">
          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-label="Email Address"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label="Password"
          />
        </div>

        {error && (
          <p className="error-message" aria-live="assertive">
            {error}
          </p>
        )}

        <button onClick={handleLogin} aria-label="Continue to exam">
          Continue
        </button>

        <div className="loginsignup-agree">
          <input type="checkbox" id="agree" />
          <p>
            By continuing, I agree to the Terms of Use & Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
