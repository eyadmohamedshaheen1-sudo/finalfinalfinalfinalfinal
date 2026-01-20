from typing import List

class Course:
    def __init__(self, course_name, course_code, hours, level=0, semester=0):
        self.course_name = course_name
        self.course_code = course_code
        self.hours = hours
        self.level = level
        self.semester = semester
        self.course_list = []      # children (courses this one unlocks)
        self.department = []       # list of departments offering this course
        self.prerequisites = []    # only for validation (not used in tree wiring)

def GetWeight(course: Course) -> int:
    """Recursively compute total weight = own hours + all reachable descendants."""
    total = course.hours
    for child in course.course_list:
        total += GetWeight(child)
    return total

def build_course_tree() -> Course:
    # --- Create all 20 courses ---
    courses = [
        # Level 1
        Course("Introduction to Programming", "CS101", 3, level=1, semester=1),
        Course("Discrete Mathematics", "MATH150", 3, level=1, semester=1),
        Course("Calculus I", "MATH101", 4, level=1, semester=1),
        Course("Computer Architecture", "CS102", 3, level=1, semester=2),
        Course("Calculus II", "MATH102", 4, level=1, semester=2),
        Course("Introduction to Data Science", "DS101", 3, level=1, semester=2),

        # Level 2
        Course("Data Structures", "CS201", 3, level=2, semester=1),
        Course("Linear Algebra", "MATH201", 3, level=2, semester=1),
        Course("Probability & Statistics", "MATH250", 3, level=2, semester=1),
        Course("Algorithms", "CS202", 3, level=2, semester=2),
        Course("Database Systems", "CS203", 3, level=2, semester=2),
        Course("Data Wrangling", "DS201", 3, level=2, semester=2),

        # Level 3
        Course("Operating Systems", "CS301", 3, level=3, semester=1),
        Course("Machine Learning", "DS301", 3, level=3, semester=1),
        Course("Computer Networks", "CS302", 3, level=3, semester=1),
        Course("Big Data Technologies", "DS302", 3, level=3, semester=2),
        Course("Software Engineering", "CS303", 3, level=3, semester=2),

        # Level 4
        Course("Deep Learning", "DS401", 3, level=4, semester=1),
        Course("Cloud Computing", "CS401", 3, level=4, semester=1),
        Course("Capstone Project", "CS499", 3, level=4, semester=2),
    ]

    # --- Assign departments ---
    dept_map = {
        0: ["Computer Science"],
        1: ["Mathematics"],
        2: ["Mathematics"],
        3: ["Computer Science"],
        4: ["Mathematics"],
        5: ["Data Science"],
        6: ["Computer Science"],
        7: ["Mathematics"],
        8: ["Mathematics", "Data Science"],
        9: ["Computer Science"],
        10: ["Computer Science"],
        11: ["Data Science"],
        12: ["Computer Science"],
        13: ["Data Science"],
        14: ["Computer Science"],
        15: ["Data Science"],
        16: ["Computer Science"],
        17: ["Data Science"],
        18: ["Computer Science"],
        19: ["Computer Science", "Data Science"],
    }
    for i, depts in dept_map.items():
        courses[i].department = depts

    # --- Wire course_list manually (forward tree) ---
    courses[0].course_list = [courses[3], courses[5], courses[6]]          # CS101
    courses[1].course_list = [courses[6]]                                # MATH150
    courses[2].course_list = [courses[4]]                                # MATH101
    courses[3].course_list = [courses[12]]                               # CS102
    courses[4].course_list = [courses[7], courses[8]]                    # MATH102
    courses[5].course_list = [courses[11]]                               # DS101
    courses[6].course_list = [courses[9], courses[10], courses[14]]       # CS201
    courses[7].course_list = [courses[13], courses[17]]                  # MATH201
    courses[8].course_list = [courses[11], courses[13]]                  # MATH250
    courses[9].course_list = [courses[16]]                               # CS202
    courses[10].course_list = [courses[15]]                             # CS203
    courses[11].course_list = [courses[13], courses[15]]                # DS201
    courses[12].course_list = [courses[18]]                             # CS301
    courses[13].course_list = [courses[17], courses[19]]                # DS301
    courses[14].course_list = [courses[18]]                             # CS302 → CS401
    courses[15].course_list = [courses[19]]                             # DS302
    courses[16].course_list = [courses[19]]                             # CS303
    # Level 4 courses have no children
    for i in [17, 18, 19]:
        courses[i].course_list = []

    # --- Build name-to-course map ---
    name_to_course = {c.course_code: c for c in courses}    

    # --- Create root node ---
    root = Course("Root", "ROOT", 0)
    root.course_list = [c for c in courses if c.course_code in [
        "CS101",
        "MATH150",
        "MATH101"
    ]]
    return root, name_to_course

def CalcAvailableHours(GPA: float) -> int:
    if GPA >= 3.0:
        return 21
    elif GPA >= 2.0:
        return 18
    else:
        return 13

def recommend_courses():
    # 🔧 Hardcoded inputs for debugging
    takenCourses = ["CS101", "MATH150", "MATH101", "CS102", "MATH102", "DS101", "CS201", "DS201"]
    GPA = 3.2
    department = "Computer Science"  # or "Data Science", "Mathematics"

    # Build tree
    root, name_to_course = build_course_tree()
    print("✅ Course tree built.")

    # Convert taken course names to objects (for safety)
    taken_set = set(takenCourses)

    # Collect all candidate courses: direct children of any taken course
    candidate_set = set()
    for cname in takenCourses:
        if cname in name_to_course:
            parent = name_to_course[cname]
            for child in parent.course_list:
                if child.course_name not in taken_set:
                    candidate_set.add(child)

    # Filter by department
    candidates = [c for c in candidate_set if department in c.department]

    # Sort by total impact weight (desc)
    candidates.sort(key=GetWeight, reverse=True)

    # Credit limit
    max_hours = CalcAvailableHours(GPA)
    recommended = []
    total_hours = 0

    for course in candidates:
        if total_hours + course.hours <= max_hours:
            recommended.append(course)
            total_hours += course.hours

    # Output
    print(f"\n🎯 Recommended {len(recommended)} courses for '{department}' (GPA={GPA}, limit={max_hours} hrs):")
    for c in recommended:
        print(f"  - {c.course_name} ({c.course_code}) | {c.hours} hrs | Weight={GetWeight(c)}")

    return recommended

# Run it
if __name__ == "__main__":
    recommend_courses()