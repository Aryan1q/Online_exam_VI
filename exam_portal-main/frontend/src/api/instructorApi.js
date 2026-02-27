import axios from "axios";

// Base URL (adjust if backend runs elsewhere)
const API_BASE_URL = "http://127.0.0.1:5000";

// Helper for full URL
const route = (path) => `${API_BASE_URL}${path}`;

/* =========================================================================
   1️⃣ REGISTER INSTRUCTOR
   ------------------------------------------------------------------------- */
export const registerInstructor = async (name, email, password) => {
  try {
    const response = await axios.post(route("/instructor/register"), {
      instructor_name: name,
      instructor_email_id: email,
      password_hash: password, // ✅ backend expects "password_hash"
    });
    return response.data;
  } catch (error) {
    return error.response?.data || { message: "Registration failed" };
  }
};

/* =========================================================================
   2️⃣ LOGIN INSTRUCTOR
   ------------------------------------------------------------------------- */
export const loginInstructor = async (email, password) => {
  try {
    const response = await axios.post(route("/instructor/login"), {
      instructor_email_id: email,
      password_hash: password, // ✅ must match backend key
    });
    return response.data;
  } catch (error) {
    return error.response?.data || { message: "Login failed" };
  }
};

/* =========================================================================
   3️⃣ UPLOAD QUESTIONS (Excel File Upload)
   ------------------------------------------------------------------------- */
export const uploadQuestions = async (file) => {
  try {
    if (!file) throw new Error("No file provided");

    const formData = new FormData();
    formData.append("file", file); // ✅ Flask expects 'file'

    const response = await axios.post(route("/instructor/upload_questions"), formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
  } catch (error) {
    return error.response?.data || { message: "Error uploading questions" };
  }
};

/* =========================================================================
   4️⃣ GET ALL RESULTS
   ------------------------------------------------------------------------- */
export const getAllResults = async () => {
  try {
    const response = await axios.get(route("/instructor/results"));
    return response.data.results || [];
  } catch (error) {
    return error.response?.data || { message: "Error fetching results" };
  }
};

/* =========================================================================
   5️⃣ GET RESULT BY ROLL NUMBER
   ------------------------------------------------------------------------- */
export const getResultByRoll = async (rollNumber) => {
  try {
    const response = await axios.get(route(`/instructor/result/${rollNumber}`));
    return response.data;
  } catch (error) {
    return error.response?.data || { message: "Error fetching student result" };
  }
};

/* =========================================================================
   6️⃣ GET QUESTION BY ID
   ------------------------------------------------------------------------- */
export const getQuestionById = async (question_id) => {
  try {
    const response = await axios.get(route(`/instructor/question/${question_id}`));
    return response.data.question || null;
  } catch (error) {
    return error.response?.data || { message: "Error fetching question data" };
  }
};

/* =========================================================================
   7️⃣ GET ALL QUESTIONS
   ------------------------------------------------------------------------- */
export const getAllQuestions = async () => {
  try {
    const response = await axios.get(route("/instructor/get_all_questions"));
    return response.data.questions || [];
  } catch (error) {
    console.error("Error fetching all questions:", error);
    return [];
  }
};

/* =========================================================================
   8️⃣ CREATE EXAM
   ------------------------------------------------------------------------- */
export const createExam = async (examData) => {
  try {
    const response = await axios.post(route("/create_exam"), examData);
    return response.data;
  } catch (error) {
    return error.response?.data || { message: "Exam creation failed" };
  }
};
