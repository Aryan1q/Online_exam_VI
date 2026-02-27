from shared.utils.db_utils import db

class students(db.Model):
        __tablename__ = "students"

        first_name = db.Column(db.String(50), nullable=False)
        roll_number = db.Column(db.String(50), primary_key = True)
        email_id = db.Column(db.String(255), unique = True, nullable = False)
        password_hash = db.Column(db.String(255), nullable = False)
