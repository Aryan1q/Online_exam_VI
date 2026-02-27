from shared.utils.db_utils import db
from shared.models.student_model import students
from shared.models.student_score_model import result
from shared.models.exam_model import exam

class instructor(db.Model):
        __tablename__ = 'instructor'

        instructor_id = db.Column(db.Integer, primary_key = True)
        instructor_name = db.Column(db.String(100), nullable = False)
        exam_id = db.Column(db.Integer, db.ForeignKey('exam.exam_id'), nullable = False)
        instructor_email_id = db.Column(db.String(255), unique = True, nullable = False)
        password_hash = db.Column(db.String(255), nullable = False)
