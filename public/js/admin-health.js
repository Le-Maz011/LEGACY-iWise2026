// This script runs on admin-health.html. It asks /api/admin/health for a read-only database report.
const healthById = (id) => document.getElementById(id); // Short helper for getElementById.
// loadSystemHealth: fetch the health report and fill the page fields.
async function loadSystemHealth() {
  const message = healthById("healthMessage"); // Status line on the page.
  message.textContent = "Running read-only checks…";
  try {
    const response = await fetch("/api/admin/health", {
      credentials: "same-origin", // Send the session cookie.
    });
    const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.
    // Not logged in: go to the login page.
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    // Not an admin: go to the dashboard.
    if (response.status === 403) {
      location.href = "/dashboard.html";
      return;
    }
    // Any other error: show the server message.
    if (!response.ok)
      throw new Error(
        data.message || "Could not complete the system health check.",
      );
    // Overall status: "healthy" only when the database is fine.
    healthById("healthStatus").textContent =
      data.status === "healthy" ? "Healthy" : "Needs attention";
    // Database file check result ("ok" or an error text).
    healthById("databaseIntegrity").textContent =
      data.databaseIntegrity === "ok" && window.LEGACY_TRANSLATE
        ? window.LEGACY_TRANSLATE("ok")
        : data.databaseIntegrity;
    // Number of rows that point to a missing parent row.
    healthById("foreignKeyViolations").textContent = data.foreignKeyViolations;
    // How many of the two invitation tables exist.
    healthById("invitationTables").textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate("{{count}}/2 available", {
          count: data.invitationTables.length,
        })
      : `${data.invitationTables.length}/2 available`;
    const last = data.lastActivity; // Newest audit log row, or null.
    // Action text with underscores changed to spaces.
    const action = last ? String(last.action || "").replaceAll("_", " ") : "";
    // Translate the action when the helper exists.
    const translatedAction = window.LEGACY_TRANSLATE
      ? window.LEGACY_TRANSLATE(action)
      : action;
    // One line with action, details and time, or a short empty text.
    healthById("lastActivity").textContent = last
      ? `${translatedAction}: ${window.LEGACY_TRANSLATE_AUDIT_DETAILS ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(last.details) : last.details} · ${last.created_at}`
      : "No activity has been recorded yet.";
    // When the check ran, in local time.
    const checkedTime = new Date(data.checkedAt).toLocaleString();
    healthById("checkedAt").textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate("Checked {{date}}", {
          date: checkedTime,
        })
      : `Checked ${checkedTime}`;
    message.textContent =
      "System checks completed. This is a limited diagnostic, not a complete security audit.";
  } catch (error) {
    // Show the error text on the page.
    message.textContent = error.message;
  }
}
healthById("refreshHealthButton").addEventListener("click", loadSystemHealth); // Refresh button.
loadSystemHealth(); // Load the report when the page opens.
