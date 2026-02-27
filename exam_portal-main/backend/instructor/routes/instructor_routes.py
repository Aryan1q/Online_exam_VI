from flask import Blueprint, request, jsonify
from shared.services.instructor_service import instructor_service

instructor_bp = Blueprint("instructor_bp", __name__)

# ✅ Route 1: Create Instructor
@instructor_bp.route("/instructor/register", methods=["POST"])
def register_instructor():
    data = request.get_json()

    instructor_name = data.get("instructor_name")
    instructor_email_id = data.get("instructor_email_id")
    password = data.get("password_hash")

    if not all([instructor_name, instructor_email_id, password]):
        return jsonify({"message": "Missing required fields"}), 400

    new_instructor = instructor_service.create_instructor(
        instructor_name, instructor_email_id, password
    )

    if new_instructor:
        return jsonify({"message": "Instructor created successfully"}), 201
    else:
        return jsonify({"message": "Instructor already exists"}), 409


# ✅ Route 2: Verify Instructor Login
@instructor_bp.route("/instructor/login", methods=["POST"])
def login_instructor():
    data = request.get_json()
    instructor_email_id = data.get("instructor_email_id")
    password = data.get("password_hash")

    if not all([instructor_email_id, password]):
        return jsonify({"message": "Email and password required"}), 400

    verified_instructor = instructor_service.verify_instructor(
        instructor_email_id, password
    )

    if verified_instructor:
        return jsonify({"message": "Login successful"}), 200
    else:
        return jsonify({"message": "Invalid credentials"}), 401


# ✅ Route 3: Upload Excel File for Questions
@instructor_bp.route("/instructor/upload_questions", methods=["POST"])
def upload_questions():
    """Handles Excel file upload for questions."""
    try:
        if 'file' not in request.files:
            return jsonify({"message": "No file uploaded"}), 400

        file = request.files['file']
        if file.filename == "":
            return jsonify({"message": "No selected file"}), 400

        # ✅ Pass file object instead of hardcoded path
        success, msg, questions = instructor_service.store_questions(file)

        if success:
            return jsonify({
                "message": msg,
                "questions": questions  # send back inserted/parsed questions
            }), 200
        else:
            return jsonify({"message": msg}), 500

    except Exception as e:
        return jsonify({"message": f"Error processing file: {str(e)}"}), 500


# ✅ Route 4: Show All Results
@instructor_bp.route("/instructor/results", methods=["GET"])
def show_all_results():
    results = instructor_service.show_result()

    if not results:
        return jsonify({"message": "No results found"}), 404

    return jsonify({"results": results}), 200


# ✅ Route 5: Show Result by Roll Number
@instructor_bp.route("/instructor/result/<string:roll_number>", methods=["GET"])
def show_result_by_roll(roll_number):
    student_result = instructor_service.show_result_by_roll_num(roll_number)

    if isinstance(student_result, tuple):  # ("Student not found", 404)
        msg, code = student_result
        return jsonify({"message": msg}), code

    return jsonify({"roll_number": roll_number, "score": student_result}), 200


# ✅ Route 6: Get Question by ID
@instructor_bp.route("/instructor/question/<int:question_id>", methods=["GET"])
def get_question_data(question_id):
    question = instructor_service.get_question_data(question_id)

    if not question:
        return jsonify({"message": "Question not found"}), 404

    return jsonify({"question": question}), 200


# ✅ Route 7: Get All Questions
@instructor_bp.route("/instructor/get_all_questions", methods=["GET"])
def get_all_questions():
    from shared.models.question_model import questions

    try:
        all_qs = questions.query.all()
        data = [
            {
                "question_id": q.question_id,
                "question_number": q.question_number,
                "question_text": q.question_text,
                "options": [q.option_A, q.option_B, q.option_C, q.option_D],
                "correct_options": q.correct_options,
                "marks_per_question": q.marks_per_question,
                "question_type": q.question_type,
                "audio_path": q.audio_path
            }
            for q in all_qs
        ]
        return jsonify({"questions": data, "count": len(data)}), 200
    except Exception as e:
        return jsonify({"message": f"Error fetching questions: {e}"}), 500


# ✅ Route 8: Create Exam
@instructor_bp.route("/create_exam", methods=["POST"])
def create_exam():
    data = request.get_json()

    title = data.get("title")
    duration = data.get("duration")
    total_num_questions = data.get("total_num_questions")
    total_marks = data.get("total_marks")

    if not all([title, duration, total_num_questions, total_marks]):
        return jsonify({"message": "Missing required fields"}), 400

    new_exam = instructor_service.create_exam(
        title, duration, total_num_questions, total_marks
    )

    if new_exam:
        return jsonify({"message": "Exam created successfully"}), 201
    else:
        return jsonify({"message": "Exam creation failed"}), 500
