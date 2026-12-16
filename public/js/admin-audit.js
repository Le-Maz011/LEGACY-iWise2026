/* این فایل بخشی از لگاسی است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on admin-audit.html and loads the system-wide audit log for an administrator.
const tableBody = document.getElementById("auditTableBody"); // Table body for the log rows.
const count = document.getElementById("auditCount"); // Text that shows how many events exist.
const empty = document.getElementById("auditEmpty"); // Empty-state message.
const message = document.getElementById("pageMessage"); // Error message line.
const refreshButton = document.getElementById("refreshAuditButton"); // Refresh button.

// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// formatDate: turn a database UTC time ("YYYY-MM-DD HH:MM:SS") into a local date string.
function formatDate(value) {
  if (!value) return "—"; // No value: show a dash.
  const date = new Date(value.replace(" ", "T") + "Z"); // Add the T and Z so the browser reads UTC.
  return Number.isNaN(date.getTime())
    ? value // Bad date: show the raw text.
    : date.toLocaleString(document.documentElement.lang || "en-US"); // Use the page language.
}

// این تابع گزارش فعالیت‌های مدیریتی را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadSystemAudit: read /api/audit and build the table rows.
async function loadSystemAudit() {
  message.textContent = ""; // Clear the old error text.
  try {
    const response = await fetch("/api/audit", { credentials: "same-origin" }); // Send the session cookie.
    const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.
    // Not logged in: go to the login page.
    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }
    // Not allowed (not an admin): go to the dashboard.
    if (response.status === 403) {
      window.location.href = "/dashboard.html";
      return;
    }
    // Any other error: show the message from the server.
    if (!response.ok)
      throw new Error(data.message || "Could not load the audit log.");

    const logs = data.logs || []; // The list of log rows, or an empty list.
    // Show "1 recorded event" or "N recorded events", translated when the helper exists.
    count.textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(
          logs.length === 1
            ? "{{count}} recorded event"
            : "{{count}} recorded events",
          { count: logs.length },
        )
      : `${logs.length} recorded event${logs.length === 1 ? "" : "s"}`;
    empty.hidden = logs.length !== 0; // Show the empty message only when there are no rows.
    tableBody.replaceChildren(); // Remove the old table rows.
    // Build one table row for each log entry.
    logs.forEach((log) => {
      const row = document.createElement("tr"); // The new row.
      // Five cell values: action, details, user name, user email, date.
      const values = [
        // Action text: underscores become spaces, then translate when possible.
        window.LEGACY_TRANSLATE
          ? window.LEGACY_TRANSLATE(
              String(log.action || "ACTIVITY").replaceAll("_", " "),
            )
          : String(log.action || "ACTIVITY").replaceAll("_", " "),
        // Details text: translated when possible.
        window.LEGACY_TRANSLATE_AUDIT_DETAILS
          ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(log.details || "—")
          : log.details || "—",
        log.user_name || "System", // System when no user is attached.
        log.user_email || "—",
        formatDate(log.created_at), // Local date text.
      ];
      // Add one <td> for each value.
      values.forEach((value, index) => {
        const cell = document.createElement("td");
        if (index === 0) {
          // First cell: put the action inside a small pill element.
          const pill = document.createElement("span");
          pill.className = "action-pill";
          pill.textContent = value;
          cell.append(pill);
        } else cell.textContent = value; // Other cells: plain text.
        row.append(cell); // Add the cell to the row.
      });
      tableBody.append(row); // Add the row to the table body.
    });
  } catch (error) {
    // Show the error text on the page.
    message.textContent = error.message;
  }
}
refreshButton.addEventListener("click", loadSystemAudit); // Refresh button reloads the list.
loadSystemAudit(); // Load the log when the page opens.
