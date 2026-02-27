from shared.services.service import exam_service
from student.views.student_views import exam_views

class StudentController:
    """Controller that coordinates student services and view rendering."""

    @staticmethod
    def register_student(data):
        required = ['first_name','roll_number','email_id','password']
        if not all(field in data for field in required):
            return exam_views.render_error('Missing required fields', 400), 400
        student = exam_service.create_student(data.get('first_name'), data.get('roll_number'), data.get('email_id'), data.get('password'))
        if student is None:
            return exam_views.render_error('Student or roll number already exists', 409), 409
        payload = exam_views.render_success('Student created')
        payload['student_id'] = getattr(student, 'id', None)
        return payload, 201

    @staticmethod
    def login_student(data):
        roll = data.get('roll_number')
        password = data.get('password')
        if not (roll and password):
            return exam_views.render_error('Missing credentials', 400), 400
        stu = exam_service.get_student_by_roll_num(roll)
        if not stu or not exam_service.verify_password(stu, password):
            return exam_views.render_error('Login failed', 401), 401
        token = exam_service.generate_token(stu)
        payload = exam_views.render_success('Login successful')
        payload['token'] = token
        return payload, 200

    @staticmethod
    def submit_answers(roll_number, exam_id, question_id, options_selected, theoretical_answer, question_type):
        res = exam_service.save_student_answers(roll_number, exam_id, question_id, options_selected, theoretical_answer, question_type)
        if isinstance(res, dict) and res.get('error'):
            return exam_views.render_error(res.get('error'), 400), 400
        payload = exam_views.render_success('Answers submitted')
        payload['result_id'] = getattr(res, 'id', None)
        return payload, 200

    @staticmethod
    def calculate_result(data):
        roll_number = data.get('roll_number')
        exam_id = data.get('exam_id')
        if not (roll_number and exam_id):
            return exam_views.render_error('roll_number and exam_id are required', 400), 400
        result = exam_service.calculate_result(roll_number, exam_id)
        if isinstance(result, dict) and result.get('error'):
            return exam_views.render_error(result.get('error'), 400), 400
        return {'message': 'Result calculated successfully', 'data': result}, 200