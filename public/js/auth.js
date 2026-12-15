/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This browser script powers login.html: it sends the login and register forms to the server.

// Find the login form in the page by its id.
const loginForm = document.getElementById("loginForm");
// Find the register form in the page by its id.
const registerForm = document.getElementById("registerForm");

// The "Login" tab button.
const loginTab = document.getElementById("loginTab");
// The "Register" tab button.
const registerTab = document.getElementById("registerTab");

// The paragraph where error or status messages are shown.
const authMessage = document.getElementById("authMessage");

// این تابع درخواست مربوط به ورود یا ثبت‌نام را به سرور می‌فرستد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Sends a POST request with JSON to /api/auth/<endpoint> and returns the parsed JSON answer.
async function sendAuthRequest(endpoint, data) {
  // fetch sends the HTTP request. "await" waits for the server's answer.
  const response = await fetch(`/api/auth/${endpoint}`, {
    method: "POST", // POST sends new data to the server.
    headers: {
      "Content-Type": "application/json", // Tell the server the body is JSON.
    },
    credentials: "same-origin", // Send the session cookie with the request.
    body: JSON.stringify(data), // Convert the JavaScript object into a JSON string.
  });

  return await response.json(); // Read the server's answer as a JavaScript object.
}

// این تابع پیام مناسب را به کاربر نشان می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Shows a message inside the message paragraph.
function showMessage(message) {
  authMessage.textContent = message; // textContent is safe: it shows text, not HTML.
}

// این تابع فرم موردنظر را نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Shows only one form and marks its tab as the active one.
function showForm(formToShow) {
  loginForm.hidden = formToShow !== loginForm; // Hide the login form if it is not the chosen one.
  registerForm.hidden = formToShow !== registerForm; // Hide the register form if it is not the chosen one.

  loginTab.classList.toggle("active", formToShow === loginForm); // Add the "active" style class when login is chosen.
  registerTab.classList.toggle("active", formToShow === registerForm); // Add the "active" style class when register is chosen.
  loginTab.setAttribute("aria-selected", String(formToShow === loginForm)); // Accessibility: tell screen readers which tab is selected.
  registerTab.setAttribute(
    "aria-selected",
    String(formToShow === registerForm), // The same accessibility flag for the register tab.
  );

  showMessage(""); // Clear any old message when the user switches forms.
}

// When the user clicks the Login tab, show the login form.
loginTab.addEventListener("click", () => {
  showForm(loginForm);
});

// When the user clicks the Register tab, show the register form.
registerTab.addEventListener("click", () => {
  showForm(registerForm);
});

// Login
// Run this function when the login form is submitted.
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the browser from reloading the page.

  const email = document.getElementById("loginEmail").value; // Read the email input.
  const password = document.getElementById("loginPassword").value; // Read the password input.

  try {
    // Ask the server to log the user in.
    const result = await sendAuthRequest("login", {
      email,
      password,
    });

    // If login worked, go to the correct start page for the user's role.
    if (result.success) {
      window.location.href =
        result.user?.role === "admin" ? "/admin.html" : "/dashboard.html"; // "?." does not crash if user is missing.
    } else {
      showMessage(result.message); // Login failed: show the reason from the server.
    }
  } catch (error) {
    // Network error, or the server did not answer.
    showMessage("Could not connect to the server.");
  }
});

// Register
// Run this function when the register form is submitted.
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the browser from reloading the page.

  const fullName = document.getElementById("registerName").value; // Read the name input.
  const email = document.getElementById("registerEmail").value; // Read the email input.
  const password = document.getElementById("registerPassword").value; // Read the password input.

  try {
    // Ask the server to create the account and start a session.
    const result = await sendAuthRequest("register", {
      fullName,
      email,
      password,
    });

    // If registration worked, go to the start page for the new user's role.
    if (result.success) {
      window.location.href =
        result.user?.role === "admin" ? "/admin.html" : "/dashboard.html";
    } else {
      showMessage(result.message); // Show the reason the server rejected the form.
    }
  } catch (error) {
    // Network error, or the server did not answer.
    showMessage("Could not connect to the server.");
  }
});

// Check existing session
// این تابع وضعیت نشست کاربر را بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// If the visitor is already logged in, do not show the login page again.
async function checkSession() {
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin", // Include the session cookie.
    });

    // HTTP 200 means a valid session exists, so send the browser to the dashboard.
    if (response.ok) {
      window.location.href = "/dashboard.html";
    }
  } catch (error) {
    console.error("Session check failed:", error); // Only log the problem; the login form still works.
  }
}

// Run the session check when the page loads.
checkSession();

// Default location used by the demo data.
