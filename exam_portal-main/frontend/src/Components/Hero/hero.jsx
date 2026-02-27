import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./hero.css";

const Hero = () => {
  const navigate = useNavigate();

  const speak = (text) => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.lang = "en-US";
    synth.speak(utter);
  };

  useEffect(() => {
    const message =
      "Welcome to Exam Portal — an accessible platform for visually impaired students. " +
      "Instructors can upload question papers using the navigation bar above.";
    speak(message);
  }, []);

  const handleStartExam = async () => {
    speak("Checking connection. Please wait.");

    try {
      const res = await fetch("http://127.0.0.1:5000/");
      if (res.ok) {
        speak("Connection successful. Starting the exam.");
        navigate("/exam");
      } else {
        speak("Unable to reach the exam server. Please contact your instructor.");
      }
    } catch (error) {
      console.error("Backend not reachable:", error);
      speak("Exam server is offline. Please try again later.");
    }
  };

  return (
    <div className="hero" role="main" aria-label="Zariyah Exam Portal">
      <div className="hero-content">
        <h1 tabIndex="0" className="hero-title">
          Welcome to <span>Zariyah Exam Portal</span>
        </h1>

        <p tabIndex="0" className="hero-description">
          Empowering visually impaired students to take exams independently.
          The system reads questions aloud, explains images, and records answers —
          ensuring accessibility for every learner.
        </p>

        <button
          className="hero-button"
          onClick={handleStartExam}
          onFocus={() => speak("Start your exam")}
          aria-label="Start your exam"
        >
          Start Exam
        </button>
      </div>
    </div>
  );
};

export default Hero;
