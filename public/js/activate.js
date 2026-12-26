/* این فایل بخشی از لگاسی است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on activate.html: an invited beneficiary or lawyer sets a password with a token.
const activationForm = document.getElementById("activationForm"); // The activation form.
const activationMessage = document.getElementById("activationMessage"); // Text area for messages.

// Handle the form submit. fetch() sends the token and password to the API.
activationForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload on form submit.
  const password = document.getElementById("activationPassword").value; // First password field.
  const confirmPassword = document.getElementById(
    "activationPasswordConfirm",
  ).value; // Second password field.
  // Both passwords must be the same.
  if (password !== confirmPassword) {
    activationMessage.textContent = "The passwords do not match.";
    return;
  }
  // The password must have at least 12 characters.
  if (password.length < 12) {
    activationMessage.textContent = "Use at least 12 characters.";
    return;
  }

  // Pick the API route: lawyer accounts use /api/lawyers/activate, others use /api/beneficiaries/activate.
  const type = document.getElementById("accountType").value;
  const endpoint =
    type === "lawyer" ? "/api/lawyers/activate" : "/api/beneficiaries/activate";
  const button = activationForm.querySelector("button[type='submit']"); // Submit button.
  button.disabled = true; // Stop a second click while the request is running.
  activationMessage.textContent = "Activating account...";

  try {
    // Send JSON with the token from the form and the chosen password.
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: document.getElementById("activationTokenInput").value.trim(),
        password,
      }),
    });
    const data = await response.json(); // Read the JSON answer.
    // A non-2xx answer is an error. Use the server message when it exists.
    if (!response.ok)
      throw new Error(data.message || "Could not activate account.");
    const redirectText = window.LEGACY_TRANSLATE
      ? window.LEGACY_TRANSLATE("Redirecting to login...")
      : "Redirecting to login...";
    activationMessage.textContent = data.message + " " + redirectText;
    activationForm.reset(); // Clear the form fields.
    // Go to the login page after a short delay.
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1400);
  } catch (error) {
    // TypeError usually means the server could not be reached (for example the page was opened as a file).
    if (error instanceof TypeError) {
      activationMessage.textContent =
        "Could not reach LEGACY. Open this page through http://localhost:3000/activate.html (not as a file), and make sure the LEGACY server is running.";
    } else {
      activationMessage.textContent = error.message;
    }
  } finally {
    button.disabled = false; // Turn the button on again when the request is done.
  }
});
