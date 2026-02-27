// src/components/Exams/QuestionCard.jsx
import React from "react";
import AudioPlayer from "./audio";

const QuestionCard = ({ question, index, speak }) => {
  return (
    <div className="p-6 bg-gray-900 text-white rounded-2xl shadow-lg max-w-xl mx-auto mt-8">
      <h2 className="text-xl font-bold mb-3">
        Question {index + 1}: {question.question}
      </h2>

      {question.image_path && (
        <div className="my-3">
          <img
            src={question.image_path}
            alt="Question illustration"
            className="rounded-xl shadow-md max-h-64 mx-auto"
          />
        </div>
      )}

      {question.audio_path && (
        <AudioPlayer src={question.audio_path} speak={speak} />
      )}

      <div className="mt-4 flex flex-col gap-3">
        {question.options.map((opt, i) => (
          <button
            key={i}
            className="bg-gray-700 hover:bg-yellow-600 text-white py-2 rounded-lg transition"
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;
