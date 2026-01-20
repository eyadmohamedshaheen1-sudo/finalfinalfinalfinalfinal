# course_data.py

from .recommender import Course
from typing import Dict, Tuple

def build_course_tree() -> Tuple[Course, Dict[str, Course]]:
    # ===== Create ALL courses =====
    courses = []

    def make_course(name, code, hours, level, semester, depts):
        c = Course(name, code, hours, level, semester)
        c.department = depts if isinstance(depts, list) else [depts]
        courses.append(c)
        return c

    # --- Level 1 - Semester 1 ---
    eng1 = make_course("English (1)", "GEN111", 2, 1, 1, ["Core"])
    calc = make_course("Calculus", "BAS112", 3, 1, 1, ["Core"])
    lin_alg = make_course("Linear Algebra", "BAS113", 3, 1, 1, ["Core"])
    physics = make_course("Physics", "BAS114", 3, 1, 1, ["Core"])
    intro_cs = make_course("Introduction to Computer Systems", "CSC115", 3, 1, 1, ["Core"])
    basic_elec = make_course("Basic Electricity & Electronics", "BAS116", 3, 1, 1, ["Core"])

    # --- Level 1 - Semester 2 ---
    eng2 = make_course("English (2)", "GEN122", 2, 1, 2, ["Core"])
    prob_stat = make_course("Probability and Statistics", "BAS123", 3, 1, 2, ["Core"])
    struct_prog = make_course("Structural Programming", "CSC124", 3, 1, 2, ["Core"])
    dbms = make_course("Database Management Systems", "CSC125", 3, 1, 2, ["Core"])
    discrete_math = make_course("Discrete Mathematics and Reasoning", "BAS126", 2, 1, 2, ["Core"])
    intro_ai = make_course("Introduction to Artificial Intelligence", "AI127", 3, 1, 2, ["Core"] )

    # --- Level 2 - Semester 1 ---
    computing_num = make_course("Computing & Numerics", "BAS211", 2, 2, 1, ["Core"])
    operations_res = make_course("Operations Research", "BAS212", 3, 2, 1, ["Core"])
    data_mining = make_course("Data Mining and Exploration", "CSC213", 3, 2, 1,  ["Core"])
    comp_networks = make_course("Computer Networks and Data Communication", "CSC214", 3, 2, 1,  ["Core"])
    digital_logic = make_course("Digital Logic Design", "AI215", 3, 2, 1,  ["Core"])
    ml_pattern = make_course("Machine learning and Pattern Recognition", "AI216", 3, 2, 1,  ["Core"])

    # --- Level 2 - Semester 2 ---
    modeling_sim = make_course("Modeling and Simulation", "BAS221", 3, 2, 2,  ["Core"])
    comp_graphics = make_course("Computer Graphics and Vision", "CSC222", 3, 2, 2,  ["Core"])
    comp_arch = make_course("Computer Architecture", "CSC223", 3, 2, 2,  ["Core"])
    ai_lang = make_course("Artificial Intelligence Programming Languages", "AI224", 3, 2, 2,  ["Core"])
    formal_lang = make_course("Processing Formal and Natural Languages", "AI225", 3, 2, 2,  ["Core"])
    uni_elective1 = make_course("University Elective Course 1", "GENXXX", 2, 2, 2,  ["Core"])
    work_proj_cs = make_course("Work-based Professional Project in Computer Science", "CSC227", 2, 2, 2,  ["Core"])

    # --- AI Track Level 3-4 ---
    big_data = make_course("Big Data Analytics", "CSC311", 3, 3, 1, ["AI", "CS"])
    crypto = make_course("Computer Security and Cryptography", "CSC312", 3, 3, 1, ["AI", "CS"])
    data_struct = make_course("Data Structure", "CSC313", 3, 3, 1, ["AI", "CS", "BIO"])
    agent_sys = make_course("Agent Based Systems", "AI314", 3, 3, 1, ["AI", "CS"])
    cog_sci = make_course("Computational Cognitive Science", "AI315", 3, 3, 1, ["AI"])
    ai_proj1 = make_course("Work-based Professional Project in Artificial Intelligence(I)", "AI317", 1, 3, 1, ["AI"])
    cloud_comp = make_course("Cloud Architecture and Computing", "CSC322", 3, 3, 2, ["AI", "CS"])
    comp_neuro = make_course("Computational Neuroscience", "AI323", 3, 3, 2, ["AI", "BIO"])
    auto_reason = make_course("Automated Reasoning", "AI324", 3, 3, 2, ["AI"])
    hci = make_course("Human Computer Interaction", "AI325", 3, 3, 2, ["AI", "CS"])
    embedded = make_course("Embedded Systems and Automation", "AI326", 3, 3, 2, ["AI", "CS"])
    ai_proj2 = make_course("Work-based Professional Project in Artificial Intelligence(II)", "AI327", 1, 3, 2, ["AI"])
    ai_elective1 = make_course("Elective Course in AI (I)", "AIEXX", 3, 3, 2, ["AI"])

    # Level 4 AI
    ai_design = make_course("Principles and Design of AI Systems", "AI411", 3, 4, 1, ["AI"])
    automata = make_course("Theory of Automata and Formal Languages", "AI412", 3, 4, 1, ["AI"])
    interactive = make_course("Interactive Systems Design", "AI413", 3, 4, 1, ["AI"])
    cyber_phys = make_course("Cyber-Physical Systems", "AI414", 3, 4, 1, ["AI", "CS"])
    ai_grad1 = make_course("Graduation Project in AI (I)", "AI415", 2, 4, 1, ["AI"])
    ai_elective2 = make_course("Elective Course in AI 2", "AIEXX", 3, 4, 1, ["AI"])

    ai_virtual = make_course("Data Center Virtualization", "AI421", 3, 4, 2, ["AI"])
    rtos = make_course("Embedded and Real Time Operating Systems", "AI422", 3, 4, 2, ["AI"])
    wireless = make_course("Wireless Sensor Protocols and Programming", "AI423", 3, 4, 2, ["AI"])
    deep_learning = make_course("Deep Learning", "AI424", 3, 4, 2, ["AI", "BIO"])
    ai_grad2 = make_course("Graduation Project in AI (II)", "AI425", 2, 4, 2, ["AI"])
    ai_elective3 = make_course("Elective Course in AI 3", "AIEXX", 3, 4, 2, ["AI"])

    # --- Cyber Security Track (only unique ones) ---
    cs_proj1 = make_course("Work-based Professional Project in Cyber security(I)", "AI317", 1, 3, 1, ["CS"])
    cs_proj2 = make_course("Work-based Professional Project in Cyber security (II)", "AI327", 1, 3, 2, ["CS"])
    cs_elective1 = make_course("Elective Course in Cyber security (1)", "AIEXX", 3, 3, 2, ["CS"])

    sec_found = make_course("Foundations of Cyber Security", "SEC411", 3, 4, 1, ["CS"])
    sec_incident = make_course("Cyber Incident Response and Computer Network Forensics", "SEC412", 3, 4, 1, ["CS"])
    sec_vuln = make_course("Network Visualization and Vulnerability Detection", "SEC413", 3, 4, 1, ["CS"])
    cs_grad1 = make_course("Graduation Project in Cyber Security (I)", "SEC415", 2, 4, 1, ["CS"])
    cs_elective2 = make_course("Elective Course in Cyber Security 2", "SECEXX", 3, 4, 1, ["CS"])

    sec_arch = make_course("Secure Systems Architecture", "SEC421", 3, 4, 2, ["CS"])
    sec_risk = make_course("Cyber Security Risk Management", "SEC422", 3, 4, 2, ["CS"])
    formal_verify = make_course("Formal Verification of Reactive Systems", "SEC423", 3, 4, 2, ["CS"])
    digital_forensics = make_course("Digital Forensics", "SEC424", 3, 4, 2, ["CS"])
    cs_grad2 = make_course("Graduation Project in Cyber Security (II)", "SEC425", 2, 4, 2, ["CS"])
    cs_elective3 = make_course("Elective Course in Cyber Security 3", "SECEXX", 3, 4, 2, ["CS"])

    # --- Bioinformatics Track (only unique ones) ---
    bio_intro = make_course("Intro to Bioinformatics", "BIO312", 3, 3, 1, ["BIO"])
    bio_db = make_course("Biological data base", "BIO314", 3, 3, 1, ["BIO"])
    mol_bio = make_course("Molecular and cell biology", "BIO315", 3, 3, 1, ["BIO"])
    bio_proj1 = make_course("Work-based Professional Project in Bioinformatics(I)", "BIO316", 1, 3, 1, ["BIO"])
    genetics = make_course("Basic and Population Genetics", "BIO321", 3, 3, 2, ["BIO"])
    biochem = make_course("Biochemistry", "BIO322", 3, 3, 2, ["BIO"])
    bio_prog = make_course("Bioinformatics Programming", "BIO324", 3, 3, 2, ["BIO"])
    comp_bio = make_course("Computational Biology", "BIO325", 3, 3, 2, ["BIO"])
    bio_proj2 = make_course("Work-based Professional Project in Bioinformatics (II)", "BIO326", 1, 3, 2, ["BIO"])
    bio_elective1 = make_course("Elective Course in Bioinformatics 1", "BIOEXX", 3, 3, 2, ["BIO"])

    bio_eng = make_course("Genetic Engineering", "BIO411", 3, 4, 1, ["BIO"])
    seq_analysis = make_course("Biological Sequence Analysis", "BIO412", 3, 4, 1, ["BIO"])
    genomics = make_course("Genomics and Proteomics", "BIO413", 3, 4, 1, ["BIO"])
    bio_math = make_course("Bio-mathematics", "BIO414", 3, 4, 1, ["BIO"])
    bio_grad1 = make_course("Graduation Project in Bioinformatics (I)", "BIO415", 2, 4, 1, ["BIO"])
    bio_elective2 = make_course("Elective Course in Bioinformatics 2", "BIOEXX", 3, 4, 1, ["BIO"])

    bio_auto = make_course("Automation Solution in BAItchnology", "BIO421", 3, 4, 2, ["BIO"])
    gene_assembly = make_course("Computational Gene Finding and Genome Assembly", "BIO422", 3, 4, 2, ["BIO"])
    biometrics = make_course("Biometrics", "BIO423", 3, 4, 2, ["BIO"])
    bio_grad2 = make_course("Graduation Project in Bioinformatics (II)", "BIO425", 2, 4, 2, ["BIO"])
    bio_elective3 = make_course("Elective Course in Bioinformatics 3", "BIOEXX", 3, 4, 2, ["BIO"])

    # ===== Wire the tree (parent → children) =====
    # Level 1 → Level 2
    eng1.course_list = [eng2]
    calc.course_list = [prob_stat]
    lin_alg.course_list = [prob_stat, discrete_math, ml_pattern]
    intro_cs.course_list = [struct_prog, dbms, intro_ai, comp_networks, comp_arch, bio_intro, bio_db]

    # Level 2 → Level 3
    prob_stat.course_list = [computing_num, operations_res]
    struct_prog.course_list = [data_struct, ai_lang, bio_prog]
    dbms.course_list = [data_mining, bio_db]
    intro_ai.course_list = [digital_logic, ml_pattern]
    computing_num.course_list = [modeling_sim, comp_graphics]
    digital_logic.course_list = [formal_lang, bio_proj1]
    ml_pattern.course_list = [comp_neuro, deep_learning]
    modeling_sim.course_list = [agent_sys, cog_sci, automata]
    comp_arch.course_list = [cloud_comp]
    formal_lang.course_list = [hci, interactive, ai_proj1, cs_proj1, bio_proj1]

    # Level 3 → Level 4
    agent_sys.course_list = [auto_reason, embedded, wireless]
    embedded.course_list = [cyber_phys, ai_design, rtos]
    cloud_comp.course_list = [ai_virtual]
    ai_proj2.course_list = [ai_grad1]
    ai_grad1.course_list = [ai_grad2]
    cs_proj2.course_list = [cs_grad1]
    cs_grad1.course_list = [cs_grad2]
    crypto.course_list = [sec_found, sec_incident, sec_vuln, formal_verify]
    sec_found.course_list = [sec_arch, sec_risk]
    sec_incident.course_list = [digital_forensics]
    bio_proj2.course_list = [bio_grad1]
    bio_grad1.course_list = [bio_grad2]
    comp_bio.course_list = [bio_math]
    bio_math.course_list = [gene_assembly]
    mol_bio.course_list = [genetics, seq_analysis, genomics, biometrics]
    genetics.course_list = [bio_eng]
    bio_eng.course_list = [bio_auto]

    # ===== Build lookup map =====
    name_to_course = {c.course_name: c for c in courses}

    # Root = all courses with no incoming edges (not children of anyone)
    # For simplicity, we'll use Level 1 Semester 1 as root
    root = Course("Root", "ROOT", 0)
    root.course_list = [eng1, calc, lin_alg, physics, intro_cs, basic_elec]

    return root, name_to_course


def get_all_courses_flat():
    _, name_to_course = build_course_tree()
    result = []
    for course in name_to_course.values():
        result.append({
            "name": course.course_name,
            "code": course.course_code,
            "hours": course.hours,
            "level": course.level,
            "semester": course.semester,
            "department": course.department
        })
    return result