document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // مسح أخطاء سابقة
  document.getElementById("idError").style.display = "none";
  document.getElementById("passwordError").style.display = "none";
  document.getElementById("signupMessage").textContent = "";

  const idNumber = document.getElementById("idNumber").value.trim();
  const password = document.getElementById("password").value;

  if (!idNumber) {
    document.getElementById("idError").textContent = "ID Number is required.";
    document.getElementById("idError").style.display = "block";
    return;
  }

  if (!password) {
    document.getElementById("passwordError").textContent = "Password is required.";
    document.getElementById("passwordError").style.display = "block";
    return;
  }

  try {
    const response = await fetch('/signup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        student_id: idNumber,
        password: password
      })
    });

    const data = await response.json();

    if (response.ok) {
      // نجاح التسجيل
      document.getElementById("signupMessage").innerHTML = '<p style="color: green;"> Account created! Redirecting to login...</p>';
      setTimeout(() => {
        window.location.href = "/login";
      }, 1500);
    } else {
      // فشل التسجيل (مثلاً: ID موجود)
      let errorMsg = "Sign up failed. ";
      if (data.error) {
        errorMsg += data.error;
      } else {
        errorMsg += "Please try again.";
      }
      document.getElementById("signupMessage").innerHTML = `<p style="color: #e74c3c;"> ${errorMsg}</p>`;
    }
  } catch (error) {
    console.error("Signup error:", error);
    document.getElementById("signupMessage").innerHTML = '<p style="color: #e74c3c;">Network error. Please try again.</p>';
  }
});