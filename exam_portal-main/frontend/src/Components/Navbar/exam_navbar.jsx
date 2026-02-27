import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./exam_navbar.css";

const ExamNavbar = () => {
  const [activeItem, setActiveItem] = useState("home");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loggedIn = localStorage.getItem("loggedIn") === "true";
    setIsLoggedIn(loggedIn);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("loggedIn");
    setIsLoggedIn(false);

    if ("speechSynthesis" in window) {
      const msg = new SpeechSynthesisUtterance("You have been logged out");
      speechSynthesis.speak(msg);
    }

    navigate("/login");
  };

  return (
    <nav
      className="exam-navbar"
      aria-label="Main Navigation"
      tabIndex={-1}
      onKeyDown={(e) => e.preventDefault()}
    >
      <div className="exam-nav-logo">
        <h1 aria-label="Exam Portal">Exam Portal</h1>
      </div>

      <ul className="exam-nav-menu" aria-hidden="true">
        <li className={activeItem === "home" ? "active" : ""}>
          <Link
            id="home-link"
            to="/home"
            onClick={() => setActiveItem("home")}
            tabIndex={-1}
          >
            Home
          </Link>
        </li>

        <li className={activeItem === "upload" ? "active" : ""}>
          <Link
            id="upload-link"
            to="/upload"
            onClick={() => setActiveItem("upload")}
            tabIndex={-1}
          >
            Upload Paper
          </Link>
        </li>

        <li className={activeItem === "exam" ? "active" : ""}>
          <Link
            id="exam-link"
            to="/exam"
            onClick={() => setActiveItem("exam")}
            tabIndex={-1}
          >
            Take Exam
          </Link>
        </li>

        <li className={activeItem === "results" ? "active" : ""}>
          <Link
            id="results-link"
            to="/results"
            onClick={() => setActiveItem("results")}
            tabIndex={-1}
          >
            Results
          </Link>
        </li>

        <li>
          {isLoggedIn ? (
            <button
              className="logout-btn"
              onClick={handleLogout}
              tabIndex={-1}
              aria-label="Logout"
            >
              Logout
            </button>
          ) : (
            <Link
              id="login-link"
              to="/login"
              onClick={() => setActiveItem("login")}
              tabIndex={-1}
            >
              <button className="login_btn" tabIndex={-1}>
                Login
              </button>
            </Link>
          )}
        </li>
      </ul>
    </nav>
  );
};

export default ExamNavbar;
