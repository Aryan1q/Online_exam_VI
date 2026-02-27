from shared.services.instructor_service import instructor_service
from instructor.views.instructor_views import InstructorViews

class InstructorController:
    """Controller that coordinates instructor services and view rendering."""

    @staticmethod
    def register_instructor(data):
        name = data.get('instructer_name')
        email = data.get('instructer_email_id')
        password = data.get('password')
        if not (name and email and password):
            return InstructorViews.render_error('Missing required fields', 400), 400
        created = instructor_service.create_instructer(name, email, password)
        if created is None:
            return InstructorViews.render_error('Instructor already exists', 409), 409
        payload = InstructorViews.render_success('Instructor created')
        payload['instructor_id'] = getattr(created, 'id', None)
        return payload, 201

    @staticmethod
    def login_instructor(data):
        email = data.get('instructer_email_id')
        password = data.get('password')
        if not (email and password):
            return InstructorViews.render_error('Missing credentials', 400), 400
        user = instructor_service.get_instructor_by_email(email)
        if not user or not instructor_service.verify_password(user, password):
            return InstructorViews.render_error('Invalid credentials', 401), 401
        token = instructor_service.generate_token(user)
        payload = InstructorViews.render_success('Login successful')
        payload['token'] = token
        return payload, 200

    @staticmethod
    def create_question(data):
        created = instructor_service.create_question(data)
        if not created:
            return InstructorViews.render_error('Could not create question', 400), 400
        payload = InstructorViews.render_success('Question created')
        payload['question_id'] = getattr(created, 'id', None)
        return payload, 201

    @staticmethod
    def upload_questions_from_excel(data):
        xl_path = data.get('xl_file_path') or data.get('file_path')
        exam_id = data.get('exam_id')
        if not xl_path:
            return InstructorViews.render_error('Excel file path required', 400), 400
        ok, msg = instructor_service.upload_questions(xl_path, exam_id)
        if not ok:
            return InstructorViews.render_error(msg, 400), 400
        return InstructorViews.render_success(msg), 200

    @staticmethod
    def get_question(question_id):
        q = instructor_service.get_question_data(question_id)
        if not q:
            return InstructorViews.render_error('Question not found', 404), 404
        return {'question': q}, 200

    @staticmethod
    def grade_submission(data):
        ok, msg, code = instructor_service.grade_submission(data)
        if code is None:
            code = 200 if ok else 400
        if not ok:
            return InstructorViews.render_error(msg or 'Grading failed', code), code
        return InstructorViews.render_success(msg), code

@staticmethod
def create_exam(title, duration, total_num_questions, total_marks):
            new_exam = instructor_service.create_exam(title, duration, total_num_questions, total_marks)
            if not new_exam:
                return InstructorViews.render_error("exam not created"), 404    
            return InstructorViews.render_exam(new_exam), 200  
        
                               