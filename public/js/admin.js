/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const $ = (id) => document.getElementById(id);
const esc = (value) =>
  String(value ?? "—").replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        ch
      ],
  );
const date = (value) =>
  value
    ? new Date(String(value).replace(" ", "T") + "Z").toLocaleString()
    : "—";
// این تابع بخش مربوط به «loadAdmin» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadAdmin() {
  const message = $("adminMessage");
  message.textContent = "Loading system data...";
  try {
    const me = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (me.status === 401) {
      location.href = "/login.html";
      return;
    }
    const session = await me.json();
    if (session.user?.role !== "admin") {
      location.href = "/dashboard.html";
      return;
    }
    const response = await fetch("/api/admin/overview", {
      credentials: "same-origin",
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not load overview.");
    const s = data.stats;
    for (const [id, value] of Object.entries({
      usersCount: s.users,
      ownersCount: s.owners,
      beneficiariesCount: s.beneficiaries,
      lawyersCount: s.lawyers,
      assetsCount: s.assets,
      requestsCount: s.requests,
      pendingCount: s.pending,
      executedCount: s.executed,
    }))
      $(id).textContent = value;
    $("assetsBody").innerHTML =
      data.assets
        .map(
          (a) =>
            `<tr><td>${esc(a.name)}</td><td>${esc(a.asset_type)}</td><td>${esc(a.owner_name)}</td><td>€${Number(a.estimated_value || 0).toLocaleString()}</td></tr>`,
        )
        .join("") || '<tr><td colspan="4">No assets registered.</td></tr>';
    $("requestsBody").innerHTML =
      data.requests
        .map(
          (r) =>
            `<tr><td>#${r.id}</td><td>${esc(r.asset_name)}</td><td>${esc(r.beneficiary_name)}</td><td>${esc(r.status)}</td><td class="${r.lawyer_verified ? "ok" : "no"}">${r.lawyer_verified ? "Verified" : "Not verified"}</td></tr>`,
        )
        .join("") || '<tr><td colspan="6">No requests found.</td></tr>';
    $("auditBody").innerHTML =
      data.audit
        .map(
          (a) =>
            `<tr><td>${date(a.created_at)}</td><td>${esc(a.user_name || "System")}</td><td>${esc(window.LEGACY_TRANSLATE ? window.LEGACY_TRANSLATE(String(a.action || "").replaceAll("_", " ")) : a.action)}</td><td>${esc(window.LEGACY_TRANSLATE_AUDIT_DETAILS ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(a.details || "—") : a.details)}</td></tr>`,
        )
        .join("") || '<tr><td colspan="4">No activity recorded.</td></tr>';
    message.textContent =
      "System overview updated. Administrator access is read-only for assets and transfers.";
  } catch (error) {
    message.textContent = error.message;
  }
}
$("refreshButton").addEventListener("click", loadAdmin);
loadAdmin();
