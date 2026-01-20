// بيانات المواد الاختيارية حسب المواصفات الجديدة
const ELECTIVES = {
  phase1: [
    { code: "GEN101", name: "Creativity", credits: 2, level: "1-2" },
    { code: "GEN102", name: "Introduction to Economics", credits: 2, level: "1-2" },
    { code: "GEN103", name: "Professional Ethics", credits: 2, level: "1-2" },
    { code: "GEN104", name: "General Risk Management", credits: 2, level: "1-2" }
  ],
  phase2: {
    AI: [
      { code: "AIE31", name: "Fog Computing", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "AIE32", name: "Virtual Environment", credits: 3, level: "3-4", prereq: "AI411" },
      { code: "SEC322", name: "Cyber Security Risk Management", credits: 3, level: "3-4", prereq: "AI414" },
      { code: "AIE431", name: "Cloud Storage Infrastructure", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "AIE42", name: "Software Architecture and Interoperability", credits: 3, level: "3-4", prereq: "AI411, CSC223" },
      { code: "AIE44", name: "Cloud Strategy Planning and Management", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "AIE45", name: "New trends in IoT", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "AIE46", name: "New trends in AI", credits: 3, level: "3-4", prereq: "CSC322" }
    ],
    BIO: [
      { code: "CSC312", name: "Computer Security and Cryptography", credits: 3, level: "3-4", prereq: "CSC214, BAS211" },
      { code: "AI315", name: "Computational Cognitive Science", credits: 3, level: "3-4", prereq: "BAS221" },
      { code: "CSC322", name: "Cloud Architecture and Computing", credits: 3, level: "3-4", prereq: "CSC223" },
      { code: "BIOE31", name: "Methods and Applications of Molecular Modeling", credits: 3, level: "3-4", prereq: "BIO411" },
      { code: "BIOE42", name: "Multicellular Life", credits: 3, level: "3-4", prereq: "BIO414" },
      { code: "BIOE43", name: "Applied Genomic Technologies", credits: 3, level: "3-4", prereq: "BIO414" },
      { code: "BIOE44", name: "Recombinant DNA Techniques", credits: 3, level: "3-4", prereq: "BIO414" },
      { code: "BIOE45", name: "Applied Biotechnology", credits: 3, level: "3-4", prereq: "BIO414" },
      { code: "BIOE46", name: "New Trends in Bio-Informatics", credits: 3, level: "3-4", prereq: "BIO414" }
    ],
    CS: [
      { code: "AIE31", name: "Fog Computing", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "SECE32", name: "Ethical Hacking", credits: 3, level: "3-4", prereq: "SEC412" },
      { code: "SECE43", name: "Virtualization and Cloud Security", credits: 3, level: "3-4", prereq: "CSC322" },
      { code: "SECE44", name: "Cyber Criminology", credits: 3, level: "3-4", prereq: "SEC411" },
      { code: "SECE45", name: "Enterprise Security and Information Assurance", credits: 3, level: "3-4", prereq: "CSC312" },
      { code: "SECE46", name: "Systems Administration and Network Services", credits: 3, level: "3-4", prereq: "CSC214" },
      { code: "SECE47", name: "Cyber Intelligence", credits: 3, level: "3-4", prereq: "SEC412" },
      { code: "SEC48", name: "New Trends on Cyber Security", credits: 3, level: "3-4", prereq: "SEC412" }
    ]
  }
};

let selectedPhase1 = [];
let selectedPhase2 = [];
let currentSpecialization = '';
let isPhase1Completed = false;

// عرض المواد في الشبكة
function renderElectives() {
  // المرحلة الأولى
  const phase1Grid = document.getElementById('phase1-grid');
  phase1Grid.innerHTML = '';
  
  ELECTIVES.phase1.forEach(course => {
    const card = createElectiveCard(course, 'phase1');
    phase1Grid.appendChild(card);
  });
  
  // المرحلة الثانية
  const phase2Grid = document.getElementById('phase2-grid');
  phase2Grid.innerHTML = '';
  
  if (currentSpecialization) {
    const courses = ELECTIVES.phase2[currentSpecialization];
    courses.forEach(course => {
      const card = createElectiveCard(course, 'phase2');
      phase2Grid.appendChild(card);
    });
  }
  
  updateSummaries();
}

// إنشاء كارت المادة
function createElectiveCard(course, phase) {
  const card = document.createElement('div');
  card.className = 'elective-card';
  card.dataset.code = course.code;
  card.dataset.phase = phase;
  
  if (phase === 'phase2' && !isPhase1Completed) {
    card.classList.add('locked');
    card.title = "Complete Phase 1 first";
  }
  
  card.innerHTML = `
    <h3>${course.name}</h3>
    <p><strong>Code:</strong> ${course.code}</p>
    <p><strong>Credits:</strong> ${course.credits}</p>
    <p><strong>Level:</strong> ${course.level}</p>
    ${course.prereq ? `<p><strong>Prerequisites:</strong> ${course.prereq}</p>` : ''}
    <span class="elective-badge">${course.credits} Credits</span>
  `;
  
  if (!card.classList.contains('locked')) {
    card.addEventListener('click', () => toggleElective(course, phase, card));
  }
  
  return card;
}

// اختيار/إلغاء اختيار المادة
function toggleElective(course, phase, card) {
  const isSelected = card.classList.contains('selected');
  
  if (phase === 'phase1') {
    if (isSelected) {
      selectedPhase1 = selectedPhase1.filter(c => c.code !== course.code);
    } else {
      if (selectedPhase1.length < 2) {
        selectedPhase1.push(course);
      } else {
        alert("You can only select 2 courses in Phase 1.");
        return;
      }
    }
  } else if (phase === 'phase2') {
    if (isSelected) {
      selectedPhase2 = selectedPhase2.filter(c => c.code !== course.code);
    } else {
      if (selectedPhase2.length < 3) {
        selectedPhase2.push(course);
      } else {
        alert("You can only select 3 courses in Phase 2.");
        return;
      }
    }
  }
  
  card.classList.toggle('selected', !isSelected);
  updateSummaries();
  
  // تحقق من اكتمال المرحلة الأولى
  if (phase === 'phase1') {
    isPhase1Completed = selectedPhase1.length === 2;
    if (isPhase1Completed) {
      unlockPhase2();
    }
  }
}

// فتح المرحلة الثانية
function unlockPhase2() {
  const phase2Cards = document.querySelectorAll('.elective-card[data-phase="phase2"]');
  phase2Cards.forEach(card => {
    card.classList.remove('locked');
    card.title = "";
  });
  
  const phase2Status = document.getElementById('phase2-status-text');
  phase2Status.textContent = "Select 3 courses";
  phase2Status.style.color = "#27ae60";
}

// تحديث ملخص الاختيارات
function updateSummaries() {
  // المرحلة الأولى
  const phase1Summary = document.getElementById('phase1-summary');
  const phase1Credits = selectedPhase1.reduce((sum, c) => sum + c.credits, 0);
  phase1Summary.innerHTML = `
    <p>Selected: ${selectedPhase1.length}/2 courses</p>
    <p>Total Credits: ${phase1Credits}</p>
    ${selectedPhase1.length === 2 ? '<p style="color: #27ae60;">✅ Phase 1 Completed!</p>' : ''}
  `;
  
  // المرحلة الثانية
  const phase2Summary = document.getElementById('phase2-summary');
  const phase2Credits = selectedPhase2.reduce((sum, c) => sum + c.credits, 0);
  phase2Summary.innerHTML = `
    <p>Selected: ${selectedPhase2.length}/3 courses</p>
    <p>Total Credits: ${phase2Credits}</p>
    ${selectedPhase2.length === 3 ? '<p style="color: #27ae60;">✅ Phase 2 Completed!</p>' : ''}
  `;
}

// تغيير التخصص
function changeSpecialization() {
  const select = document.getElementById('specialization-select');
  currentSpecialization = select.value;
  
  if (currentSpecialization) {
    renderElectives();
    const phase2Status = document.getElementById('phase2-status-text');
    phase2Status.textContent = isPhase1Completed ? "Select 3 courses" : "Complete Phase 1 first";
    phase2Status.style.color = isPhase1Completed ? "#27ae60" : "#4a5568";
  }
}

// حفظ الاختيارات
async function saveElectives() {
  if (selectedPhase1.length !== 2) {
    alert("Please select exactly 2 courses in Phase 1.");
    return;
  }
  
  if (!currentSpecialization) {
    alert("Please select your specialization.");
    return;
  }
  
  if (selectedPhase2.length !== 3) {
    alert("Please select exactly 3 courses in Phase 2.");
    return;
  }
  
  const electivesData = {
    phase1: selectedPhase1,
    phase2: selectedPhase2,
    specialization: currentSpecialization
  };
  
  try {
    const response = await fetch('/save-electives', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(electivesData)
    });
    
    if (response.ok) {
      alert("✅ Electives saved successfully!");
      window.location.href = '/chat';
    } else {
      alert("❌ Failed to save electives.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("❌ Failed to connect to server.");
  }
}

// تحميل الاختيارات المحفوظة
async function loadSavedElectives() {
  try {
    const response = await fetch('/load-electives');
    if (response.ok) {
      const data = await response.json();
      selectedPhase1 = data.phase1 || [];
      selectedPhase2 = data.phase2 || [];
      currentSpecialization = data.specialization || '';
      isPhase1Completed = selectedPhase1.length === 2;
      
      if (currentSpecialization) {
        document.getElementById('specialization-select').value = currentSpecialization;
      }
      
      renderElectives();
    }
  } catch (error) {
    console.error("Error loading electives:", error);
  }
}

// أزرار التحكم
document.addEventListener('DOMContentLoaded', () => {
  renderElectives();
  loadSavedElectives();
  
  document.getElementById('save-electives').addEventListener('click', saveElectives);
  document.getElementById('back-to-chat').addEventListener('click', () => {
    window.location.href = '/chat';
  });
  
  document.getElementById('specialization-select').addEventListener('change', changeSpecialization);
});