from shared.utils.db_utils import db

class exam(db.Model):
        __tablename__ = "exam"

        exam_id = db.Column(db.Integer, primary_key = True)
        title = db.Column(db.String(100), unique = True, nullable = False)
        duration = db.Column(db.Integer, nullable = False)
        total_num_questions = db.Column(db.Integer, nullable = False)
        total_marks = db.Column(db.Integer, nullable = False)