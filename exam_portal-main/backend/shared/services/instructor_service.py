from shared.utils.db_utils import db
from shared.models.instructor_model import instructor
from shared.models.question_model import questions
from werkzeug.security import generate_password_hash, check_password_hash
from shared.models.student_score_model import result 
from shared.models.exam_model import exam
import numpy as np
import pandas as pd
import tempfile

class instructor_service:
    @staticmethod
    def create_instructor(instructor_name, instructor_email_id, password):
        if instructor.query.filter_by(instructor_email_id=instructor_email_id).first():
            return None
        hashed_password = generate_password_hash(password)
        new_instructor = instructor(
            instructor_name=instructor_name,
            instructor_email_id=instructor_email_id,
            password=hashed_password
        )
        db.session.add(new_instructor)
        db.session.commit()
        return new_instructor

    @staticmethod
    def verify_instructor(instructor_email_id, password):
        instructor_record = instructor.query.filter_by(instructor_email_id=instructor_email_id).first()
        if instructor_record and check_password_hash(instructor_record.password_hash, password):
            return instructor_record
        return None

    @staticmethod
    def store_questions(file):
            """Reads Excel file, cleans NaN/empty values, and stores questions safely."""
            try:
                # Save the uploaded file temporarily
                with tempfile.NamedTemporaryFile(delete=False) as tmp:
                    file.save(tmp.name)
                    df = pd.read_excel(tmp.name)

                # ✅ Replace NaN, NaT, and empty strings with None
                df = df.replace({np.nan: None, pd.NA: None, "": None})
            except Exception as e:
                return False, f"Error reading Excel file: {e}", []

            try:
                questions_list = []
                for _, row in df.iterrows():
                    q = questions(
                        question_number=row.get("question_number"),
                        question_text=row.get("question_text"),
                        option_A=row.get("option_A"),
                        option_B=row.get("option_B"),
                        option_C=row.get("option_C"),
                        option_D=row.get("option_D"),
                        correct_options=row.get("correct_options"),
                        marks_per_question=row.get("marks_per_question"),
                        question_type=row.get("question_type"),
                        audio_path=row.get("audio_path") or None  # ✅ Ensures no NaN sneaks in
                    )
                    db.session.add(q)
                    questions_list.append({
                        "question_number": row.get("question_number"),
                        "question_text": row.get("question_text"),
                        "correct_options": row.get("correct_options")
                    })

                db.session.commit()
                return True, f"Successfully stored {len(df)} questions.", questions_list

            except Exception as e:
                db.session.rollback()
                return False, f"Database error during question storage: {e}", []

    @staticmethod
    def show_result_by_roll_num(roll_number):
        student_result = result.query.filter_by(roll_number=roll_number).first()
        if student_result:
            return student_result.final_score
        else:
            return "Student not found", 404

    @staticmethod
    def show_result():
        all_results = result.query.all()
        if not all_results:
            return []
        return [res.final_score for res in all_results]

    @staticmethod
    def get_question_data(question_id: int):
        question_record = questions.query.get(question_id)
        if question_record:
            options_dict = {
                'A': question_record.option_A,
                'B': question_record.option_B,
                'C': question_record.option_C,
                'D': question_record.option_D
            }
            return {
                'id': question_record.question_id,
                'question_number': question_record.question_number,
                'question_text': question_record.question_text,
                'options': options_dict,
                'correct_options': question_record.correct_options,
                'marks_per_question': question_record.marks_per_question,
                'question_type': question_record.question_type,
                'audio_path': question_record.audio_path
            }
        return None
