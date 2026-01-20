# main.py

from recommender import recommend_courses

def main():
    # 🔧 Hardcoded for debugging — replace with real user input later
    taken_courses = [
       
        "Linear Algebra",
      
    ]

    GPA = 3.2
    department = "Core"  # Options: "AI", "Cyber Security", "Bioinformatics", "Core"

    # Get recommendations
    recommendations = recommend_courses(taken_courses, GPA, department)

    # Display results
    print(f"\n🎯 Recommended Courses for Department: {department} (GPA = {GPA})")
    print("-" * 60)
    if not recommendations:
        print("No courses available to recommend.")
    else:
        total_hours = 0
        for course in recommendations:
            from recommender import GetWeight
            print(f"• {course.course_name}")
            print(f"   Code: {course.course_code} | Hours: {course.hours} | Level: {course.level}-S{course.semester}")
            print(f"   Impact Weight: {GetWeight(course)}")
            total_hours += course.hours
        print("-" * 60)
        print(f"Total Credit Hours: {total_hours}")

if __name__ == "__main__":
    main()