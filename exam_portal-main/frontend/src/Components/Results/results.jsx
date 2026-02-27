import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./results.css";
import { getResultByRoll } from "../../api/instructorApi"; // ✅ import backend call

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const rollNumber = location.state?.rollNumber || "STU001";

  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(10);
  const [loading, setLoading] = useState(true);

  const speak = (text) => {
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.lang = "en-US";
    synth.speak(utterance);
  };

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await getResultByRoll(rollNumber);
        if (res.score !== undefined) {
          setScore(res.score);
          speak(`Your score is ${res.score}.`);
        } else {
          speak(res.message || "Could not fetch your results.");
        }
      } catch (error) {
        console.error("Error fetching results:", error);
        speak("Error fetching your results from the server.");
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [rollNumber]);

  const handleRetake = () => {
    speak("Restarting the exam. Please wait.");
    navigate("/exam");
  };

  const handleHome = () => {
    speak("Returning to home page.");
    navigate("/");
  };

  if (loading) return <p>Loading your results...</p>;

  return (
    <div className="results-container">
      <h1 className="results-title">Exam Results</h1>

      <div className="results-card">
        <h2 tabIndex="0" className="score-display">
          Your Score: {score} / {total}
        </h2>

        <p
          className="result-message"
          tabIndex="0"
          onFocus={() =>
            speak(
              score / total >= 0.5
                ? "You passed the exam. Well done!"
                : "You did not pass. Please try again."
            )
          }
        >
          {score / total >= 0.5
            ? "🎉 You passed the exam!"
            : "💪 Keep trying! You can improve next time."}
        </p>

        <div className="results-buttons">
          <button
            className="result-btn"
            onClick={handleRetake}
            onFocus={() => speak("Retake the exam")}
          >
            Retake Exam
          </button>

          <button
            className="result-btn secondary"
            onClick={handleHome}
            onFocus={() => speak("Go back to home page")}
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;
