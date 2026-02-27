from shared.utils.db_utils import db
                        
class questions(db.Model):
    __tablename__ = "questions"

    question_id = db.Column(db.Integer, primary_key=True)
    question_number = db.Column(db.Integer, nullable=False)
    question_text = db.Column(db.String(100), nullable=False)
    option_A = db.Column(db.String(100), nullable=False)
    option_B = db.Column(db.String(100), nullable=False)
    option_C = db.Column(db.String(100), nullable=False)
    option_D = db.Column(db.String(100), nullable=False)    
    correct_options = db.Column(db.String(10), nullable=False)
    marks_per_question = db.Column(db.Text, nullable = True)
    question_type = db.Column(db.String(50), nullable = False)
    audio_path = db.Column(db.String(255), nullable = True)

    def __init__(self, question_number, question_text, option_A, option_B, option_C, option_D, correct_options, marks_per_question, question_type, audio_path = None):
        self.question_number = question_number
        self.question_text = question_text
        self.option_A = option_A
        self.option_B = option_B
        self.option_C = option_C
        self.option_D = option_D
        
        self.correct_options = correct_options.upper().replace(' ', '')
        self.marks_per_question = marks_per_question
        self.question_type = question_type
        self.audio_path = audio_path

    @property
    def correct_option_list(self):
        
        return [opt.strip() for opt in self.correct_options.split(',') if opt.strip()]

    @property
    def is_multi_correct(self):
        
        return len(self.correct_option_list) > 1

    def __repr__(self):
        return f"<Question {self.question_id} | Correct: {self.correct_options}>"

    def check_answer(self, user_selection):
        
        correct_set = set(self.correct_option_list)
        user_set = set(user_selection)
        
        return correct_set == user_set

