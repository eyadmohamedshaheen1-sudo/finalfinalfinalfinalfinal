# gpa_calculator_api_safe.py

# جدول التحويل من الرمز إلى نقاط GPA
grade_to_points = {
    "A+": 4.0, "A": 4.0, "A-": 3.7,
    "B+": 3.3, "B": 3.0, "B-": 2.7,
    "C+": 2.3, "C": 2.0, "C-": 1.7,
    "D+": 1.3, "D": 1.0,
    "F": 0.0, "FF": 0.0
}

def calculate_gpa(courses):
    """
    courses = [
        {"name": "Math", "grade": "A", "credits": 3},
        {"name": "CS", "grade": "B+", "credits": 4},
    ]
    """
    if not courses:
        return {"error": "No courses entered. GPA calculation aborted."}

    total_points = 0
    total_credits = 0

    for course in courses:
        grade = course.get("grade", "").upper()
        credits = course.get("credits", 0)

        # تحقق من صحة الرمز
        if grade not in grade_to_points:
            return {"error": f"Invalid grade '{grade}' for course '{course.get('name', 'Unknown')}'."}

        # تحقق من صحة الساعات
        if not isinstance(credits, (int, float)) or credits <= 0:
            return {"error": f"Invalid credit hours '{credits}' for course '{course.get('name', 'Unknown')}'."}

        total_points += grade_to_points[grade] * credits
        total_credits += credits

    if total_credits == 0:
        return {"error": "Total credits is zero. Cannot calculate GPA."}

    gpa = total_points / total_credits
    return {"gpa": round(gpa, 2), "total_credits": total_credits}