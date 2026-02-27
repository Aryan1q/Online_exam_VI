class exam_views:
    
    @staticmethod
    def render_student(student):
        """Serializes a single student object for a safe API response."""
        return {
            "roll_number": student.roll_number,
            "first_name": student.first_name,
            "email_id": student.email_id,
            # ⚠️ Security Fix: Removed 'password_hash' and other sensitive data.
            # Only include necessary, non-sensitive data for public view.
        }

    @staticmethod
    def render_student_list(students):
        """Serializes a list of student objects."""
        return [
            exam_views.render_student(student) for student in students
        ]

    @staticmethod 
    def render_success(message, roll_number=None):
        """Creates a standardized success response body."""
        response = {"message": message, "status": "success"}
        if roll_number:
            response["roll_number"] = roll_number
        return response
    
    @staticmethod 
    def render_error(message, status_code=400):
        """Creates a standardized error response body."""
        return {"error": message, "status_code": status_code, "status": "error"}class exam_views:
    
    @staticmethod
    def render_student(student):
        return {
            "roll_number": student.roll_number,
            "first_name": student.first_name,
            "email_id": student.email_id,
        }

    @staticmethod
    def render_student_list(students):
        return [
            exam_views.render_student(student) for student in students
        ]

    @staticmethod 
    def render_success(message, roll_number=None):
        response = {"message": message, "status": "success"}
        if roll_number:
            response["roll_number"] = roll_number
        return response
    
    @staticmethod 
    def render_error(message, status_code=400):
        return {"error": message, "status_code": status_code, "status": "error"}