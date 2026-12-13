/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const tableBody = document.getElementById("auditTableBody");
const count = document.getElementById("auditCount");
const empty = document.getElementById("auditEmpty");
const pageMessage = document.getElementById("pageMessage");

// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value.replace(" ", "T") + "Z");
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(document.documentElement.lang || "en-US");
}

// این تابع گزارش فعالیت‌ها را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

async function loadAuditLog() {
  try {
    const response = await fetch("/api/audit", { credentials: "same-origin" });
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }
    if (!response.ok)
      throw new Error(data.message || "Could not load the audit log.");

    const logs = data.logs || [];
    count.textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(
          logs.length === 1
            ? "{{count}} recorded event"
            : "{{count}} recorded events",
          { count: logs.length },
        )
      : `${logs.length} recorded event${logs.length === 1 ? "" : "s"}`;
    empty.hidden = logs.length !== 0;
    tableBody.replaceChildren();

    logs.forEach((log) => {
      const row = document.createElement("tr");
      const action = document.createElement("td");
      const details = document.createElement("td");
      const user = document.createElement("td");
      const date = document.createElement("td");

      const pill = document.createElement("span");
      pill.className = "action-pill";
      pill.textContent = window.LEGACY_TRANSLATE
        ? window.LEGACY_TRANSLATE(
            String(log.action || "ACTIVITY").replaceAll("_", " "),
          )
        : String(log.action || "ACTIVITY").replaceAll("_", " ");
      action.append(pill);
      details.textContent = window.LEGACY_TRANSLATE_AUDIT_DETAILS
        ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(log.details || "—")
        : log.details || "—";
      user.textContent = log.user_name || log.user_email || "System";
      date.textContent = formatDate(log.created_at);
      row.append(action, details, user, date);
      tableBody.append(row);
    });
  } catch (error) {
    pageMessage.textContent = error.message;
  }
}

loadAuditLog();
