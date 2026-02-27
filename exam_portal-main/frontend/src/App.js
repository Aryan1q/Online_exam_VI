import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import "./App.css";

// Components
import Navbar from "./Components/Navbar/exam_navbar";
import Hero from "./Components/Hero/hero";

// Pages
import UploadPage from "./Components/Upload/upload";
import ExamPage from "./Components/Exams/exams";
import ResultsPage from "./Components/Results/results";
import LoginPage from "./Components/Login/Login"; // ✅ added
import StudentRegistration form "./components/login/login";
function AppLayout() {
  const location = useLocation();

  return (
    <div className="App">
      {/* ✅ Navbar always visible */}
      <Navbar />

      <div className="page-container">
        <Routes>
          {/* ✅ Default route */}
          <Route path="/" element={<Navigate to="/home" replace />} />

          {/* ✅ Main routes */}
          <Route path="/home" element={<Hero />} />
          <Route path="/upload" element={<UploadPage />} />
          <Route path="/exam" element={<ExamPage />} />
          <Route path="/results" element={<ResultsPage />} />

          {/* ✅ New Login route */}
          <Route path="/login" element={<LoginPage />} />

          {/* ✅ Catch-all redirect */}
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
