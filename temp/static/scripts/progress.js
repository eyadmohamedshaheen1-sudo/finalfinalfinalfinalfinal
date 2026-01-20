// Academic Progress Dashboard


document.addEventListener('DOMContentLoaded', loadProgress);

document.getElementById('refresh-btn').addEventListener('click', loadProgress);

async function loadProgress() {
  try {
    // تحقق من حالة الدخول
    const authRes = await fetch('/auth-status');
    const authData = await authRes.json();
    
    if (!authData.logged_in) {
      alert(" Please log in first to view your progress.");
      window.location.href = "/login";
      return;
    }

    // جلب البيانات من السيرفر
    const coursesRes = await fetch('/load-courses');
    const coursesData = await coursesRes.json();
    
    // معالجة البيانات
    const completed = coursesData.courses ? 
      coursesData.courses.filter(c => c.status === 'saved') : [];
    
    // خريطة ساعات كل مادة (كل المواد)
    const hoursMap = {
      // Level 1 Semester 1
      "English (1)": 2,
      "Calculus": 3,
      "Linear Algebra": 3,
      "Physics": 3,
      "Introduction to Computer Systems": 3,
      "Basic Electricity & Electronics": 3,
      "Information Technology Fundamentals": 2,
      
      // Level 1 Semester 2
      "English (2)": 2,
      "Probability and Statistics": 3,
      "Structural Programming": 3,
      "Database Management Systems": 3,
      "Discrete Mathematics and Reasoning": 2,
      "Introduction to Artificial Intelligence": 3,
      
      // Level 2 Semester 1
      "Computing & Numerics": 2,
      "Operations Research": 3,
      "Data Mining and Exploration": 3,
      "Computer Networks and Data Communication": 3,
      "Digital Logic Design": 3,
      "Machine learning and Pattern Recognition": 3,
      
      // Level 2 Semester 2
      "Modeling and Simulation": 3,
      "Computer Graphics and Vision": 3,
      "Computer Architecture": 3,
      "Artificial Intelligence Programming Languages": 3,
      "Processing Formal and Natural Languages": 3,
      "University Elective Course 1": 2,
      "Work-based Professional Project 1": 2,
      
      // Level 3 - AI
      "Big Data Analytics": 3,
      "Computer Security and Cryptography": 3,
      "Data Structure": 3,
      "Agent Based Systems": 3,
      "Computational Cognitive Science": 3,
      "Work-based Professional Project in Artificial Intelligence(I)": 1,
      "University Elective (2)": 2,
      "Cloud Architecture and Computing": 3,
      "Computational Neuroscience": 3,
      "Automated Reasoning": 3,
      "Human Computer Interaction": 3,
      "Embedded Systems and Automation": 3,
      "Work-based Professional Project in Artificial Intelligence(II)": 1,
      "Elective Course in AI (I)": 3,
      
      // Level 3 - Cyber Security
      "Work-based Professional Project in Cyber security(I)": 1,
      "Cloud Architecture and Computing": 3,
      "Computational Neuroscience": 3,
      "Automated Reasoning": 3,
      "Human Computer Interaction": 3,
      "Embedded Systems and Automation": 3,
      "Work-based Professional Project in Cyber security (II)": 1,
      "Elective Course in Cyber security (1)": 3,
      
      // Level 3 - Bioinformatics
      "Intro to Bioinformatics": 3,
      "Algorithms and Data Structure": 3,
      "Biological data base": 3,
      "Molecular and cell biology": 3,
      "Work-based Professional Project in Bioinformatics(I)": 1,
      "Basic and Population Genetics": 3,
      "Biochemistry": 3,
      "Computational Neuroscience": 3,
      "Bioinformatics Programming": 3,
      "Computational Biology": 3,
      "Work-based Professional Project in Bioinformatics (II)": 1,
      "Elective Course in Bioinformatics 1": 3,
      
      // Level 4 - AI
      "Principles and Design of AI Systems": 3,
      "Theory of Automata and Formal Languages": 3,
      "Interactive Systems Design": 3,
      "Cyber-Physical Systems": 3,
      "Graduation Project in AI (I)": 2,
      "Elective Course in AI 2": 3,
      "Data Center Virtualization": 3,
      "Embedded and Real Time Operating Systems": 3,
      "Wireless Sensor Protocols and Programming": 3,
      "Deep Learning": 3,
      "Graduation Project in AI (II)": 2,
      "Elective Course in AI 3": 3,
      
      // Level 4 - Cyber Security
      "Foundations of Cyber Security": 3,
      "Cyber Incident Response and Computer Network Forensics": 3,
      "Network Visualization and Vulnerability Detection": 3,
      "Cyber-Physical Systems": 3,
      "Graduation Project in Cyber Security (I)": 2,
      "Elective Course in Cyber Security 2": 3,
      "Secure Systems Architecture": 3,
      "Cyber Security Risk Management": 3,
      "Formal Verification of Reactive Systems": 3,
      "Digital Forensics": 3,
      "Graduation Project in Cyber Security (II)": 2,
      "Elective Course in Cyber Security 3": 3,
      
      // Level 4 - Bioinformatics
      "Genetic Engineering": 3,
      "Biological Sequence Analysis": 3,
      "Genomics and Proteomics": 3,
      "Bio-mathematics": 3,
      "Graduation Project in Bioinformatics (I)": 4,
      "Elective Course in Bioinformatics 2": 3,
      "Automation Solution in BAItchnology": 3,
      "Computational Gene Finding and Genome Assembly": 3,
      "Biometrics": 3,
      "Deep Learning": 3,
      "Graduation Project in Bioinformatics (II)": 4,
      "Elective Course in Bioinformatics 3": 3
    };
    
    const totalHours = completed.reduce((sum, c) => {
      return sum + (hoursMap[c.name] || 0);
    }, 0);
    
    const gpa = coursesData.gpa || '-';
    
    // كل المواد بالترتيب الدقيق
    const allCoursesOrder = [
      // Level 1 Semester 1
      "English (1)", "Calculus", "Linear Algebra", "Physics", 
      "Introduction to Computer Systems", "Basic Electricity & Electronics", "Information Technology Fundamentals",
      
      // Level 1 Semester 2  
      "English (2)", "Probability and Statistics", "Structural Programming",
      "Database Management Systems", "Discrete Mathematics and Reasoning", "Introduction to Artificial Intelligence",
      
      // Level 2 Semester 1
      "Computing & Numerics", "Operations Research", "Data Mining and Exploration",
      "Computer Networks and Data Communication", "Digital Logic Design", "Machine learning and Pattern Recognition",
      
      // Level 2 Semester 2
      "Modeling and Simulation", "Computer Graphics and Vision", "Computer Architecture",
      "Artificial Intelligence Programming Languages", "Processing Formal and Natural Languages", 
      "University Elective Course 1", "Work-based Professional Project 1",
      
      // Level 3 Semester 1 (AI + Cyber + BIO)
      "Big Data Analytics", "Computer Security and Cryptography", "Data Structure",
      "Agent Based Systems", "Computational Cognitive Science", "Work-based Professional Project in Artificial Intelligence(I)",
      "University Elective (2)",
      
      // Level 3 Semester 2
      "Cloud Architecture and Computing", "Computational Neuroscience", "Automated Reasoning",
      "Human Computer Interaction", "Embedded Systems and Automation", "Work-based Professional Project in Artificial Intelligence(II)",
      "Elective Course in AI (I)",
      "Work-based Professional Project in Cyber security(I)",
      "Work-based Professional Project in Bioinformatics(I)",
      "Intro to Bioinformatics", "Algorithms and Data Structure", "Biological data base",
      "Molecular and cell biology", "Basic and Population Genetics", "Biochemistry",
      "Bioinformatics Programming", "Computational Biology", "Elective Course in Bioinformatics 1",
      
      // Level 4 Semester 1
      "Principles and Design of AI Systems", "Theory of Automata and Formal Languages", "Interactive Systems Design",
      "Cyber-Physical Systems", "Graduation Project in AI (I)", "Elective Course in AI 2",
      "Foundations of Cyber Security", "Cyber Incident Response and Computer Network Forensics", "Network Visualization and Vulnerability Detection",
      "Graduation Project in Cyber Security (I)", "Elective Course in Cyber Security 2",
      "Genetic Engineering", "Biological Sequence Analysis", "Genomics and Proteomics",
      "Bio-mathematics", "Graduation Project in Bioinformatics (I)", "Elective Course in Bioinformatics 2",
      
      // Level 4 Semester 2
      "Data Center Virtualization", "Embedded and Real Time Operating Systems", "Wireless Sensor Protocols and Programming",
      "Deep Learning", "Graduation Project in AI (II)", "Elective Course in AI 3",
      "Secure Systems Architecture", "Cyber Security Risk Management", "Formal Verification of Reactive Systems",
      "Digital Forensics", "Graduation Project in Cyber Security (II)", "Elective Course in Cyber Security 3",
      "Automation Solution in BAItchnology", "Computational Gene Finding and Genome Assembly", "Biometrics",
      "Graduation Project in Bioinformatics (II)", "Elective Course in Bioinformatics 3"
    ];
    
    // احسب عدد المواد المكتملة في كل سيمستر
    const l1s1 = 7;   // Level 1 Semester 1
    const l1s2 = 6;   // Level 1 Semester 2  
    const l2s1 = 6;   // Level 2 Semester 1
    const l2s2 = 7;   // Level 2 Semester 2
    const l3s1 = 7;   // Level 3 Semester 1
    const l3s2 = 19;  // Level 3 Semester 2
    const l4s1 = 18;  // Level 4 Semester 1
    const l4s2 = 15;  // Level 4 Semester 2
    
    const l1s1Completed = allCoursesOrder.slice(0, l1s1).filter(c => 
      completed.some(comp => comp.name === c)
    ).length;
    
    const l1s2Completed = allCoursesOrder.slice(l1s1, l1s1 + l1s2).filter(c => 
      completed.some(comp => comp.name === c)
    ).length;
    
    const l2s1Completed = allCoursesOrder.slice(l1s1 + l1s2, l1s1 + l1s2 + l2s1).filter(c => 
      completed.some(comp => comp.name === c)
    ).length;
    
    const l2s2Completed = allCoursesOrder.slice(l1s1 + l1s2 + l2s1, l1s1 + l1s2 + l2s1 + l2s2).filter(c => 
      completed.some(comp => comp.name === c)
    ).length;
    
    const l3s1Completed = allCoursesOrder.slice(l1s1 + l1s2 + l2s1 + l2s2, l1s1 + l1s2 + l2s1 + l2s2 + l3s1).filter(c => 
      completed.some(comp => comp.name === c)
    ).length;
    
    // تحديد المستوى الحالي
   // تحديد المستوى الحالي (باستخدام نسبة الإنجاز)
let currentLevel = "Level 1 - Semester 1";

// Level 4 Semester 2
if (completed.length >= 67) {
  currentLevel = "Level 4 - Semester 2";
}
// Level 4 Semester 1
else if (completed.length >= 52) {
  currentLevel = "Level 4 - Semester 1";
}
// Level 3 Semester 2
else if (completed.length >= 34) {
  currentLevel = "Level 3 - Semester 2";
}
// Level 3 Semester 1
else if (completed.length >= 27) {
  currentLevel = "Level 3 - Semester 1";
}
// Level 2 Semester 2
else if (completed.length >= 19) {
  currentLevel = "Level 2 - Semester 2";
}
// Level 2 Semester 1
else if (completed.length >= 13) {
  currentLevel = "Level 2 - Semester 1";
}
// Level 1 Semester 2
else if (completed.length >= 7) {
  currentLevel = "Level 1 - Semester 2";
}
// Level 1 Semester 1
else {
  currentLevel = "Level 1 - Semester 1";
}
    
    // عرض البيانات
    document.getElementById('completed-count').textContent = completed.length;
    document.getElementById('credit-hours').textContent = totalHours;
    document.getElementById('current-level').textContent = currentLevel;
    document.getElementById('gpa-value').textContent = gpa !== '-' ? gpa.toFixed(2) : '-';
    
    // تحديد الهدف التالي
   // تحديد الهدف التالي (متطابق مع Current Level)
let nextGoal = "Complete your current semester to progress!";
if (completed.length >= 67) {
  nextGoal = "Complete Level 4 Semester 2 to graduate!";
} else if (completed.length >= 52) {
  nextGoal = "Complete Level 4 Semester 1 to unlock Semester 2!";
} else if (completed.length >= 34) {
  nextGoal = "Complete Level 3 Semester 2 to unlock Level 4!";
} else if (completed.length >= 27) {
  nextGoal = "Complete Level 3 Semester 1 to unlock Semester 2!";
} else if (completed.length >= 19) {
  nextGoal = "Complete Level 2 Semester 2 to unlock Level 3!";
} else if (completed.length >= 13) {
  nextGoal = "Complete Level 2 Semester 1 to unlock Semester 2!";
} else if (completed.length >= 7) {
  nextGoal = "Complete Level 1 Semester 2 to unlock Level 2!";
} else {
  nextGoal = "Complete Level 1 Semester 1 to unlock Semester 2!";
}
    document.getElementById('next-goal').textContent = nextGoal;
    
    // حالة التقدم
    const onTrackStatus = completed.length > 5 ? "On Track" : "Getting Started";
    const onTrackEl = document.getElementById('on-track');
    onTrackEl.textContent = onTrackStatus;
    onTrackEl.className = onTrackStatus === "On Track" ? 
      "progress-value status-good" : "progress-value status-warning";
    
  } catch (err) {
    console.error("Error loading progress:", err);
    alert(" Failed to load progress data. Please try again.");
  }
}