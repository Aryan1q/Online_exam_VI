from shared.utils.db_utils import db
from shared.models.question_model import questions
from shared.models.student_model import students
from shared.models.exam_model import exam

class questions_answered(db.Model):
    __tablename__ = "questions_answered"

    questions_answered_id = db.Column(db.Integer, primary_key = True)
    roll_number = db.Column(db.String(50), db.ForeignKey('students.roll_number'), nullable = False)
    exam_id = db.Column(db.Integer, db.ForeignKey('exam.exam_id'), nullable = False)
    question_id = db.Column(db.Integer, db.ForeignKey('questions.question_id'), nullable = False)
    student_answers_json = db.Column(db.JSON, nullable = True)
theoretical_answer = db.Column(db.Text, nullable = True)
