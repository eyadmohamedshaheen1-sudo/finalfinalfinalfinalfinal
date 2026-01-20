from course import Course

def build_course_tree():
    root = Course("Root", "ROOT", 0,0,0)

    # Initialize all courses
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

    # Assign departments
    courses[0].department = ["Computer Science"]
    courses[1].department = ["Mathematics"]
    courses[2].department = ["Mathematics"]
    courses[3].department = ["Computer Science"]
    courses[4].department = ["Mathematics"]
    courses[5].department = ["Data Science"]

    courses[6].department = ["Computer Science"]
    courses[7].department = ["Mathematics"]
    courses[8].department = ["Mathematics", "Data Science"]  # Shared
    courses[9].department = ["Computer Science"]
    courses[10].department = ["Computer Science"]
    courses[11].department = ["Data Science"]

    courses[12].department = ["Computer Science"]
    courses[13].department = ["Data Science"]
    courses[14].department = ["Computer Science"]
    courses[15].department = ["Data Science"]
    courses[16].department = ["Computer Science"]

    courses[17].department = ["Data Science"]
    courses[18].department = ["Computer Science"]
    courses[19].department = ["Computer Science", "Data Science"]  # Capstone shared

    # Set prerequisites (by course name)
    courses[0].prerequisites = []  # CS101
    courses[1].prerequisites = []  # MATH150
    courses[2].prerequisites = []  # MATH101
    courses[3].prerequisites = ["Introduction to Programming"]  # CS102
    courses[4].prerequisites = ["Calculus I"]  # MATH102
    courses[5].prerequisites = ["Introduction to Programming"]  # DS101

    courses[6].prerequisites = ["Introduction to Programming", "Discrete Mathematics"]  # CS201
    courses[7].prerequisites = ["Calculus II"]  # MATH201
    courses[8].prerequisites = ["Calculus II"]  # MATH250
    courses[9].prerequisites = ["Data Structures"]  # CS202
    courses[10].prerequisites = ["Data Structures"]  # CS203
    courses[11].prerequisites = ["Introduction to Data Science", "Probability & Statistics"]  # DS201

    courses[12].prerequisites = ["Data Structures", "Computer Architecture"]  # CS301
    courses[13].prerequisites = ["Linear Algebra", "Probability & Statistics", "Data Wrangling"]  # DS301
    courses[14].prerequisites = ["Data Structures"]  # CS302
    courses[15].prerequisites = ["Data Wrangling", "Database Systems"]  # DS302
    courses[16].prerequisites = ["Algorithms"]  # CS303

    courses[17].prerequisites = ["Machine Learning", "Linear Algebra"]  # DS401
    courses[18].prerequisites = ["Operating Systems", "Computer Networks"]  # CS401
    courses[19].prerequisites = ["Software Engineering", "Big Data Technologies", "Machine Learning"]  # CS499


    root.course_list = [courses[0], courses[1], courses[2]]
    # Reuse your 'courses' list as defined earlier (index 0 to 19)

    # Level 0: Root
    root = Course("Root", "ROOT", 0)
    root.course_list = [courses[0], courses[1], courses[2]]  # CS101, MATH150, MATH101

    # Level 1 → Level 2
    courses[0].course_list = [courses[3], courses[5], courses[6]]          # CS101 → CS102, DS101, CS201
    courses[1].course_list = [courses[6]]                                # MATH150 → CS201
    courses[2].course_list = [courses[4]]                                # MATH101 → MATH102

    # Level 2 → Level 3
    courses[3].course_list = [courses[12]]                               # CS102 → CS301
    courses[4].course_list = [courses[7], courses[8]]                    # MATH102 → MATH201, MATH250
    courses[5].course_list = [courses[11]]                               # DS101 → DS201
    courses[6].course_list = [courses[9], courses[10], courses[14]]       # CS201 → CS202, CS203, CS302
    courses[7].course_list = [courses[13], courses[17]]                  # MATH201 → DS301, DS401
    courses[8].course_list = [courses[11], courses[13]]                  # MATH250 → DS201, DS301
    courses[9].course_list = [courses[16]]                               # CS202 → CS303
    courses[10].course_list = [courses[15]]                              # CS203 → DS302
    courses[11].course_list = [courses[13], courses[15]]                 # DS201 → DS301, DS302

    # Level 3 → Level 4
    courses[12].course_list = [courses[18]]                              # CS301 → CS401
    courses[13].course_list = [courses[17], courses[19]]                 # DS301 → DS401, CS499
    courses[14].course_list = []                                         # CS302 → (no direct child, but used in CS401 prereq)
    courses[15].course_list = [courses[19]]                              # DS302 → CS499
    courses[16].course_list = [courses[19]]                              # CS303 → CS499

    # Level 4 leaves
    courses[17].course_list = []  # DS401
    courses[18].course_list = []  # CS401
    courses[19].course_list = []  # CS499
    return root

# === Helpers ===
def find_course_by_name(root, name):
    if root.course_name == name:
        return root
    for child in root.course_list:
        result = find_course_by_name(child, name)
        if result:
            return result
    return None


def get_all_courses(root):
    all_courses = []
    visited = set()

    def traverse(node):
        if node.course_name == "Root":
            pass
        elif node.course_name not in visited:
            visited.add(node.course_name)
            all_courses.append(node.course_name)
        for c in node.course_list:
            if c.course_name not in visited:
                traverse(c)

    traverse(root)      
    return all_courses