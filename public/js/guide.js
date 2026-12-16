/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
/* راهنمای نقش‌ها: فقط محتوای نقش کاربر واردشده نمایش داده می‌شود. */
/* بعد از دریافت نقش از API، پیام با واژه‌نامه زبان انتخاب‌شده ترجمه می‌شود. */
// This script runs on guide.html and shows only the guide section that belongs to the role of the user.
(async function () {
  const sections = [...document.querySelectorAll("[data-role]")]; // All guide sections with a role name.
  const note = document.getElementById("guideRoleNote"); // Note line above the guide.
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin", // Send the session cookie.
    });
    if (!response.ok) throw new Error("Session unavailable"); // Not logged in.
    const payload = await response.json(); // The answer with the user data.
    const role = String(payload.user?.role || "").toLowerCase(); // Role in lowercase.
    // Find the guide section for this role.
    const active = sections.find((section) => section.dataset.role === role);
    if (!active) throw new Error("Unsupported role"); // No section for this role.
    active.classList.add("is-current"); // Show only this section (the CSS hides the others).
    // Show a short note about the role, translated when the helper exists.
    note.textContent = window.LEGACY_TRANSLATE
      ? window.LEGACY_TRANSLATE(
          `This guide is showing the instructions for your ${role} account.`,
        )
      : `This guide is showing the instructions for your ${role} account.`;
  } catch (error) {
    // Role could not be checked: show an error and make every section visible.
    const message =
      "Your role could not be verified. Please sign in again to view the correct guide.";
    note.textContent = window.LEGACY_TRANSLATE
      ? window.LEGACY_TRANSLATE(message)
      : message;
    sections.forEach((section) => section.classList.add("is-current"));
  }
})();
