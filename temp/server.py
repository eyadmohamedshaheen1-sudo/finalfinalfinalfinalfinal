from flask import Flask, request, jsonify, send_from_directory, session
from flask_cors import CORS
import db
from gpa_calculator_api_safe import calculate_gpa
from flask import render_template
from dulms_bot import get_dulms_answer
from smart_dulms_bot import get_smart_dulms_answer
from tree_builder import build_course_tree, get_all_courses, find_course_by_name
from course import Course
from datetime import datetime
import os
from hashlib import sha256
from prereq import PREREQUISITES
import Application.recommender as recommender

app = Flask(__name__)
app.secret_key = 'your_secret_key_change_in_production'  
CORS(app, supports_credentials=True) 

# === Build the course tree once at startup ===
root = build_course_tree()

# ----------------------------
# Authentication Routes
# ----------------------------
@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()
    student_id = data.get("student_id")
    password = data.get("password")

    if not student_id or not password:
        return jsonify({"error": "Student ID and password are required"}), 400

    password_hash = sha256(password.encode()).hexdigest()
    existing = db.fetchone("SELECT * FROM students WHERE student_id = ?", (student_id,))

    if existing:
        return jsonify({"error": "Student ID already exists"}), 409

    db.execute("INSERT INTO students (student_id, name, password_hash) VALUES (?, ?, ?)",
               (student_id, student_id, password_hash))
    return jsonify({"status": "success", "message": "Account created!"}), 201

@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    student_id = data.get("student_id")
    password = data.get("password")

    if not student_id or not password:
        return jsonify({"error": "Student ID and password are required"}), 400

    password_hash = sha256(password.encode()).hexdigest()
    student = db.fetchone("SELECT * FROM students WHERE student_id = ? AND password_hash = ?",
                          (student_id, password_hash))

    if not student:
        return jsonify({"error": "Invalid Student ID or password"}), 401

    session['student_id'] = student_id
    return jsonify({"status": "success", "message": "Logged in!", "student_id": student_id}), 200

@app.route("/logout", methods=["POST"])
def logout():
    session.pop('student_id', None)
    return jsonify({"status": "success", "message": "Logged out!"}), 200

@app.route('/progress')
def progress_page():
    return render_template('progress.html')

@app.route("/auth-status", methods=["GET"])
def auth_status():
    if 'student_id' in session:
        return jsonify({"logged_in": True, "student_id": session['student_id']}), 200
    return jsonify({"logged_in": False}), 200
    
@app.route('/electives')
def electives_page():
    return render_template('electives.html')

@app.route('/save-electives', methods=['POST'])
def save_electives():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401
    
    data = request.get_json()
    student_id = session['student_id']
    
    db.execute("DELETE FROM electives WHERE student_id = ?", (student_id,))
    
    for course in data.get('phase1', []):
        db.execute(
            "INSERT INTO electives (student_id, course_code, course_name, credits, phase) VALUES (?, ?, ?, ?, ?)",
            (student_id, course['code'], course['name'], course['credits'], 'phase1')
        )
    
    for course in data.get('phase2', []):
        db.execute(
            "INSERT INTO electives (student_id, course_code, course_name, credits, phase) VALUES (?, ?, ?, ?, ?)",
            (student_id, course['code'], course['name'], course['credits'], 'phase2')
        )
    
    specialization = data.get('specialization', '')
    db.execute("UPDATE students SET specialization = ? WHERE student_id = ?", (specialization, student_id))
    
    return jsonify({"status": "success"})

@app.route('/load-electives', methods=['GET'])
def load_electives():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401
    
    student_id = session['student_id']
    rows = db.fetchall(
        "SELECT course_code, course_name, credits, phase FROM electives WHERE student_id = ?",
        (student_id,)
    )
    
    phase1 = []
    phase2 = []
    
    for row in rows:
        course = {"code": row[0], "name": row[1], "credits": row[2]}
        if row[3] == 'phase1':
            phase1.append(course)
        else:
            phase2.append(course)
    
    spec_row = db.fetchone("SELECT specialization FROM students WHERE student_id = ?", (student_id,))
    specialization = spec_row[0] if spec_row else ""
    
    return jsonify({"phase1": phase1, "phase2": phase2, "specialization": specialization}) 

@app.route("/simulate-gpa", methods=["POST"])
def simulate_gpa():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    goal_gpa = data.get("goal_gpa")
    
    if not goal_gpa or goal_gpa <= 0 or goal_gpa > 4:
        return jsonify({"error": "Invalid goal GPA"}), 400
    
    try:
        goal_gpa = float(goal_gpa)
    except:
        return jsonify({"error": "Invalid goal GPA format"}), 400
    
    student_id = session['student_id']
    
    courses = db.fetchall(
        "SELECT course_name, credits FROM student_courses WHERE student_id = ? AND status = 'saved'",
        (student_id,)
    )
    
    if not courses:
        return jsonify({"error": "No completed courses found"}), 400
    
    total_credits = sum(c[1] for c in courses)
    
    current_gpa_row = db.fetchone(
        "SELECT gpa FROM student_courses WHERE student_id = ? AND gpa IS NOT NULL ORDER BY saved_at DESC LIMIT 1",
        (student_id,)
    )
    current_gpa = current_gpa_row[0] if current_gpa_row else 2.0
    
    completed_semesters = max(1, total_credits // 15)
    remaining_semesters = max(1, 8 - completed_semesters)
    
    required_gpa = ((goal_gpa * (completed_semesters + remaining_semesters)) - (current_gpa * completed_semesters)) / remaining_semesters
    
    if required_gpa > 4.0 or required_gpa < 0.0:
        max_possible_gpa = (current_gpa * completed_semesters + 4.0 * remaining_semesters) / (completed_semesters + remaining_semesters)
        return jsonify({
            "current_gpa": round(current_gpa, 2),
            "goal_gpa": round(goal_gpa, 2),
            "completed_semesters": completed_semesters,
            "remaining_semesters": remaining_semesters,
            "required_gpa_per_semester": round(min(4.0, required_gpa), 2),
            "is_achievable": False,
            "max_possible_gpa": round(max_possible_gpa, 2)
        })
    
    return jsonify({
        "current_gpa": round(current_gpa, 2),
        "goal_gpa": round(goal_gpa, 2),
        "completed_semesters": completed_semesters,
        "remaining_semesters": remaining_semesters,
        "required_gpa_per_semester": round(required_gpa, 2),
        "is_achievable": True
    })

# ----------------------------
# Course Management Routes
# ----------------------------
@app.route("/save-courses", methods=["POST"])
def save_courses():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    courses = data.get("courses", [])
    gpa = data.get("gpa")
    specialization = data.get("specialization", "")

    student_id = session['student_id']

    db.execute("DELETE FROM student_courses WHERE student_id = ?", (student_id,))

    for course in courses:
        c = find_course_by_name(root, course["name"])
        credits = c.hours if c else 3
        
        db.execute(
            "INSERT INTO student_courses (student_id, course_code, course_name, credits, status, gpa) VALUES (?, ?, ?, ?, ?, ?)",
            (student_id, course["code"], course["name"], credits, course["status"], gpa)
        )
    
    if specialization:
        db.execute("UPDATE students SET specialization = ? WHERE student_id = ?", (specialization, student_id))

    return jsonify({"status": "success", "message": "Courses saved!"}), 200

@app.route("/load-courses", methods=["GET"])
def load_courses():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401

    student_id = session['student_id']
    rows = db.fetchall(
        "SELECT course_code, course_name, status, gpa FROM student_courses WHERE student_id = ?",
        (student_id,)
    )
    courses = [{"code": r[0], "name": r[1], "status": r[2]} for r in rows]
    gpa = rows[0][3] if rows else None
    return jsonify({"courses": courses, "gpa": gpa}), 200

# ----------------------------
# Existing API Endpoints 
# ----------------------------

@app.route("/courses", methods=["GET"])
def get_all_courses():
    from Application.course_data import get_all_courses_flat
    try:
        courses = get_all_courses_flat()  # ← This already uses build_course_tree internally
        return jsonify(courses)
    except Exception as e:
        return jsonify({"error": "Failed to load course catalog", "details": str(e)}), 500

@app.route("/recommend", methods=["POST"])
def recommend():
    data = request.get_json()
    if not data:
        return jsonify({"error": "No JSON data provided"}), 400

    gpa = data.get("gpa")
    completed = data.get("completed", [])
    print("hello")
    print(completed)

    if gpa is None:
        return jsonify({"error": "GPA is required"}), 400

    try:
        gpa = float(gpa)
    except (ValueError, TypeError):
        return jsonify({"error": "Invalid GPA value"}), 400

    # Get specialization from database
    student_id = session.get('student_id')
    specialization = ""
    if student_id:
        spec_row = db.fetchone("SELECT specialization FROM students WHERE student_id = ?", (student_id,))
        specialization = spec_row[0] if spec_row else ""
    print("the dapartment : ",specialization)
    if not specialization:
        specialization="Core"

    try:
        recommended_courses = recommender.recommend_courses(completed, gpa, specialization)
    except Exception as e:
        # Log error in production
        return jsonify({"error": "Recommendation failed", "details": str(e)}), 500


    print("hello")
    print( recommended_courses)
    # ✅ Serialize Course objects to dicts
    result = []
    for course in recommended_courses:
            result.append({
            "name": course.course_name,      # ← key must be "name"
            "code": course.course_code,     # ← (optional, but frontend uses .code)
            "num": course.hours,             # ← key must be "num"
            "level": course.level,
            "semester": course.semester,
            "department": course.department,
            # Optional: include weight
            "impact_weight": recommender.GetWeight(course)
        })

    return jsonify(result)







@app.route("/all-course-names", methods=["GET"])
def all_course_names():
    courses = get_all_courses(root)
    return jsonify(courses)

@app.route("/chat_smart", methods=["POST"])
def chat_smart():
    if 'student_id' not in session:
        return jsonify({"response": "Please log in first."})

    data = request.get_json()
    user_message = data.get("message", "").strip()
    if not user_message:
        return jsonify({"response": "Please enter a message."})

    student_id = session['student_id']

    completed_courses = []
    course_rows = db.fetchall(
        "SELECT course_name FROM student_courses WHERE student_id = ? AND status = 'saved'",
        (student_id,)
    )
    completed_courses = [row[0] for row in course_rows]

    messages = db.fetchall(
        "SELECT sender, text FROM messages WHERE student_id = ? ORDER BY sent_at DESC LIMIT 5",
        (student_id,)
    )
    chat_history = [{"sender": msg[0], "text": msg[1]} for msg in messages[::-1]]

    bot_reply = get_smart_dulms_answer(
        message=user_message,
        completed_courses=completed_courses,
        chat_history=chat_history
    )
    return jsonify({"response": bot_reply})





@app.route("/calculate_gpa", methods=["POST"])
def calculate_gpa_api():
    data = request.get_json()
    courses = data.get("courses", [])
    result = calculate_gpa(courses)
    return jsonify(result)

@app.route("/message", methods=["POST"])
def save_message():
    if 'student_id' not in session:
        return jsonify({"error": "Not logged in"}), 401

    data = request.get_json()
    sender = data.get("sender")
    text = data.get("text")

    if not sender or not text:
        return jsonify({"error": "Missing data"}), 400

    student_id = session['student_id']  

    db.execute("INSERT INTO messages (student_id, sender, text, sent_at) VALUES (?, ?, ?, ?)",
               (student_id, sender, text, datetime.now()))

    response = get_dulms_answer(text)
    if response == "Sorry, I couldn’t find information related to that in the DULMS system.":
        response = "I'm not sure about that, please ask about DULMS, GPA, or registration."

    db.execute("INSERT INTO messages (student_id, sender, text, sent_at) VALUES (?, ?, ?, ?)",
               (student_id, "bot", response, datetime.now()))

    return jsonify({"status": "saved", "bot_reply": response}), 200

@app.route("/messages/<student_id>", methods=["GET"])
def get_messages(student_id):
    msgs = db.fetchall(
        "SELECT sender, text, sent_at FROM messages WHERE student_id = ? ORDER BY sent_at ASC",
        (student_id,)
    )
    return jsonify(msgs)

# ----------------------------
# Serve Frontend
# ----------------------------
@app.route('/chat')
def chat_page():
    return render_template('chat.html')

@app.route('/login')
def login_page():
    return render_template('login.html')

@app.route('/signup')
def signup_page():
    return render_template('signup.html')

@app.route('/choose-resolution')
def choose_resolution_page():
    return render_template('choose-resolution.html')

@app.route('/')
def serve_index():
    return render_template('index.html')

@app.route("/all-courses", methods=["GET"])
def all_courses():
    courses = get_all_courses(root)
    return jsonify(courses)

@app.route('/<path:filename>')
def serve_static(filename):
    if filename.startswith('static/'):
        return send_from_directory('.', filename)
    elif os.path.exists(os.path.join('templates', filename)):
        return send_from_directory('templates', filename)
    else:
        return send_from_directory('static', 'index.html')

# ----------------------------
# Run the server
# ----------------------------
if __name__ == "__main__":
    print("Server running at http://127.0.0.1:5000")
    print("Press Ctrl+C to stop")
    app.run(host="0.0.0.0", port=5000, debug=True)