from shared.utils.db_utils import db
from shared.models.student_model import students
from shared.models.question_model import questions
from shared.models.exam_model import exam

class result(db.Model):
        __tablename__ = "result"

        result_id = db.Column(db.Integer, primary_key = True)
        roll_number = db.Column(db.String(50), db.ForeignKey('students.roll_number'), nullable = False)
        exam_id = db.Column(db.Integer, db.ForeignKey('exam.exam_id'), nullable = False)
        score = db.Column(db.Integer, nullable = False)
        final_score = db.Column(db.Integer, nullable = False)
