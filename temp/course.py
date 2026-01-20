class Course:
    def __init__(self, course_name, course_code, hours, level=0, semester=0):
        self.course_name = course_name
        self.course_code = course_code
        self.hours = hours
        self.level = level          # Level 1, 2, 3, 4
        self.semester = semester    # 1 or 2
        self.course_list = []       # child courses
        self.department = []     # department name / a course could be taken in multiple departments
        self.prerequisites = []     # list of prerequisite course names


    # Recursive weight calculation
    def calculate_weight(self):
        total = self.hours
        for child in self.course_list:
            total += child.calculate_weight()
        return total

    # Display the tree (for debugging)
    def display(self, level=0):
        for child in self.course_list:
            child.display(level + 1)