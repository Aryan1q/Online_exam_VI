// src/components/Exams/AudioPlayer.jsx
import React, { useRef, useState } from "react";
import { Play, Pause, RotateCcw, SkipForward, FastForward } from "lucide-react";

const AudioPlayer = ({ src, speak }) => {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play();
      setIsPlaying(true);
      speak?.("Audio playing");
    } else {
      audio.pause();
      setIsPlaying(false);
      speak?.("Audio paused");
    }
  };

  const seek = (seconds, label) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.min(
      Math.max(0, audio.currentTime + seconds),
      audio.duration
    );
    speak?.(label);
  };

  return (
    <div
      className="max-w-md mx-auto mt-4 p-4 rounded-2xl bg-gray-100 shadow-md flex items-center justify-center gap-3"
      role="region"
      aria-label="Audio player controls"
    >
      <audio ref={audioRef} src={src} onEnded={() => setIsPlaying(false)} preload="auto" />

      <button
        onClick={() => seek(-5, "Rewind 5 seconds")}
        aria-label="Rewind 5 seconds"
        className="p-2 bg-white rounded-full shadow hover:bg-gray-200"
      >
        <RotateCcw className="w-6 h-6" />
      </button>

      <button
        onClick={togglePlay}
        aria-label={isPlaying ? "Pause audio" : "Play audio"}
        className="p-3 bg-blue-500 text-white rounded-full shadow hover:bg-blue-600"
      >
        {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
      </button>

      <button
        onClick={() => seek(5, "Forward 5 seconds")}
        aria-label="Forward 5 seconds"
        className="p-2 bg-white rounded-full shadow hover:bg-gray-200"
      >
        <SkipForward className="w-6 h-6" />
      </button>

      <button
        onClick={() => seek(10, "Fast forward 10 seconds")}
        aria-label="Fast forward 10 seconds"
        className="p-2 bg-white rounded-full shadow hover:bg-gray-200"
      >
        <FastForward className="w-6 h-6" />
      </button>
    </div>
  );
};

export default AudioPlayer;
