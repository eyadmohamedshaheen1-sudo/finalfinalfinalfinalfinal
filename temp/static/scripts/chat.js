const chatMessages = document.getElementById('chatMessages');
const userMessageInput = document.getElementById('userMessage');
const sendButton = document.getElementById('sendButton');
const academicGuideBtn = document.getElementById('academicGuideBtn');

const welcomeMessage = {
  text: "Hello! I'm your Academic Guide. How can I help you navigate your studies today?",
  sender: 'received',
  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
};

// عرض رسالة في الشات
function displayMessage(message) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', message.sender);

  const textElement = document.createElement('div');
  textElement.textContent = message.text;

  const timeElement = document.createElement('div');
  timeElement.classList.add('message-time');
  timeElement.textContent = message.time;

  messageElement.appendChild(textElement);
  messageElement.appendChild(timeElement);
  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

// التحقق من حالة الدخول
async function checkAuth() {
  try {
    const res = await fetch('/auth-status');
    const data = await res.json();
    return data.logged_in ? data.student_id : null;
  } catch (err) {
    console.error("Auth check failed:", err);
    return null;
  }
}

// ارسال رسالة للمستخدم و Smart Bot
async function sendMessage() {
  const text = userMessageInput.value.trim();
  if (!text) return;

  // عرض الرسالة فورًا
  const userMessage = {
    text: text,
    sender: 'sent',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  };
  displayMessage(userMessage);
  userMessageInput.value = '';

  try {
    // 1. اتأكد إن المستخدم مسجل دخوله
    const studentId = await checkAuth();
    if (!studentId) {
      displayMessage({
        text: "Please log in to send messages.",
        sender: 'received',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      return;
    }

    // 2. احفظ الرسالة في الداتابيز
    await fetch('/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'user', text: text })
    });

    // 3. احصل على رد البوت
    const response = await fetch('/chat_smart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text })
    });
    const data = await response.json();

    displayMessage({
      text: data.response,
      sender: 'received',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });

  } catch (error) {
    console.error("Error:", error);
    displayMessage({
      text: "Sorry, I couldn't reach the server. Please try again later.",
      sender: 'received',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  }
}

// تحميل الرسائل القديمة عند بداية الصفحة
window.addEventListener('DOMContentLoaded', async () => {
  displayMessage(welcomeMessage);

  try {
    const studentId = await checkAuth();
    if (!studentId) {
      displayMessage({
        text: "Please log in first to chat with academic bot.",
        sender: 'received',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      return;
    }

    const res = await fetch(`/messages/${studentId}`);
    const messages = await res.json();
    messages.forEach(msg => {
      displayMessage({
        text: msg.text,
        sender: msg.sender === "bot" ? "received" : "sent",
        time: new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    });
  } catch (err) {
    console.error(err);
  }
});

sendButton.addEventListener('click', sendMessage);
userMessageInput.addEventListener('keypress', e => { if (e.key === 'Enter') sendMessage(); });

// ===== ACADEMIC GUIDE BUTTON =====
if (academicGuideBtn) {
  academicGuideBtn.addEventListener('click', () => {
    // عرض رسالة ترحيب إضافية
    displayMessage({
      text: "I'm here to help you with GPA calculation, course selection, and academic planning. What would you like to do?",
      sender: 'received',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
  });
}

// ===== TOOL BUTTON FUNCTIONALITY =====
const addToolBtn = document.getElementById('addToolBtn');
const toolMenu = document.getElementById('toolMenu');
const gpaOption = document.getElementById('gpaOption');
const chatTool = document.getElementById('chatTool');
const removeTool = document.getElementById('removeTool');

if (addToolBtn) addToolBtn.addEventListener('click', () => {
  toolMenu.style.display = toolMenu.style.display === 'block' ? 'none' : 'block';
});

if (gpaOption) gpaOption.addEventListener('click', () => {
  toolMenu.style.display = 'none';
  if (chatTool) chatTool.style.display = 'flex';
});

if (removeTool) removeTool.addEventListener('click', () => {
  if (chatTool) chatTool.style.display = 'none';
});

// ===== GPA CALCULATOR & GOAL SIMULATOR (من الزرار الصغير) =====
document.addEventListener('DOMContentLoaded', () => {
  const gpaPopupBtn = document.getElementById('gpaPopupBtn');
  const closeGpaPopup = document.getElementById('closeGpaPopup');
  const addGpaRow = document.getElementById('addGpaRow');
  const calcGpaBtn = document.getElementById('calcGpaBtn');
  const gpaInputs = document.getElementById('gpaInputs');
  const simulateBtn = document.getElementById('simulate-gpa-btn');

  if (!gpaPopupBtn || !closeGpaPopup || !addGpaRow || !calcGpaBtn || !gpaInputs || !simulateBtn) return;

  gpaPopupBtn.addEventListener('click', () => {
    document.getElementById('gpaPopup').style.display = 'flex';
    loadCurrentGPA();
  });

  closeGpaPopup.addEventListener('click', () => {
    document.getElementById('gpaPopup').style.display = 'none';
  });

  addGpaRow.addEventListener('click', () => {
    const firstRow = gpaInputs.querySelector('div');
    if (firstRow) {
      const newRow = firstRow.cloneNode(true);
      newRow.querySelectorAll('select').forEach(sel => sel.selectedIndex = 0);
      const removeBtn = newRow.querySelector('.remove-course');
      if (removeBtn) {
        removeBtn.onclick = function() {
          if (gpaInputs.querySelectorAll('div').length > 1) {
            this.closest('div').remove();
          }
        };
      }
      gpaInputs.appendChild(newRow);
    }
  });

  gpaInputs.querySelectorAll('.remove-course').forEach(btn => {
    btn.onclick = function() {
      if (gpaInputs.querySelectorAll('div').length > 1) {
        this.closest('div').remove();
      }
    };
  });

  calcGpaBtn.addEventListener('click', async () => {
    const rows = gpaInputs.querySelectorAll('div');
    const courses = [];

    rows.forEach(row => {
      const grade = row.querySelector('.grade').value;
      const credits = parseFloat(row.querySelector('.credits').value);
      if (grade && credits) {
        courses.push({ name: "Course", grade, credits });
      }
    });

    if (courses.length === 0) {
      document.getElementById('gpaResult').innerHTML = '<p style="color:#c53030;">Please add at least one course.</p>';
      document.getElementById('gpaResult').style.display = 'block';
      return;
    }

    try {
      const res = await fetch('/calculate_gpa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courses })
      });
      const result = await res.json();

      const gpaResult = document.getElementById('gpaResult');
      if (result.error) {
        gpaResult.innerHTML = `<p style="color:#c53030;">${result.error}</p>`;
      } else {
        document.getElementById('result-gpa').textContent = result.gpa;
        document.getElementById('result-hours').textContent = result.total_credits;
        gpaResult.style.display = 'block';
      }
    } catch (err) {
      document.getElementById('gpaResult').innerHTML = '<p style="color:#c53030;">Failed to connect. Try again.</p>';
      document.getElementById('gpaResult').style.display = 'block';
    }
  });

  simulateBtn.addEventListener('click', simulateGpaGoal);
});

// تحميل الـGPA الحالي
async function loadCurrentGPA() {
  try {
    const res = await fetch('/auth-status');
    const authData = await res.json();
    
    if (authData.logged_in) {
      const coursesRes = await fetch('/load-courses');
      const coursesData = await coursesRes.json();
      
      if (coursesData.gpa) {
        const currentGPA = parseFloat(coursesData.gpa);
        document.getElementById('current-gpa-display').textContent = currentGPA.toFixed(2);
        // اقترح هدف منطقي (أعلى بـ 0.3 من الحالي)
        const suggestedGoal = Math.min(4.0, currentGPA + 0.3).toFixed(2);
        document.getElementById('gpa-goal-input').value = suggestedGoal;
      } else {
        document.getElementById('current-gpa-display').textContent = "Not available";
      }
    } else {
      document.getElementById('current-gpa-display').textContent = "Please log in";
    }
  } catch (err) {
    console.error("Failed to load current GPA:", err);
    document.getElementById('current-gpa-display').textContent = "Loading...";
  }
}

// محاكاة هدف الـGPA
// محاكاة هدف الـGPA (ذكية ومنطقية)
// محاكاة ذكية للـGPA (مع حساب السيمسترات بدقة)
async function simulateGpaGoal() {
  const goalGPA = parseFloat(document.getElementById('gpa-goal-input').value);
  const currentGPA = parseFloat(document.getElementById('current-gpa-display').textContent);
  
  if (isNaN(goalGPA) || goalGPA < 0 || goalGPA > 4) {
    showSimulationResult(`
      <div class="goal-result" style="background:#fff5f5; border-left: 4px solid #c53030;">
        <div class="goal-title" style="color:#c53030;">Error</div>
        <p style="margin:10px 0; color:#c53030;">Please enter a valid GPA goal between 0.00 and 4.00</p>
      </div>
    `);
    return;
  }
  
  if (isNaN(currentGPA)) {
    showSimulationResult(`
      <div class="goal-result" style="background:#fffaf0; border-left: 4px solid #9c4221;">
        <div class="goal-title" style="color:#9c4221;">Note</div>
        <p style="margin:10px 0; color:#9c4221;">Please complete some courses first to calculate your current GPA.</p>
      </div>
    `);
    return;
  }
  
  if (goalGPA <= currentGPA) {
    showSimulationResult(`
      <div class="goal-result" style="background:#fffaf0; border-left: 4px solid #9c4221;">
        <div class="goal-title" style="color:#9c4221;">Note</div>
        <p style="margin:10px 0; color:#9c4221;">Your goal GPA should be higher than your current GPA (${currentGPA.toFixed(2)})</p>
      </div>
    `);
    return;
  }
  
  try {
    const response = await fetch('/simulate-gpa', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal_gpa: goalGPA })
    });
    
    const result = await response.json();
    
    if (result.error) {
      showSimulationResult(`
        <div class="goal-result" style="background:#fff5f5; border-left: 4px solid #c53030;">
          <div class="goal-title" style="color:#c53030;">Error</div>
          <p style="margin:10px 0; color:#c53030;">${result.error}</p>
        </div>
      `);
    } else {
      let recommendation = `
        <div class="goal-result">
          <div class="goal-title">${result.is_achievable ? 'Achievable Goal Plan' : 'Realistic Recommendation'}</div>
          <div class="goal-item">
            <span class="goal-label">Current GPA:</span>
            <span class="goal-value">${result.current_gpa.toFixed(2)}</span>
          </div>
          <div class="goal-item">
            <span class="goal-label">Target GPA:</span>
            <span class="goal-value">${result.goal_gpa.toFixed(2)}</span>
          </div>
          <div class="goal-item">
            <span class="goal-label">Completed Semesters:</span>
            <span class="goal-value">${result.completed_semesters}</span>
          </div>
          <div class="goal-item">
            <span class="goal-label">Remaining Semesters:</span>
            <span class="goal-value">${result.remaining_semesters}</span>
          </div>
          <div class="goal-item">
            <span class="goal-label">Required GPA per Semester:</span>
            <span class="goal-value">${result.required_gpa_per_semester.toFixed(2)}</span>
          </div>
      `;
      
      if (result.is_achievable) {
        // تحديد الدرجات المطلوبة
        let requiredGrade = '';
        const reqGPA = result.required_gpa_per_semester;
        if (reqGPA >= 3.7) requiredGrade = "A to A+";
        else if (reqGPA >= 3.3) requiredGrade = "B+ to A-";
        else if (reqGPA >= 3.0) requiredGrade = "B to B+";
        else if (reqGPA >= 2.7) requiredGrade = "B- to B";
        else if (reqGPA >= 2.3) requiredGrade = "C+ to B-";
        else requiredGrade = "C to C+";
        
        recommendation += `
          <div class="goal-item">
            <span class="goal-label">Required Grades:</span>
            <span class="goal-value">${requiredGrade}</span>
          </div>
          <div class="tip-section">
            To reach ${result.goal_gpa.toFixed(2)} by graduation, you need to maintain a GPA of ${result.required_gpa_per_semester.toFixed(2)} in each of your remaining ${result.remaining_semesters} semesters.
          </div>
        `;
      } else {
        recommendation += `
          <div class="tip-section" style="color: #c53030; font-weight: 600;">
            ⚠️ Your target GPA of ${result.goal_gpa.toFixed(2)} is not achievable. 
            The maximum possible GPA you can reach is ${result.max_possible_gpa.toFixed(2)}.
          </div>
          <div style="margin-top: 10px; padding: 10px; background: #fff8e1; border-radius: 6px; color: #e67e22; font-weight: 600;">
            💡 Recommendation: Consider adjusting your target to ${result.max_possible_gpa.toFixed(2)} or lower.
          </div>
        `;
      }
      
      recommendation += `</div>`;
      showSimulationResult(recommendation);
    }
  } catch (err) {
    console.error("Simulation error:", err);
    showSimulationResult(`
      <div class="goal-result" style="background:#fff5f5; border-left: 4px solid #c53030;">
        <div class="goal-title" style="color:#c53030;">Error</div>
        <p style="margin:10px 0; color:#c53030;">Failed to generate goal plan. Please try again.</p>
      </div>
    `);
  }
}

// دالة مساعدة لعرض النتائج
function showSimulationResult(html) {
  document.getElementById('gpa-simulation-result').innerHTML = html;
}