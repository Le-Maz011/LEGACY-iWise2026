const healthById = (id) => document.getElementById(id);
async function loadSystemHealth() {
  const message = healthById("healthMessage");
  message.textContent = "Running read-only checks…";
  try {
    const response = await fetch("/api/admin/health", {
      credentials: "same-origin",
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    if (response.status === 403) {
      location.href = "/dashboard.html";
      return;
    }
    if (!response.ok)
      throw new Error(
        data.message || "Could not complete the system health check.",
      );
    healthById("healthStatus").textContent =
      data.status === "healthy" ? "Healthy" : "Needs attention";
    healthById("databaseIntegrity").textContent = data.databaseIntegrity;
    healthById("foreignKeyViolations").textContent = data.foreignKeyViolations;
    healthById("invitationTables").textContent =
      `${data.invitationTables.length}/2 available`;
    const last = data.lastActivity;
    const action = last ? String(last.action || "").replaceAll("_", " ") : "";
    const translatedAction = window.LEGACY_TRANSLATE
      ? window.LEGACY_TRANSLATE(action)
      : action;
    healthById("lastActivity").textContent = last
      ? `${translatedAction}: ${window.LEGACY_TRANSLATE_AUDIT_DETAILS ? window.LEGACY_TRANSLATE_AUDIT_DETAILS(last.details) : last.details} · ${last.created_at}`
      : "No activity has been recorded yet.";
    healthById("checkedAt").textContent =
      `Checked ${new Date(data.checkedAt).toLocaleString()}`;
    message.textContent =
      "System checks completed. This is a limited diagnostic, not a complete security audit.";
  } catch (error) {
    message.textContent = error.message;
  }
}
healthById("refreshHealthButton").addEventListener("click", loadSystemHealth);
loadSystemHealth();
