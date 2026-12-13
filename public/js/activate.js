/* این فایل بخشی از لگاسی است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const activationForm = document.getElementById("activationForm");
const activationMessage = document.getElementById("activationMessage");

activationForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = document.getElementById("activationPassword").value;
  const confirmPassword = document.getElementById(
    "activationPasswordConfirm",
  ).value;
  if (password !== confirmPassword) {
    activationMessage.textContent = "The passwords do not match.";
    return;
  }
  if (password.length < 12) {
    activationMessage.textContent = "Use at least 12 characters.";
    return;
  }

  const type = document.getElementById("accountType").value;
  const endpoint =
    type === "lawyer" ? "/api/lawyers/activate" : "/api/beneficiaries/activate";
  const button = activationForm.querySelector("button[type='submit']");
  button.disabled = true;
  activationMessage.textContent = "Activating account...";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: document.getElementById("activationTokenInput").value.trim(),
        password,
      }),
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not activate account.");
    activationMessage.textContent = data.message + " Redirecting to login...";
    activationForm.reset();
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1400);
  } catch (error) {
    if (error instanceof TypeError) {
      activationMessage.textContent =
        "Could not reach LEGACY. Open this page through http://localhost:3000/activate.html (not as a file), and make sure the LEGACY server is running.";
    } else {
      activationMessage.textContent = error.message;
    }
  } finally {
    button.disabled = false;
  }
});
