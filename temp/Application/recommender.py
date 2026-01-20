# recommender.py

from typing import List, Dict

class Course:
    def __init__(self, course_name: str, course_code: str, hours: int, level: int = 0, semester: int = 0):
        self.course_name = course_name
        self.course_code = course_code
        self.hours = hours
        self.level = level
        self.semester = semester
        self.course_list: List['Course'] = []      # forward dependencies (children)
        self.department: List[str] = []
        self.prerequisites: List[str] = []         # backward (for validation, unused here)

def GetWeight(course: Course) -> int:
    """Total academic impact: own hours + all reachable descendants."""
    total = course.hours
    for child in course.course_list:
        total += GetWeight(child)
    return total

def CalcAvailableHours(GPA: float) -> int:
    if GPA >= 3.0:
        return 21
    elif GPA >= 2.0:
        return 18
    else:
        return 13

def recommend_courses(taken_courses: List[str], GPA: float, department: str) -> List[Course]:
    """
    Recommends next courses based on taken courses, GPA, and target department.
    
    Args:
        taken_courses: list of COURSE NAMES (e.g., ["Introduction to Computer Systems"])
        GPA: current GPA
        department: e.g., "AI", "Cyber Security", "Bioinformatics", "Core"
    
    Returns:
        List of recommended Course objects (not taken, in department, within credit limit)
    """
    from .course_data import build_course_tree

    # Build course tree
    _, name_to_course = build_course_tree()
    print("deparmtnet : ", department)

    # Use course NAMES consistently
    taken_set = set(taken_courses)

    # Step 1: Collect ALL direct children of any taken course
    candidate_set = set()
    for name in taken_courses:
        if name in name_to_course:
            parent = name_to_course[name]
            for child in parent.course_list:
                # ✅ CRITICAL: Skip if already taken (by name)
                if child.course_name not in taken_set:
                    candidate_set.add(child)

    print(candidate_set)

    # Step 2: Filter by department
    candidates = [c for c in candidate_set if department in c.department]

    # Step 3: Sort by total impact (weight)
    candidates.sort(key=GetWeight, reverse=True)

    # Step 4: Select within credit limit
    max_hours = CalcAvailableHours(GPA)
    recommended = []
    total_hours = 0

    for course in candidates:
        if total_hours + course.hours <= max_hours:
            recommended.append(course)
            total_hours += course.hours

    return recommended