from flask import render_template, jsonify, redirect, url_for, request 

class InstructorViews:

    @staticmethod
    def render_instructor(instructor_data):
        if not instructor_data:
            return None 

        return {
            "instructor_id": instructor_data.get("instructor_id"),
            "exam_id": instructor_data.get("exam_id"),
            "instructor_name": instructor_data.get("instructor_name"),
            "instructor_email_id": instructor_data.get("instructor_email_id"),
        }
    @staticmethod
    def render_success(message, data=None):

        response = {"message": message, "status": "success"} 
        if data is not None:
            response["data"] = data 
        return jsonify(response)
    
    @staticmethod 
    def render_error(message, status_code=400):
        return jsonify({"error": message, "status": "error"}), status_code
    
    
    @staticmethod
    def register_view():
        return render_template("register_instructor.html")
    
    @staticmethod
    def login_view():
        return render_template("login_instructor.html")
    
    @staticmethod
    def upload_questions_form_view():
        return render_template("upload_questions.html") 

    @staticmethod
    def results_display_view(results):
        return render_template("show_results.html", results=results)

    @staticmethod
    def get_result_by_roll_num_view(result=None):
        return render_template("search_roll.html", result=result)
    
    @staticmethod
    def question_search_view(questions=None):
        return render_template("search_question.html", questions=questions)
    
    @staticmethod
    def redirect_to_dashboard():
        return redirect(url_for('instructor_dashboard'))# instructor_views.py
from flask import Blueprint, request, jsonify
from shared.models.instructor_model import Instructor
from shared.utils.db_utils import db
from shared.views.auth_views import token_required  # token decorator
from sqlalchemy.exc import IntegrityError

instructor_bp = Blueprint("instructor_bp", __name__, url_prefix="/api/instructors")

@instructor_bp.route("/", methods=["POST"])
@token_required
def create_instructor(current_user):
    payload = request.get_json() or {}
    name = payload.get("name")
    email = payload.get("email")
    if not (name and email):
        return jsonify({"error": "name and email required"}), 400
    try:
        instr = Instructor(name=name, email=email)
        db.session.add(instr)
        db.session.commit()
        return jsonify({"message": "instructor_created", "id": instr.id}), 201
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Instructor with this email exists"}), 409

@instructor_bp.route("/<int:instr_id>", methods=["GET"])
@token_required
def get_instructor(current_user, instr_id):
    instr = Instructor.query.get_or_404(instr_id)
    return jsonify({
        "id": instr.id,
        "name": instr.name,
        "email": instr.email,
        "created_at": instr.created_at.isoformat() if hasattr(instr, "created_at") else None
    }), 200

@instructor_bp.route("/<int:instr_id>", methods=["PUT", "PATCH"])
@token_required
def update_instructor(current_user, instr_id):
    instr = Instructor.query.get_or_404(instr_id)
    data = request.get_json() or {}
    instr.name = data.get("name", instr.name)
    instr.email = data.get("email", instr.email)
    db.session.commit()
    return jsonify({"message": "updated"}), 200

@instructor_bp.route("/<int:instr_id>", methods=["DELETE"])
@token_required
def delete_instructor(current_user, instr_id):
    instr = Instructor.query.get_or_404(instr_id)
    db.session.delete(instr)
    db.session.commit()
    return jsonify({"message": "deleted"}), 200

@instructor_bp.route("/", methods=["GET"])
@token_required
def list_instructors(current_user):
    page = int(request.args.get("page", 1))
    per = min(int(request.args.get("per", 20)), 100)
    q = Instructor.query.order_by(Instructor.id.desc()).paginate(page=page, per_page=per, error_out=False)
    items = [{
        "id": i.id, "name": i.name, "email": i.email
    } for i in q.items]
    return jsonify({"items": items, "total": q.total, "page": page}), 200
