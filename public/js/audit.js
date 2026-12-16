/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on audit.html and loads the activity history that the current user may see.
const tableBody = document.getElementById("auditTableBody"); // Table body for the log rows.
const count = document.getElementById("auditCount"); // Text that shows how many events exist.
const empty = document.getElementById("auditEmpty"); // Empty-state message.
const pageMessage = document.getElementById("pageMessage"); // Error message line.

// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// formatDate: turn a database UTC time ("YYYY-MM-DD HH:MM:SS") into a local date string.
function formatDate(value) {
  if (!value) return "—"; // No value: show a dash.
  const date = new Date(value.replace(" ", "T") + "Z"); // Add the T and Z so the browser reads UTC.
  return Number.isNaN(date.getTime())
    ? value // Bad date: show the raw text.
    : date.toLocaleString(document.documentElement.lang || "en-US"); // Use the page language.
}

// این تابع گزارش فعالیت‌ها را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadAuditLog: read /api/audit and build the table rows.
async function loadAuditLog() {
  try {
    const response = await fetch("/api/audit", { credentials: "same-origin" }); // Send the session cookie.
    const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.

    // Not logged in: go to the login page.
    if (response.status === 401) {
      window.location.href = "/login.html";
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
      const action = document.createElement("td"); // First cell: the action.
      const details = document.createElement("td"); // Second cell: the details text.
      const user = document.createElement("td"); // Third cell: the user name.
      const date = document.createElement("td"); // Fourth cell: the date.

      // Action text is placed inside a small pill element.
      const pill = document.createElement("span");
      pill.className = "action-pill";
      // Underscores become spaces, then translate when possible.
      pill.textContent = window.LEGACY_TRANSLATE
        ? window.LEGACY_TRANSLATE(
            String(log.action || "ACTIVITY").replaceAll("_", " "),
          )
        : String(log.action || "ACTIVITY").replaceAll("_", " ");
      action.append(pill); // Put the pill inside the first cell.
      // Details: translated when possible.
      details.textContent = window.LEGACY_TRANSLATE_AUDIT_DETAILS
        ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(log.details || "—")
        : log.details || "—";
      // User name, or the email, or "System" when the row has no user.
      user.textContent = log.user_name || log.user_email || "System";
      date.textContent = formatDate(log.created_at); // Local date text.
      row.append(action, details, user, date); // Put the four cells in the row.
      tableBody.append(row); // Add the row to the table body.
    });
  } catch (error) {
    // Show the error text on the page.
    pageMessage.textContent = error.message;
  }
}

loadAuditLog(); // Load the log when the page opens.
