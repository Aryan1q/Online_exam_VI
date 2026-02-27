import React, { useState, useEffect, useRef } from "react";
import "./exams.css";
import AudioPlayer from "./audio";
import QuestionCard from "./QuestionCard";
import { getAllQuestions } from "../../api/instructorApi";

const Exam = () => {
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [theoryAnswer, setTheoryAnswer] = useState("");
  const [examStarted, setExamStarted] = useState(false);
  const [lastSpoken, setLastSpoken] = useState("");

  const textareaRef = useRef(null);
  const startButtonRef = useRef(null);

  const speak = (text) => {
    if (!text) return;
    const synth = window.speechSynthesis;
    if (synth.speaking) synth.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    utter.pitch = 1;
    utter.lang = "en-US";
    synth.speak(utter);
    setLastSpoken(text);
  };

  // Fetch questions on mount
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const fetched = await getAllQuestions();
        if (!fetched || fetched.length === 0) {
          speak("No questions available from the server.");
        } else {
          setQuestions(fetched);
          localStorage.setItem("uploadedQuestions", JSON.stringify(fetched));
          speak(`Fetched ${fetched.length} questions successfully.`);
        }
      } catch (error) {
        console.error(error);
        speak("Failed to fetch questions from server.");
      }
    };
    fetchQuestions();
  }, []);

  // Focus start button on mount
  useEffect(() => {
    startButtonRef.current?.focus();
  }, []);

  // Speak current question whenever it changes
  useEffect(() => {
    if (!examStarted || showResults) return;
    const currentQ = questions[currentQuestion];
    if (!currentQ) return;

    const questionText = currentQ.question_text || currentQ.question || "Question text missing";

    let text = `Question ${currentQuestion + 1}: ${questionText}. `;
    if (currentQ.options?.length > 0) {
      currentQ.options.forEach((opt, i) => {
        text += `Option ${i + 1}: ${opt}. `;
      });
    } else {
      text += "This is a theory question. Please type your answer.";
    }

    speak(text);
  }, [currentQuestion, examStarted, showResults, questions]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      const currentQ = questions[currentQuestion];
      const hasOptions = currentQ?.options?.length > 0;

      if (!examStarted || showResults) return;
      if (document.activeElement === textareaRef.current) return;

      switch (key) {
        case "i":
          lastSpoken ? speak(lastSpoken) : speak("No previous message to repeat.");
          break;

        case "q":
          if (!currentQ) return;
          const questionText = currentQ.question_text || currentQ.question || "Question text missing";
          let text = `Question ${currentQuestion + 1}: ${questionText}. `;
          if (hasOptions) currentQ.options.forEach((opt, i) => (text += `Option ${i + 1}: ${opt}. `));
          else text += "This is a theory question. Please type your answer.";
          speak(text);
          break;

        case "enter":
          if (hasOptions) {
            setSelectedOptions((prev) => {
              const alreadySelected = prev.includes(selectedOption);
              const updated = alreadySelected
                ? prev.filter((i) => i !== selectedOption)
                : [...prev, selectedOption];
              speak(
                alreadySelected
                  ? `Deselected option ${selectedOption + 1}: ${currentQ.options[selectedOption]}`
                  : `Selected option ${selectedOption + 1}: ${currentQ.options[selectedOption]}`
              );
              return updated;
            });
          } else if (!examStarted) {
            setExamStarted(true);
            speak("Exam started. Here is your first question.");
          }
          break;

        case "arrowdown":
          if (hasOptions) {
            e.preventDefault();
            setSelectedOption((prev) => {
              const next = prev === currentQ.options.length - 1 ? 0 : prev + 1;
              speak(`Option ${next + 1}: ${currentQ.options[next]}`);
              return next;
            });
          }
          break;

        case "arrowup":
          if (hasOptions) {
            e.preventDefault();
            setSelectedOption((prev) => {
              const next = prev === 0 ? currentQ.options.length - 1 : prev - 1;
              speak(`Option ${next + 1}: ${currentQ.options[next]}`);
              return next;
            });
          }
          break;

        case "arrowleft":
          e.preventDefault();
          handlePreviousQuestion();
          break;

        case " ":
          e.preventDefault();
          if (hasOptions) {
            if (selectedOptions.length > 0) {
              const chosenList = selectedOptions.map((i) => currentQ.options[i]).join(", ");
              speak(`You selected: ${chosenList}`);
            } else {
              speak("No options selected");
            }
          }
          handleNextQuestion();
          break;

        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [examStarted, currentQuestion, selectedOption, selectedOptions, showResults, questions, lastSpoken]);
  const instructions = `
    Welcome to the accessible exam interface.
    Press Enter to start the exam
    How to Use this Exam Portal
    Space moves to the next question.
    Left arrow for previous question.
    Up and Down arrows navigate options.
    Enter selects or deselects the highlighted option.
    Escape exits the typing area.
    Press I to repeat the last spoken message.
    Press Q to repeat the question.

  `;

  useEffect(() => {
    if (!examStarted) setTimeout(() => speak(instructions), 800);
  }, [examStarted]);

  // ✅ Question handlers
  const handleAnswerSelection = () => {
    if (answered) {
      speak("You already answered this question. Press space to continue.");
      return;
    }
    const current = questions[currentQuestion];
    if (!current.options?.length) {
      speak("This is a theory question. Please type your answer.");
      return;
    }
    setAnswered(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((p) => p + 1);
      setSelectedOption(0);
      setSelectedOptions([]); // 🧹 clear selections for next question
      setAnswered(false);
      setTheoryAnswer("");
    } else {
      speak(`Exam finished. Your final score is ${score} out of ${questions.length}.`);
      setShowResults(true);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((p) => p - 1);
      setSelectedOption(0);
      setSelectedOptions([]); // 🧹 clear selections when going back
      setAnswered(false);
      setTheoryAnswer("");
    }
  };

  const restartExam = () => {
    setCurrentQuestion(0);
    setSelectedOption(0);
    setSelectedOptions([]);
    setScore(0);
    setShowResults(false);
    setAnswered(false);
    setTheoryAnswer("");
    setExamStarted(false);
    speak("Exam restarted. Press Enter or click to begin.");
    startButtonRef.current?.focus();
  };


  const currentQ = questions[currentQuestion];
  const isTheory = !currentQ?.options?.length;

  // 🧠 Render Interface
  return (
    <div className="exam-container">
      {!examStarted ? (
        <div className="start-screen">
          <h2 className="start-title" tabIndex="0">Welcome to the Exam</h2>
          <button
            ref={startButtonRef}
            className="start-btn"
            onClick={() => {
              setExamStarted(true);
              speak("Exam started. Here is your first question.");
            }}
          >
            Start Exam
          </button>
          <p className="hint-text" tabIndex="0">
            Press <span className="key-hint">Enter</span> to start the exam
          </p>
          <div className="instructions-box" role="region" tabIndex="0">
            <h3 className="instructions-title">📘 How to Use the Exam</h3>
            <ul className="instructions-list">
              <li><span className="key-hint">Space</span> — Next question</li>
              <li><span className="key-hint">←</span> — Previous question</li>
              <li><span className="key-hint">↑</span>/<span className="key-hint">↓</span> — Navigate options</li>
              <li><span className="key-hint">Enter</span> — Select option</li>
              <li><span className="key-hint">Escape</span> — Exit typing area</li>
              <li><span className="key-hint">I</span> — Repeat last message</li>
              <li><span className="key-hint">Q</span> — Repeat the question</li>
            </ul>
          </div>
        </div>
      ) : !showResults ? (
        <>
          <h2 className="question-title">
            Question {currentQuestion + 1} of {questions.length}
          </h2>
          <p className="question-text">{currentQ?.question_text}</p>

{/* ✅ Image + Audio section (only for image-based questions) */}
{currentQ?.image_path && (
  <div className="image-question-section mt-4 text-center">
    <img
      src={currentQ.image_path}
      alt={`Question ${currentQuestion + 1} image`}
      className="max-w-xs mx-auto rounded-xl shadow-md mb-2"
    />

    {/* 🎧 Audio for image-based question */}
    {currentQ.audio_path && (
      <AudioPlayer src={currentQ.audio_path} speak={speak} />
    )}

{questions.length > 0 ? (
        questions.map((q, i) => (
          <QuestionCard key={i} index={i} question={q} speak={speak} />
        ))
      ) : (
        <p>Loading questions...</p>
      )}

  </div>
)}

          {isTheory ? (
            <textarea
              key={currentQ?.id || currentQuestion}
              ref={textareaRef}
              className="theory-box"
              value={theoryAnswer}
              autoFocus
              onChange={(e) => setTheoryAnswer(e.target.value)}
              onFocus={(e) => (e.target.dataset.locked = "true")}
              onBlur={(e) => {
                if (isTheory && e.target.dataset.locked === "true") {
                  setTimeout(() => {
                    if (
                      document.activeElement !== e.target &&
                      e.target.dataset.locked === "true"
                    ) {
                      e.target.focus();
                    }
                  }, 100);
                }
              }}
              onKeyDown={(e) => {
                const key = e.key;
                const textarea = e.target;

                // 🔹 Escape exits typing mode
                if (key === "Escape") {
                  e.preventDefault();
                  textarea.blur();
                  textarea.dataset.locked = "false";
                  speak("Exited typing area");
                  return;
                }
                // 🔹 Announce special keys
                if (key === "CapsLock")
                  return speak(e.getModifierState("CapsLock") ? "Caps Lock on" : "Caps Lock off");
                if (key === "Enter") return speak("New line");
                if (key === "Shift") return speak("Shift");

const getWordAtCaret = (text, pos) => {
    const left = text.slice(0, pos).search(/\S+$/);
    const right = text.slice(pos).search(/\s/);
    if (right === -1) return text.slice(left);
    return text.slice(left, pos + right);
  };

  // Handle Left Arrow
  if (key === "ArrowLeft") {
    setTimeout(() => {
      const newPos = textarea.selectionStart;
      const word = getWordAtCaret(textarea.value, newPos).trim();
      speak(word ? `Left arrow, on word ${word}` : "Left arrow");
    }, 10);
    return;
  }

  // Handle Right Arrow
  if (key === "ArrowRight") {
    setTimeout(() => {
      const newPos = textarea.selectionStart;
      const word = getWordAtCaret(textarea.value, newPos).trim();
      speak(word ? `Right arrow, on word ${word}` : "Right arrow");
    }, 10);
    return;
  }

  // Handle Up Arrow (previous line)
  if (key === "ArrowUp") {
      setTimeout(() => {
      const newPos = textarea.selectionStart;
      const word = getWordAtCaret(textarea.value, newPos).trim();
      speak(word ? `Up arrow, on word ${word}` : "up arrow");
    }, 10);
    return;
  }

  // Handle Down Arrow (next line)
  if (key === "ArrowDown") {
    setTimeout(() => {
      const newPos = textarea.selectionStart;
      const lines = textarea.value.split("\n");
      let cumulative = 0;
      for (let line of lines) {
        if (newPos <= cumulative + line.length) {
          const nextLine = lines[lines.indexOf(line) + 1];
          speak(nextLine ? `Down arrow, line says: ${nextLine}` : "Down arrow, end of text");
          return;
        }
        cumulative += line.length + 1;
      }
    }, 10);
    return;
  }


  // 🔹 Common punctuation dictionary
  const punctuation = {
    ",": "comma",
    ".": "full stop",
    ";": "semicolon",
    ":": "colon",
    "!": "exclamation mark",
    "?": "question mark",
    "'": "apostrophe",
    '"': "inverted comma",
    "-": "hyphen",
    "_": "underscore",
    "(": "round bracket open",
    ")": "round bracket close",
    "[": "square bracket open",
    "]": "square bracket close",
    "{": "curly brace open",
    "}": "curly brace close",
    "/": "slash",
    "\\": "backslash",
    "|": "vertical bar",
    "@": "at the rate",
    "#": "hash",
    "$": "dollar sign",
    "%": "percent",
    "^": "caret",
    "&": "ampersand",
    "*": "asterisk",
    "+": "plus",
    "=": "equals",
    "<": "less than",
    ">": "greater than",
    "~": "tilde",
    "`": "backtick",
  };

  // ------------- 🧹 BACKSPACE logic -------------
if (key === "Backspace") {
  e.preventDefault();

  const textarea = e.target;
  const value = textarea.value;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;

  // Handle text selection deletion
  if (start !== end) {
    const deleted = value.slice(start, end).trim();
    speak(deleted ? `Deleted selection ${deleted}` : "Deleted selection");
    const newText = value.slice(0, start) + value.slice(end);
    setTheoryAnswer(newText);
    requestAnimationFrame(() => textarea.setSelectionRange(start, start));
    return;
  }

  // Nothing to delete
  if (start === 0) {
    speak("Nothing to delete");
    return;
  }

  const charBefore = value.charAt(start - 1);
  const newText = value.slice(0, start - 1) + value.slice(start);

  // --- Detect previous word context ---
  const leftText = value.slice(0, start); // text before caret
  const wordMatch = leftText.match(/([a-zA-Z0-9']+)$/);
  const fullWordBefore = wordMatch ? wordMatch[1] : "";

  // --- 1️⃣ Deleting a space ---
  if (charBefore === " ") {
    const match = value.slice(0, start - 1).match(/(\S+)\s*$/);
    const prevWord = match ? match[1] : "";
    speak(prevWord ? `Remaining word ${prevWord}` : "Deleted space");
  }

  // --- 2️⃣ Deleting punctuation ---
  else if (punctuation[charBefore]) {
    speak(`Deleted ${punctuation[charBefore]}`);
  }

  // --- 3️⃣ Deleting a letter or number ---
  else if (/[a-zA-Z0-9']/.test(charBefore)) {
    // Check if this deletion removes the *last letter of a word*
    const nextChar = value.charAt(start);
    const isWordEnd = nextChar === " " || nextChar === "" || /[.,!?]/.test(nextChar);

    if (isWordEnd && fullWordBefore.length === 1) {
      // single-letter word (like "I" or "a")
      speak(`Deleting word ${fullWordBefore}`);
    } else if (isWordEnd && fullWordBefore.length > 1) {
      // deleting last character of a multi-letter word
      speak(`Deleting word ${fullWordBefore}`);
    } else {
      speak(`Deleted ${charBefore}`);
    }
  }

  // --- 4️⃣ Generic fallback ---
  else {
    speak("Deleted character");
  }

  setTheoryAnswer(newText);
  requestAnimationFrame(() => textarea.setSelectionRange(start - 1, start - 1));
  return;
}

if (key.length === 1) {
  // SPACE — detect the last typed word
  if (key === " ") {
    const text = e.target.value.trim();
    const words = text.split(/\s+/);
    const lastWord = words[words.length - 1];

    if (lastWord) {
      // Speak the word after a short delay to allow the value to update
      setTimeout(() => speak(`${lastWord}`), 100);
    }

    speak("Space");
    return;
  }

  // FULL STOP — announce last sentence
  if (key === ".") {
    const text = e.target.value.trim();
    const match = text.match(/[^.!?]+$/);
    const sentence = match ? match[0].trim() : "";
    if (sentence) setTimeout(() => speak(`Sentence: ${sentence}`), 120);
    speak("Full stop");
    return;
  }

                  if (/[a-zA-Z]/.test(key)) speak(`${key}`);
                  else if (/[0-9]/.test(key)) speak(`${key}`);
                  else if (punctuation[key]) speak(punctuation[key]);
                  else speak(key);
                }
              }}
              rows={10}
            />
          ) : (
            <ul className="options-list">
              {currentQ?.options?.map((opt, i) => (
                <li
                  key={i}
                  className={`option ${selectedOption === i ? "selected" : ""}`}
                  onClick={() => setSelectedOption(i)}
                  tabIndex="-1"
                >
                  {opt}
                </li>
              ))}
            </ul>
          )}

          <p className="instructions">↑↓ navigate | Enter select | Space next | ← back</p>
        </>
      ) : (
        <div className="results">
          <h2>🎉 Exam Complete</h2>
          <p>Your Score: {score} / {questions.length}</p>
          <button className="restart-btn" onClick={restartExam}>Restart Exam</button>
        </div>
      )}
    </div>
  );
};

export default Exam;
