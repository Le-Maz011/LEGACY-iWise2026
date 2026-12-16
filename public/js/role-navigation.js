/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script checks on every page which pages the role of the user may open.
// It also hides sidebar links that do not belong to the role.
(async function () {
  // Pages that each role is allowed to open.
  const allowed = {
    owner: [
      "dashboard.html",
      "guide.html",
      "assets.html",
      "beneficiaries.html",
      "transfers.html",
      "requests.html",
      "documents.html",
      "audit.html",
      "profile.html",
    ],
    beneficiary: [
      "dashboard.html",
      "guide.html",
      "assets.html",
      "beneficiaries.html",
      "transfers.html",
      "requests.html",
      "documents.html",
      "audit.html",
      "profile.html",
    ],
    lawyer: [
      "dashboard.html",
      "guide.html",
      "assets.html",
      "beneficiaries.html",
      "transfers.html",
      "requests.html",
      "documents.html",
      "audit.html",
      "profile.html",
    ],
    admin: [
      "admin.html",
      "admin-health.html",
      "admin-audit.html",
      "admin-guide.html",
      "admin-profile.html",
    ],
  };
  try {
    const response = await fetch("/api/auth/me", {
      credentials: "same-origin", // Send the session cookie.
    });
    // Not logged in: go to the login page.
    if (response.status === 401) {
      location.replace("/login.html");
      return;
    }
    // Other errors: do nothing. The page itself still checks access.
    if (!response.ok) return;
    const payload = await response.json(); // The answer with the user data.
    const role = String(payload.user?.role || "").toLowerCase(); // Role in lowercase.
    if (!allowed[role]) return; // Unknown role: leave the page as it is.
    // Current page file name, for example "assets.html".
    const current = location.pathname.split("/").pop() || "dashboard.html";
    // Wrong page for this role: send the user to the start page of his role.
    if (!allowed[role].includes(current)) {
      location.replace(role === "admin" ? "/admin.html" : "/dashboard.html");
      return;
    }
    // For every sidebar link and every element with data-roles: hide it when the role may not see it.
    document
      .querySelectorAll(".sidebar-nav .nav-link, [data-roles]")
      .forEach((element) => {
        const href = element.getAttribute("href"); // Link target, or null.
        // data-roles is a space-separated list of role names.
        const roleList = element.dataset.roles
          ? element.dataset.roles.split(/\s+/)
          : null;
        if (href && !allowed[role].includes(href)) element.hidden = true; // Link to a page of another role.
        if (roleList && !roleList.includes(role)) element.hidden = true; // Element is for another role.
      });
    // Text shown at the top of the sidebar for each role.
    const labels = {
      owner: "Owner workspace",
      beneficiary: "Beneficiary workspace",
      lawyer: "Legal review workspace",
      admin: "System administration",
    };
    const sidebarLabel = document.querySelector(".sidebar-label"); // Sidebar title element.
    if (sidebarLabel) sidebarLabel.textContent = labels[role] || "WORKSPACE";
    // Mark the active link for screen readers.
    const active = document.querySelector(".sidebar-nav .nav-link.active");
    if (active) active.setAttribute("aria-current", "page");
  } catch (error) {
    // Network problem: write it to the browser console. The page stays usable.
    console.error("Role navigation could not be initialized:", error);
  }
})();
