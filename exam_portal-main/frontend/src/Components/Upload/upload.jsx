import React, { useState } from "react";
import "./upload.css";
import { uploadQuestions } from "../../api/instructorApi";

const speak = (text) => {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
};

const UploadExcel = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploadedQuestions, setUploadedQuestions] = useState([]); // ✅ new state

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) {
      speak("No file selected");
      setMessage("Please select a file to upload.");
      return;
    }

    setFileName(file.name);
    speak(`Uploading file ${file.name}. Please wait.`);
    setLoading(true);
    setMessage("Uploading... Please wait ⏳");

    try {
      // ✅ call backend
      const res = await uploadQuestions(file);

      console.log("Response from backend:", res);

      if (res?.message) speak(res.message);
      else speak("Upload complete.");

      // ✅ show message in UI
      setMessage(`✅ ${res?.message || "Upload successful!"}`);

      // ✅ check if backend sent questions
      if (res?.questions && Array.isArray(res.questions)) {
        setUploadedQuestions(res.questions);

        // ✅ store in localStorage for exam screen
        localStorage.setItem("uploadedQuestions", JSON.stringify(res.questions));

        console.log("✅ Questions saved locally:", res.questions);
        speak("Questions have been successfully uploaded and saved.");
      } else {
        console.warn("⚠️ No questions returned from backend.");
        speak("Upload completed but no questions were returned.");
      }
    } catch (error) {
      console.error("Upload error:", error);
      speak("Failed to upload file to the server.");
      setMessage("❌ Failed to upload file to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-container">
      <h2>📘 Upload Question File</h2>
      <p className="upload-hint">
        Please upload an Excel (.xlsx or .xls) file containing your question set.
      </p>

      <label htmlFor="fileInput" className="file-label">
        {fileName ? `Selected: ${fileName}` : "Choose File"}
      </label>

      <input
        id="fileInput"
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        disabled={loading}
      />

      {loading ? (
        <p className="upload-status">⏳ Uploading... Please wait.</p>
      ) : (
        message && <p className="upload-status">{message}</p>
      )}

      {/* ✅ show a preview of uploaded questions */}
      {uploadedQuestions.length > 0 && (
        <div className="question-preview">
          <h3>📄 Uploaded Questions:</h3>
          <ul>
            {uploadedQuestions.slice(0, 5).map((q, index) => (
              <li key={index}>
                <strong>Q{index + 1}:</strong> {q.question_text || q.Question || "No text found"}
              </li>
            ))}
          </ul>
          {uploadedQuestions.length > 5 && (
            <p>...and {uploadedQuestions.length - 5} more</p>
          )}
        </div>
      )}
    </div>
  );
};

export default UploadExcel;
