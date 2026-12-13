/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const profileForm = document.getElementById("profileForm");
const passwordForm = document.getElementById("passwordForm");
const profileMessage = document.getElementById("profileMessage");
const logoutButton = document.getElementById("logoutButton");

// Display messages
// این تابع پیام مناسب را به کاربر نشان می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function showMessage(message, isError = false) {
  profileMessage.textContent = message;
  profileMessage.style.color = isError ? "#e58b8b" : "#d6ad65";
}

// Send api requests
// این تابع درخواست را به سرور می‌فرستد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function sendRequest(url, method = "GET", data = null) {
  const options = {
    method,
    credentials: "same-origin",
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

// Load profile information
// این تابع اطلاعات پروفایل را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadProfile() {
  try {
    const result = await sendRequest("/api/auth/profile");
    const user = result.user;

    document.getElementById("displayName").textContent = user.fullName;
    document.getElementById("displayRole").textContent = window.legacyTranslate
      ? window.legacyTranslate(user.role)
      : user.role;
    document.getElementById("accountId").textContent = user.id;
    document.getElementById("accountEmail").textContent = user.email;

    document.getElementById("email").value = user.email;
    document.getElementById("fullName").value = user.fullName;

    document.getElementById("createdAt").textContent = user.createdAt
      ? new Date(user.createdAt + " UTC").toLocaleDateString()
      : "Unavailable";

    const initials = user.fullName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    document.getElementById("profileInitials").textContent = initials;
  } catch (error) {
    showMessage(error.message, true);

    if (error.message.toLowerCase().includes("log in")) {
      window.location.href = "login.html";
    }
  }
}

// Update personal information
profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();

  try {
    const result = await sendRequest("/api/auth/profile", "PATCH", {
      fullName,
    });

    showMessage(result.message);

    await loadProfile();
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Change password
passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const currentPassword = document.getElementById("currentPassword").value;

  const newPassword = document.getElementById("newPassword").value;

  const confirmPassword = document.getElementById("confirmPassword").value;

  if (newPassword.length < 10) {
    return showMessage(
      "Your new password must contain at least 10 characters.",
      true,
    );
  }

  if (newPassword !== confirmPassword) {
    return showMessage("The new passwords do not match.", true);
  }

  try {
    const result = await sendRequest("/api/auth/change-password", "POST", {
      currentPassword,
      newPassword,
      confirmPassword,
    });

    showMessage(result.message);

    passwordForm.reset();
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Sign out
logoutButton.addEventListener("click", async () => {
  try {
    await sendRequest("/api/auth/logout", "POST");

    window.location.href = "login.html";
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Run when page loads
loadProfile();
