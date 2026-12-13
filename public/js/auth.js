/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const authMessage = document.getElementById("authMessage");

// این تابع درخواست مربوط به ورود یا ثبت‌نام را به سرور می‌فرستد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

async function sendAuthRequest(endpoint, data) {
  const response = await fetch(`/api/auth/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "same-origin",
    body: JSON.stringify(data),
  });

  return await response.json();
}

// این تابع پیام مناسب را به کاربر نشان می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function showMessage(message) {
  authMessage.textContent = message;
}

// این تابع فرم موردنظر را نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function showForm(formToShow) {
  loginForm.hidden = formToShow !== loginForm;
  registerForm.hidden = formToShow !== registerForm;

  loginTab.classList.toggle("active", formToShow === loginForm);
  registerTab.classList.toggle("active", formToShow === registerForm);
  loginTab.setAttribute("aria-selected", String(formToShow === loginForm));
  registerTab.setAttribute(
    "aria-selected",
    String(formToShow === registerForm),
  );

  showMessage("");
}

loginTab.addEventListener("click", () => {
  showForm(loginForm);
});

registerTab.addEventListener("click", () => {
  showForm(registerForm);
});

// Login
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  try {
    const result = await sendAuthRequest("login", {
      email,
      password,
    });

    if (result.success) {
      window.location.href =
        result.user?.role === "admin" ? "/admin.html" : "/dashboard.html";
    } else {
      showMessage(result.message);
    }
  } catch (error) {
    showMessage("Could not connect to the server.");
  }
});

// Register
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullName = document.getElementById("registerName").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  try {
    const result = await sendAuthRequest("register", {
      fullName,
      email,
      password,
    });

    if (result.success) {
      window.location.href =
        result.user?.role === "admin" ? "/admin.html" : "/dashboard.html";
    } else {
      showMessage(result.message);
    }
  } catch (error) {
    showMessage("Could not connect to the server.");
  }
});

// Check existing session
// این تابع وضعیت نشست کاربر را بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function checkSession() {
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin",
    });

    if (response.ok) {
      window.location.href = "/dashboard.html";
    }
  } catch (error) {
    console.error("Session check failed:", error);
  }
}

checkSession();

// Default location used by the demo data.
