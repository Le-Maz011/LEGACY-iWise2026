/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on profile.html: load the profile, change the name, change the password and sign out.
const profileForm = document.getElementById("profileForm"); // Form for the full name.
const passwordForm = document.getElementById("passwordForm"); // Form for the password change.
const profileMessage = document.getElementById("profileMessage"); // Message line under the forms.
const logoutButton = document.getElementById("logoutButton"); // Sign-out button.

// Display messages
// این تابع پیام مناسب را به کاربر نشان می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// showMessage: show a text message. Red for errors, gold for normal messages.
function showMessage(message, isError = false) {
  profileMessage.textContent = message;
  profileMessage.classList.toggle("is-error", isError);
}

// Send api requests
// این تابع درخواست را به سرور می‌فرستد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// sendRequest: one helper for JSON API calls. It adds the session cookie and JSON type.
// It throws an Error with the server message when the response is not OK.
async function sendRequest(url, method = "GET", data = null) {
  const options = {
    method, // HTTP method: GET, POST or PATCH.
    credentials: "same-origin", // Send the session cookie.
    headers: {
      "Content-Type": "application/json",
    },
  };

  // Add the JSON body only when data is given.
  if (data) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(url, options);

  const result = await response.json(); // Read the JSON answer.

  // Any non-2xx answer is an error. Keep the HTTP status for the caller.
  if (!response.ok) {
    const error = new Error(result.message || "Something went wrong.");
    error.status = response.status;
    throw error;
  }

  return result; // The safe data from the server.
}

// Load profile information
// این تابع اطلاعات پروفایل را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadProfile: read /api/auth/profile and fill the profile page.
async function loadProfile() {
  try {
    const result = await sendRequest("/api/auth/profile"); // Read the current user data.
    const user = result.user;

    document.getElementById("displayName").textContent = user.fullName; // Large name heading.
    // Role text: translate when the translation helper exists.
    document.getElementById("displayRole").textContent = window.legacyTranslate
      ? window.legacyTranslate(user.role)
      : user.role;
    document.getElementById("accountId").textContent = user.id; // Account number.
    document.getElementById("accountEmail").textContent = user.email; // Email text.

    document.getElementById("email").value = user.email; // Email field in the form.
    document.getElementById("fullName").value = user.fullName; // Name field in the form.

    // Account creation date in local date format, or "Unavailable".
    document.getElementById("createdAt").textContent = user.createdAt
      ? new Date(user.createdAt + " UTC").toLocaleDateString(
          document.documentElement.lang || undefined,
        )
      : "Unavailable";

    // Initials: first letter of the first two words, in uppercase.
    const initials = user.fullName
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();

    document.getElementById("profileInitials").textContent = initials; // Avatar text.
  } catch (error) {
    showMessage(error.message, true); // Show the error in red.

    // When the session is gone, go to the login page.
    if (error.message.toLowerCase().includes("log in")) {
      window.location.href = "login.html";
    }
    // The translated session message no longer contains "log in", so also check the status.
    if (error.status === 401) {
      window.location.href = "login.html";
    }
  }
}

// Update personal information
// Handle the name form. PATCH /api/auth/profile saves the new full name.
profileForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload.

  const fullName = document.getElementById("fullName").value.trim(); // New name, without extra spaces.

  try {
    const result = await sendRequest("/api/auth/profile", "PATCH", {
      fullName,
    });

    showMessage(result.message); // Show the success message.

    await loadProfile(); // Reload the page data with the new name.
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Change password
// Handle the password form. The server checks the current password again.
passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload.

  const currentPassword = document.getElementById("currentPassword").value; // Old password.

  const newPassword = document.getElementById("newPassword").value; // New password.

  const confirmPassword = document.getElementById("confirmPassword").value; // New password again.

  // The new password must have at least 10 characters. Stop here when it is shorter.
  if (newPassword.length < 10) {
    return showMessage(
      "Your new password must contain at least 10 characters.",
      true,
    );
  }

  // Both new password fields must match.
  if (newPassword !== confirmPassword) {
    return showMessage("The new passwords do not match.", true);
  }

  try {
    const result = await sendRequest("/api/auth/change-password", "POST", {
      currentPassword,
      newPassword,
      confirmPassword,
    });

    showMessage(result.message); // Show the success message.

    passwordForm.reset(); // Clear the three password fields.
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Sign out
// Handle the sign-out button. POST /api/auth/logout ends the session on the server.
logoutButton.addEventListener("click", async () => {
  try {
    await sendRequest("/api/auth/logout", "POST");

    window.location.href = "login.html"; // Go to the login page after logout.
  } catch (error) {
    showMessage(error.message, true);
  }
});

// Run when page loads
loadProfile(); // Load the profile data when the page opens.
