const API_BASE_URL = "http://127.0.0.1:5000";

export const registerStudent = async (first_name, roll_number, email_id, password) => {
  const res = await fetch(`${API_BASE_URL}/student/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      first_name,
      roll_number,
      email_id,
      password,
    }),
  });
  return res.json();
};

export const loginStudent = async (email_id, password) => {
  const res = await fetch(`${API_BASE_URL}/student/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email_id, password }),
  });
  return res.json();
};

export const getAllStudents = async () => {
  const res = await fetch(`${API_BASE_URL}/students`);
  return res.json();
};

export const getStudentByRoll = async (roll_number) => {
  const res = await fetch(`${API_BASE_URL}/student/${roll_number}`);
  return res.json();
};

export const calculateResult = async (roll_number, exam_id) => {
  const res = await fetch(`${API_BASE_URL}/exam/result`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roll_number, exam_id }),
  });
  return res.json();
};
