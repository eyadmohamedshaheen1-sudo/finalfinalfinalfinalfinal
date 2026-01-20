// ======== Fetch Course Data from Backend ========
let courseData = null;

async function fetchCourseData() {
  try {
    const res = await fetch('/courses');
    if (!res.ok) throw new Error("Failed to load course catalog");
    const flatCourses = await res.json();

    // Rebuild nested structure: { level1: { sem1: [...], sem2: [...] }, AI: { level3: ... }, ... }
    const data = {
      level1: { sem1: [], sem2: [] },
      level2: { sem1: [], sem2: [] },
      AI: { level3: { sem1: [], sem2: [] }, level4: { sem1: [], sem2: [] } },
      CS: { level3: { sem1: [], sem2: [] }, level4: { sem1: [], sem2: [] } },
      BIO: { level3: { sem1: [], sem2: [] }, level4: { sem1: [], sem2: [] } }
    };

    flatCourses.forEach(course => {
      const { name, code, hours, level, semester, department } = course;
      const item = { name, code, num: hours }; // match frontend format

      // Core courses (Level 1 & 2)
      if (level === 1) {
        if (semester === 1) data.level1.sem1.push(item);
        else if (semester === 2) data.level1.sem2.push(item);
      } else if (level === 2) {
        if (semester === 1) data.level2.sem1.push(item);
        else if (semester === 2) data.level2.sem2.push(item);
      }

      // Specialization courses
      const specs = department.filter(d => ['AI', 'CS', 'BIO'].includes(d));
      specs.forEach(spec => {
        if (level === 3) {
          if (semester === 1) data[spec].level3.sem1.push(item);
          else if (semester === 2) data[spec].level3.sem2.push(item);
        } else if (level === 4) {
          if (semester === 1) data[spec].level4.sem1.push(item);
          else if (semester === 2) data[spec].level4.sem2.push(item);
        }
      });
    });

    // Sort each list for consistency
    Object.values(data).forEach(levelOrSpec => {
      if (Array.isArray(levelOrSpec)) return;
      Object.values(levelOrSpec).forEach(semList => {
        if (Array.isArray(semList)) {
          semList.sort((a, b) => a.code.localeCompare(b.code));
        }
      });
    });

    courseData = data;
    return data;
  } catch (err) {
    console.error("Failed to fetch course data:", err);
    alert("⚠️ Could not load course catalog. Please refresh or contact support.");
    return null;
  }
}

// ======== Keep your existing renderGrid function ========
function renderGrid(containerId, courses, savedState = {}) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = "";

  courses.forEach(course => {
    const div = document.createElement("div");
    div.classList.add("course-tile");

    if (savedState[course.code] === "selected") div.classList.add("selected");
    if (savedState[course.code] === "saved") div.classList.add("saved");

    div.innerHTML = `
      <div class="course-badge">${course.num}</div>
      <div class="course-code">${course.code}</div>
      <div class="course-name">${course.name}</div>
    `;

    div.addEventListener("click", () => {
      if (!div.classList.contains("selected") && !div.classList.contains("saved")) {
        div.classList.add("selected");
      } else if (div.classList.contains("selected")) {
        div.classList.remove("selected");
        div.classList.add("saved");
      } else if (div.classList.contains("saved")) {
        div.classList.remove("saved");
      }
    });

    container.appendChild(div);
  });
}

// ======== Load User Data (unchanged) ========
async function loadUserData() {
  try {
    const res = await fetch('/auth-status');
    const authData = await res.json();

    if (!authData.logged_in) {
      alert("⚠️ Please log in first to access course selection.");
      window.location.href = "/login";
      return null;
    }

    const studentId = authData.student_id;
    const coursesRes = await fetch('/load-courses');
    const coursesData = await coursesRes.json();

    return {
      student_id: studentId,
      savedState: coursesData.courses.reduce((acc, course) => {
        acc[course.code] = course.status;
        return acc;
      }, {}),
      gpa: coursesData.gpa
    };
  } catch (err) {
    console.error("Failed to load user data:", err);
    return null;
  }
}

// ======== Main Initialization ========
let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Fetch course catalog
  const data = await fetchCourseData();
  if (!data) return;

  // 2. Load user data
  currentUser = await loadUserData();
  if (!currentUser) return;

  const { savedState, gpa } = currentUser;

  if (gpa !== null) {
    document.getElementById('gpa-input').value = gpa;
    document.getElementById('gpa-display').textContent = ` GPA Saved: ${gpa.toFixed(2)}`;
    localStorage.setItem("userGPA", gpa.toFixed(2));
  }

  // 3. Render grids using fetched data
  renderGrid("lvl1-sem1", data.level1.sem1, savedState);
  renderGrid("lvl1-sem2", data.level1.sem2, savedState);
  renderGrid("lvl2-sem1", data.level2.sem1, savedState);
  renderGrid("lvl2-sem2", data.level2.sem2, savedState);

  // Collapsible headers
  document.querySelectorAll(".collapsible .level-header").forEach(header => {
    header.addEventListener("click", () => {
      header.parentElement.classList.toggle("active");
    });
  });

  // Specialization selector
  const chooseBtn = document.getElementById("choose-spec-btn");
  const specOptions = document.getElementById("spec-options");
  const specLevels = document.getElementById("spec-levels");

  chooseBtn?.addEventListener("click", () => {
    specOptions.classList.toggle("hidden");
  });

  specOptions?.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => {
      const spec = btn.dataset.spec;
      specOptions.classList.add("hidden");
      specLevels.classList.remove("hidden");
      localStorage.setItem("selectedSpecialization", spec);

      renderGrid("lvl3-sem1", data[spec].level3.sem1, savedState);
      renderGrid("lvl3-sem2", data[spec].level3.sem2, savedState);
      renderGrid("lvl4-sem1", data[spec].level4.sem1, savedState);
      renderGrid("lvl4-sem2", data[spec].level4.sem2, savedState);
    });
  });
});

// ======== Save Button (unchanged) ========
document.getElementById("save-btn")?.addEventListener("click", async () => {
  if (!currentUser) {
    alert(" Please log in first.");
    return;
  }

  const tiles = document.querySelectorAll(".course-tile");
  const courses = [];

  tiles.forEach(tile => {
    const code = tile.querySelector(".course-code").textContent;
    const name = tile.querySelector(".course-name").textContent;
    let status = "none";
    if (tile.classList.contains("selected")) status = "selected";
    else if (tile.classList.contains("saved")) status = "saved";
    
    if (status !== "none") {
      courses.push({ code, name, status });
    }
  });

  const gpa = parseFloat(localStorage.getItem("userGPA")) || null;
  const specialization = localStorage.getItem("selectedSpecialization") || "";

  try {
    const res = await fetch('/save-courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses, gpa, specialization })
    });
    const data = await res.json();
    alert(data.message || "✅ Saved successfully to server!");
  } catch (err) {
    alert(" Failed to save to server.");
  }
});

// ======== Analyze Button (unchanged) ========
document.getElementById("analyze-btn")?.addEventListener("click", async () => {
  const gpaStr = localStorage.getItem("userGPA");
  if (!gpaStr) {
    alert(" Please enter and save your GPA first.");
    return;
  }
  const gpa = parseFloat(gpaStr);
  if (isNaN(gpa) || gpa < 0 || gpa > 4) {
    alert(" Invalid GPA. Please enter a value between 0 and 4.");
    return;
  }

  const savedTiles = document.querySelectorAll(".course-tile.saved");
  const completed = Array.from(savedTiles).map(tile => {
    return tile.querySelector(".course-name").textContent.trim();
  }).filter(name => name.length > 0);

  if (completed.length === 0) {
    alert("⚠️ Please mark at least one course as 'saved' (completed).");
    return;
  }

  try {
    const response = await fetch('/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        gpa: gpa, 
        completed: completed 
      })
    });

    if (!response.ok) {
      const err = await response.json();
      alert(" Server error: " + (err.error || "Unknown error"));
      return;
    }

    const result = await response.json();
    const resultsDiv = document.getElementById('recommendation-results');
    const contentDiv = document.getElementById('recommendation-content');

    if (!result.length) {
      contentDiv.innerHTML = `
        <div style="text-align: center; padding: 24px; background: #fff8f8; border-radius: 10px; border: 1px solid #ffebee;">
          <p style="color: #c53030; font-weight: 600; margin: 0;">No courses recommended based on your completed courses and GPA.</p>
        </div>
      `;
    } else {
      let tableHTML = `
        <table style="width: 100%; border-collapse: collapse; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
          <thead>
            <tr style="background: #2c5aa0; color: white;">
              <th style="padding: 14px 16px; text-align: left; font-weight: 700; font-size: 16px;">Course Name</th>
              <th style="padding: 14px 16px; text-align: center; font-weight: 700; font-size: 16px;">Hours</th>
            </tr>
          </thead>
          <tbody>
      `;

      result.forEach((course) => {
        tableHTML += `
          <tr style="border-bottom: 1px solid #edf2f7;">
            <td style="padding: 14px 16px; color: #1a202c; font-weight: 600; font-size: 15px;">${course.name}</td>
            <td style="padding: 14px 16px; text-align: center; color: #2b6cb0; font-weight: 700; font-size: 15px;">${course.num}</td>
          </tr>
        `;
      });

      tableHTML += `</tbody></table>`;
      contentDiv.innerHTML = tableHTML;
    }

    resultsDiv.style.display = 'block';
    resultsDiv.scrollIntoView({ behavior: 'smooth' });

  } catch (error) {
    console.error("Error:", error);
    alert(" Could not connect to the server. Make sure it's running!");
  }
});

// ===== Back to Home =====
document.getElementById("back-home-btn")?.addEventListener("click", () => {
  window.location.href = "/";
});

// ===== Toggle GPA Popup =====
document.getElementById("gpa-btn")?.addEventListener("click", () => {
  document.getElementById("gpa-popup")?.classList.toggle("hidden");
});

// ===== GPA Logic =====
document.getElementById("save-gpa-btn")?.addEventListener("click", () => {
  const gpaInput = document.getElementById("gpa-input");
  const gpaDisplay = document.getElementById("gpa-display");
  const gpa = parseFloat(gpaInput.value);

  if (isNaN(gpa) || gpa < 0 || gpa > 4) {
    gpaDisplay.textContent = " Enter a valid GPA (0.00 - 4.00)";
    return;
  }

  localStorage.setItem("userGPA", gpa.toFixed(2));
  gpaDisplay.textContent = ` GPA Saved: ${gpa.toFixed(2)}`;
});