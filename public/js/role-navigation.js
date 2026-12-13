/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
(async function () {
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
      credentials: "same-origin",
    });
    if (response.status === 401) {
      location.replace("/login.html");
      return;
    }
    if (!response.ok) return;
    const payload = await response.json();
    const role = String(payload.user?.role || "").toLowerCase();
    if (!allowed[role]) return;
    const current = location.pathname.split("/").pop() || "dashboard.html";
    if (!allowed[role].includes(current)) {
      location.replace(role === "admin" ? "/admin.html" : "/dashboard.html");
      return;
    }
    document
      .querySelectorAll(".sidebar-nav .nav-link, [data-roles]")
      .forEach((element) => {
        const href = element.getAttribute("href");
        const roleList = element.dataset.roles
          ? element.dataset.roles.split(/\s+/)
          : null;
        if (href && !allowed[role].includes(href)) element.hidden = true;
        if (roleList && !roleList.includes(role)) element.hidden = true;
      });
    const labels = {
      owner: "Owner workspace",
      beneficiary: "Beneficiary workspace",
      lawyer: "Legal review workspace",
      admin: "System administration",
    };
    const sidebarLabel = document.querySelector(".sidebar-label");
    if (sidebarLabel) sidebarLabel.textContent = labels[role] || "WORKSPACE";
    const active = document.querySelector(".sidebar-nav .nav-link.active");
    if (active) active.setAttribute("aria-current", "page");
  } catch (error) {
    console.error("Role navigation could not be initialized:", error);
  }
})();
