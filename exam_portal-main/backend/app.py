import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from flask import Flask
from shared.utils.db_utils import db
from shared.utils.db_utils import migrate
from flask_cors import CORS
from student.routes.exam_routes import exam_bp
from instructor.routes.instructor_routes import instructor_bp

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:Aryan1qaz!@localhost/online_exam_db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

app.register_blueprint(exam_bp)
app.register_blueprint(instructor_bp)


CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

db.init_app(app)
migrate.init_app(app, db)

from shared.models import student_model
from shared.models import instructor_model
from shared.models import exam_model
from shared.models import question_model
from shared.models import questions_answered_model
from shared.models import student_score_model


if __name__ == '__main__':
    with app.app_context():
        print("Registered routes:")
    for rule in app.url_map.iter_rules():
        print(rule)

    app.run(debug=True, port=5000)
