import json
from shared.models.student_model import students
from shared.models.exam_model import exam
from shared.models.question_model import questions
from shared.utils.db_utils import db
from shared.models.student_score_model import result # Assuming 'result' is the model for student scores/answers
from werkzeug.security import generate_password_hash, check_password_hash
from shared.models.questions_answered_model import questions_answered
from typing import Dict, Any

class exam_service:

    @staticmethod
    def create_student(first_name: str, roll_number: str, email_id: str, password: str):
        if students.query.filter_by(email_id=email_id).first() or \
           students.query.filter_by(roll_number=roll_number).first():
            return None 

        hashed_password = generate_password_hash(password)
        new_student = students(
            first_name=first_name,
            roll_number=roll_number,
            email_id=email_id,
            password_hash=hashed_password
        )
        db.session.add(new_student)
        db.session.commit() 
        return new_student

    @staticmethod
    def verify_student(email_id: str, password: str): 
        std = students.query.filter_by(email_id=email_id).first()
        if std and check_password_hash(std.password_hash, password):
            return std
        return None 

    @staticmethod
    def get_all_students():
        return students.query.all()

    @staticmethod
    def get_student_by_roll_num(roll_number: str):
        """Returns a single student by roll number."""
        return students.query.filter_by(roll_number=roll_number).first()

    # ---
    

    @staticmethod
    #def calculate_result(roll_number: str, exam_id: int):
        
        #student_result = result.query.filter_by(
            #roll_number=roll_number,
            #exam_id=exam_id
        #).first()
        
        #if not student_result:
            #return {"error": "Student result not found for this exam."}

        
        #try:
             
    
            #student_answers: Dict[str, Any] = json.loads(student_result.student_answers_json)
        #except (json.JSONDecodeError, AttributeError):
            #return {"error": "Invalid or missing JSON for student answers."}

        
        #exam_questions = questions.query.filter_by(exam_id=exam_id).all()
        
        #if not exam_questions:
    #return {"error": "Questions not found for this exam."}

        
        #correct_options = {str(q.question_id): q.correct_options for q in exam_questions}

        #score = 0.0 # Use float for score to handle decimal deductions
        #total_questions = len(correct_options)
        
        
        #for q_id, student_answer in student_answers.items():
            #if q_id in correct_options:
                #correct_answer = correct_options[q_id]
                
                
                # calling the check_answer method from the questions model,
                # passing the student's answer and the correct answer.
                #if questions.check_answer(student_answer, correct_answer):
                    #score += 1.0
                #else:
                    
                    #score -= 0.25 
        
        
        #if score < 0:
            #score = 0.0

    @staticmethod
    def calculate_result(roll_number, exam_id):
        
        student_result = result.query.filter_by(
            roll_number=roll_number,
            exam_id=exam_id
        ).first()
        
        if not student_result:
            return {"error": "Student result not found for this exam."}

        
        try:
            student_answers: Dict[str, Any] = json.loads(student_result.student_answers_json)
        except (json.JSONDecodeError, AttributeError):
            return {"error": "Invalid or missing JSON for student answers."}

        
    
        exam_questions = questions.query.filter_by(exam_id=exam_id).all()
        
        if not exam_questions:
            return {"error": "Questions not found for this exam."}

        
        question_details = {
            str(q.question_id): {
                "type": q.question_type,
                "correct_option": q.correct_options,
                "theoretical_answer": q.theoretical_answer # **NEW: For descriptive answers**
            }
            for q in exam_questions
        }

        score = 0.0 # float for score to handle decimal deductions
        total_questions = len(question_details)
        questions_pending_review = 0 #**To track descriptive questions**
        
        
        for q_id, student_answer in student_answers.items():
            if q_id in question_details:
                details = question_details[q_id]
                
                if details["type"] == 'objective': # Only score objective questions automatically
                    
                    #correct_answer = details["correct_option"]
                    
                    # calling the check_answer method from the questions model
                    if questions.check_answer(student_answer):
                        score += 1.0
                    else:
                        score -= 0.25 # negative marking for incorrect objective answers
                        
                elif details["type"] == 'descriptive': # Handle descriptive questions
                    
            
                    questions_pending_review += 1
                    
                                
                    # student_descriptive_answer = student_answer 
                    # correct_theoretical_answer = details["theoretical_answer"]
                    pass 
        
        
        if score < 0:
            score = 0.0

        
        student_result.final_score = score
        db.session.commit()
        
        return {
            "roll_number": roll_number,
            "exam_id": exam_id,
            "score": score,
            "total_questions": total_questions,
            "questions_pending_review": questions_pending_review         
        }
        
        
    @staticmethod
    def save_student_answers(roll_number: str, exam_id: int, question_id: int, options_selected: Dict[str, Any]):
               
        options_json_string = json.dumps(options_selected)
        
        new_record = questions_answered(
            roll_number=roll_number, 
            exam_id=exam_id, 
            question_id=question_id, 
            student_answers_json=options_json_string
        )
        
        try:
            db.session.add(new_record)
            db.session.commit() 
            return {"message": "Student answers saved successfully."}
        except Exception as e:
            db.session.rollback() 
            
            return {"error": f"Failed to save student answers: {str(e)}"}