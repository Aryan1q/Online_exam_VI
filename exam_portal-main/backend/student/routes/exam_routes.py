from flask import Blueprint, request, jsonify
from shared.services.service import exam_service  # Import your service layer

exam_bp = Blueprint('exam_bp', __name__)


# 1️⃣ Register Student
@exam_bp.route('/student/register', methods=['POST'])
def register_student():
    data = request.get_json()

    required_fields = ['first_name', 'roll_number', 'email_id', 'password_hash']
    if not all(field in data for field in required_fields):
        return jsonify({"error": "Missing required fields"}), 400

    new_student = exam_service.create_student(
        data['first_name'],
        data['roll_number'],
        data['email_id'],
        data['password_hash']
    )

    if not new_student:
        return jsonify({"error": "Student already exists"}), 400

    return jsonify({
        "message": "Student registered successfully",
        "student": {
            "first_name": new_student.first_name,
            "roll_number": new_student.roll_number,
            "email_id": new_student.email_id
        }
    }), 201



# 2️⃣ Login Student

@exam_bp.route('/student/login', methods=['POST'])
def login_student():
    data = request.get_json()

    if 'email_id' not in data or 'password_hash' not in data:
        return jsonify({"error": "Email and password are required"}), 400

    std = exam_service.verify_student(data['email_id'], data['password_hash'])
    if not std:
        return jsonify({"error": "Invalid email or password"}), 401

    return jsonify({
        "message": "Login successful",
        "student": {
            "first_name": std.first_name,
            "roll_number": std.roll_number,
            "email_id": std.email_id
        }
    }), 200



# 3️⃣ Get All Students
@exam_bp.route('/students', methods=['GET'])
def get_all_students():
    students = exam_service.get_all_students()
    students_list = [{
        "first_name": s.first_name,
        "roll_number": s.roll_number,
        "email_id": s.email_id
    } for s in students]

    return jsonify(students_list), 200


# 4️⃣ Get Student by Roll Number
@exam_bp.route('/student/<roll_number>', methods=['GET'])
def get_student_by_roll(roll_number):
    student_data = exam_service.get_student_by_roll_num(roll_number)
    if not student_data:
        return jsonify({"error": "Student not found"}), 404

    return jsonify({
        "first_name": student_data.first_name,
        "roll_number": student_data.roll_number,
        "email_id": student_data.email_id
    }), 200


# 5️⃣ Calculate Result
@exam_bp.route('/exam/result', methods=['POST'])
def calculate_exam_result():
    data = request.get_json()

    if 'roll_number' not in data or 'exam_id' not in data:
        return jsonify({"error": "roll_number and exam_id are required"}), 400

    result = exam_service.calculate_result(data['roll_number'], data['exam_id'])

    if "error" in result:
        return jsonify(result), 400

    return jsonify({
        "message": "Result calculated successfully",
        "data": result
    }), 200

@exam_bp.route('/exam/submit', methods = ['post'])
def submit():
    data = request.get_json()
    if 'roll_number' not in data or 'exam_id' not in data:
        return jsonify({"error": "rollnumber and examid are not present"}), 400   
    answer = exam_service.save_student_answers(data.get('roll_number'), data.get('exam_id'), data.get('question_id'), data.get('options_selected'), data.get('theoretical_answer'), data.get('question_type'))
    if "error" in answer:
        return jsonify({"error": answer }), 400  
                                        
    return jsonify({"message": "answers submited successfully", 'data': answer}), 200
                                        