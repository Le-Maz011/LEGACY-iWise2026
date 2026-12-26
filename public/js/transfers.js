/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on transfers.html. It shows transfer conditions per asset, lets an owner edit them,
// assigns lawyers to assets, and creates lawyer invitations.
const assetSelect = document.getElementById("assetSelect"); // Dropdown with the assets of the user.
const loadingMessage = document.getElementById("loadingMessage"); // Loading text.
const message = document.getElementById("message"); // General message line.
const rulesSection = document.getElementById("rulesSection"); // Box with the rule switches.
const beneficiaryApproval = document.getElementById("beneficiaryApproval"); // Switch: beneficiary approval.
const lawyerVerification = document.getElementById("lawyerVerification"); // Switch: lawyer verification.
const allBeneficiariesMustApprove = document.getElementById(
  "allBeneficiariesMustApprove",
); // Switch: all co-beneficiaries must approve.
const requireDeathCertificate = document.getElementById(
  "requireDeathCertificate",
); // Switch: death certificate required.
const requireIdDocument = document.getElementById("requireIdDocument"); // Switch: identity document required.
const requiresAdminExecution = document.getElementById(
  "requiresAdminExecution",
); // Switch: admin approval before execution.
const coolingOffDays = document.getElementById("coolingOffDays"); // Waiting days before execution.
const saveRulesButton = document.getElementById("saveRulesButton"); // Save button for rules.
const lawyerSection = document.getElementById("lawyerSection"); // Box for lawyer assignment.
const lawyerSelect = document.getElementById("lawyerSelect"); // Dropdown with all lawyers.
const assignLawyerButton = document.getElementById("assignLawyerButton"); // Assign button.
const assignedLawyers = document.getElementById("assignedLawyers"); // List of assigned lawyers.
const flowSummary = document.getElementById("flowSummary"); // Text that explains the current switches.
const ruleAccessNote = document.getElementById("ruleAccessNote"); // Note: editable or read-only.
const lawyerInviteForm = document.getElementById("lawyerInviteForm"); // Form to invite a lawyer.
const lawyerInviteMessage = document.getElementById("lawyerInviteMessage"); // Message under the invite form.
const lawyerFullName = document.getElementById("lawyerFullName"); // Lawyer name field.
const lawyerEmail = document.getElementById("lawyerEmail"); // Lawyer email field.
const lawyerTokenBox = document.getElementById("lawyerTokenBox"); // Box that shows the activation token.
const lawyerActivationToken = document.getElementById("lawyerActivationToken"); // Text of the token.
const copyLawyerToken = document.getElementById("copyLawyerToken"); // Copy button.

let currentAssetId = null; // Selected asset id, or null.
let currentRole = null; // Role of the logged-in user.

// این تابع خلاصه مراحل انتقال را به‌روز می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// updateFlowSummary: build one sentence from the current rule switches.
function updateFlowSummary() {
  if (!flowSummary) return; // No summary element on this page.
  // tr: translate one phrase when the translation helper exists.
  const tr = (text) =>
    window.legacyTranslate ? window.legacyTranslate(text) : text;
  // template: fill {{name}} values in a text, translated when the helper exists.
  const template = (text, values) =>
    window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(text, values)
      : Object.entries(values).reduce(
          (result, [key, value]) =>
            result.replaceAll(`{{${key}}}`, String(value)),
          text,
        );
  const checks = []; // List of things that are required.
  // Beneficiary approval: all co-beneficiaries or a general approval phrase.
  if (beneficiaryApproval.checked)
    checks.push(
      tr(
        allBeneficiariesMustApprove.checked
          ? "approval from every other assigned beneficiary"
          : "the required beneficiary approval",
      ),
    );
  if (lawyerVerification.checked)
    checks.push(tr("independent verification by the assigned lawyer"));
  if (requireDeathCertificate.checked)
    checks.push(tr("a verified death certificate"));
  if (requireIdDocument.checked)
    checks.push(tr("a verified identity document"));
  if (requiresAdminExecution.checked)
    checks.push(tr("administrator authorization for execution"));
  // Cooling-off days: a number, never negative.
  const days = Math.max(0, Number(coolingOffDays.value || 0));
  // Build the summary sentence. When no switch is on, use a fixed text.
  let sentence = checks.length
    ? template("Before execution, the system must record {{checks}}.", {
        checks: checks.join(", "),
      })
    : tr(
        "No beneficiary or lawyer approval is required by the current switches. The owner must still review the request and the workflow must be followed.",
      );
  // Add the cooling-off sentence only when days is not zero.
  if (days)
    sentence += ` ${template("A cooling-off period of {{days}} days must also pass.", { days })}`;
  flowSummary.textContent = sentence;
}
// این تابع مشخص می‌کند کدام بخش‌ها قابل ویرایش باشند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// setEditable: turn the rule inputs on or off, and show or hide the save button.
function setEditable(editable) {
  [
    beneficiaryApproval,
    lawyerVerification,
    allBeneficiariesMustApprove,
    requireDeathCertificate,
    requireIdDocument,
    requiresAdminExecution,
    coolingOffDays,
  ].forEach((el) => {
    el.disabled = !editable; // Disabled when the user cannot edit.
  });
  saveRulesButton.hidden = !editable; // Only an owner sees the save button.
  ruleAccessNote.textContent = editable
    ? "Owner can edit"
    : "Read-only for your role";
}
// این تابع دارایی‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadAssets: read the user and the available assets, fill the dropdown and adapt the page to the role.
async function loadAssets() {
  try {
    // Send both requests at the same time.
    const [userResponse, assetResponse] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/assets"),
    ]);
    const userData = await userResponse.json(); // User data.
    const data = await assetResponse.json(); // Asset list.
    // If either request failed, stop with the server message.
    if (!userResponse.ok || !assetResponse.ok)
      throw new Error(
        data.message || "Could not load assets assigned to your account.",
      );
    currentRole = userData.user.role; // Save the role for the other functions.
    const isOwner = currentRole === "owner";
    // Only an owner sees the lawyer invitation card.
    document.querySelector(".lawyer-invite-card").hidden = !isOwner;
    if (!isOwner) {
      // Non-owners cannot assign lawyers. Change the picker text.
      lawyerSection.hidden = true;
      document.querySelector(".asset-picker-card .eyebrow").textContent =
        "YOUR ASSIGNED ASSETS";
      document.querySelector(".asset-picker-card h2").textContent =
        "Choose an assigned asset";
    }
    setEditable(isOwner); // Owners can edit the rules. Other roles read only.
    assetSelect.replaceChildren(new Option("Select an asset", "")); // First option has an empty value.
    // Add one option for each asset.
    data.assets.forEach((asset) =>
      assetSelect.add(new Option(asset.name, asset.id)),
    );
    // Short help text above the rules.
    loadingMessage.textContent = data.assets.length
      ? "Select an asset to inspect its conditions."
      : "No assets are currently assigned to your account.";
    if (!data.assets.length) assetSelect.disabled = true; // Nothing to pick.
    if (isOwner) await loadLawyers(); // Owners also need the lawyer dropdown.
  } catch (error) {
    loadingMessage.textContent = error.message;
  }
}
// این تابع قوانین انتقال را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadRules: read the rule row of one asset and fill the switches.
async function loadRules(assetId) {
  try {
    const response = await fetch(`/api/transfer-rules/${assetId}`);
    const data = await response.json();
    // A non-2xx answer is an error.
    if (!response.ok)
      throw new Error(data.message || "Could not load transfer conditions.");
    const r = data.rules; // The rule row.
    // 1/0 values become true/false for the checkboxes.
    beneficiaryApproval.checked = Boolean(r.beneficiary_approval_required);
    lawyerVerification.checked = Boolean(r.lawyer_verification_required);
    allBeneficiariesMustApprove.checked = Boolean(
      r.all_beneficiaries_must_approve,
    );
    requireDeathCertificate.checked = Boolean(r.require_death_certificate);
    requireIdDocument.checked = Boolean(r.require_id_document);
    requiresAdminExecution.checked = Boolean(r.requires_admin_execution);
    coolingOffDays.value = Number(r.cooling_off_days || 0); // Days field.
    rulesSection.hidden = false; // Show the rules box.
    setEditable(currentRole === "owner"); // Only owners can edit.
    updateFlowSummary(); // Refresh the summary sentence.
    if (currentRole === "owner") {
      // Owners also see the lawyer assignment box of this asset.
      lawyerSection.hidden = false;
      await loadAssignedLawyers(assetId);
    } else {
      // Other roles see a read-only note.
      lawyerSection.hidden = true;
      message.textContent = window.legacyTranslateTemplate
        ? window.legacyTranslateTemplate(
            "You are viewing the owner-defined conditions for {{asset}}. These settings cannot be changed from your account.",
            { asset: r.asset_name },
          )
        : `You are viewing the owner-defined conditions for ${r.asset_name}. These settings cannot be changed from your account.`;
    }
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع فهرست وکلا را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadLawyers: fill the lawyer dropdown with every lawyer account.
async function loadLawyers() {
  const response = await fetch("/api/lawyers");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Could not load lawyers.");
  lawyerSelect.replaceChildren(new Option("Select a lawyer", "")); // First option has an empty value.
  // Add one option for each lawyer: "name (email)".
  data.lawyers.forEach((lawyer) =>
    lawyerSelect.add(
      new Option(`${lawyer.full_name} (${lawyer.email})`, lawyer.id),
    ),
  );
}
// این تابع بخش مربوط به «loadAssignedLawyers» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadAssignedLawyers: list the lawyers assigned to one asset, with a Remove button for each.
async function loadAssignedLawyers(assetId) {
  try {
    const response = await fetch(`/api/lawyers/${assetId}`);
    const data = await response.json();
    // A non-2xx answer is an error.
    if (!response.ok)
      throw new Error(data.message || "Could not load assigned lawyers.");
    assignedLawyers.replaceChildren(); // Remove the old items.
    // No lawyer assigned yet: show a short text and stop.
    if (!data.lawyers.length) {
      assignedLawyers.textContent =
        "No lawyer has been assigned to this asset yet.";
      return;
    }
    // Build one line for each assigned lawyer.
    data.lawyers.forEach((lawyer) => {
      const item = document.createElement("div");
      item.className = "assigned-lawyer";
      const details = document.createElement("span");
      details.textContent = `${lawyer.full_name} — ${lawyer.email}`; // Name and email.
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Remove";
      button.addEventListener("click", () => removeLawyer(lawyer.id)); // Remove this link.
      item.append(details, button);
      assignedLawyers.append(item);
    });
  } catch (error) {
    assignedLawyers.textContent = error.message;
  }
}
// این تابع قوانین انتقال را ذخیره می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// saveRules: send PUT /api/transfer-rules/:assetId with the current switch values.
async function saveRules() {
  // Only an owner with a selected asset can save.
  if (!currentAssetId || currentRole !== "owner") return;
  try {
    const response = await fetch(`/api/transfer-rules/${currentAssetId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      // The API expects camelCase names. The true/false fields stay real booleans for the API to check.
      body: JSON.stringify({
        beneficiaryApprovalRequired: beneficiaryApproval.checked,
        lawyerVerificationRequired: lawyerVerification.checked,
        allBeneficiariesMustApprove: allBeneficiariesMustApprove.checked,
        requireDeathCertificate: requireDeathCertificate.checked,
        requireIdDocument: requireIdDocument.checked,
        requiresAdminExecution: requiresAdminExecution.checked,
        coolingOffDays: Number(coolingOffDays.value || 0),
      }),
    });
    const data = await response.json();
    // A non-2xx answer is an error.
    if (!response.ok)
      throw new Error(data.message || "Could not save transfer conditions.");
    message.textContent = "Transfer conditions saved."; // Success text.
    updateFlowSummary(); // Refresh the summary sentence.
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع وکیل را به دارایی موردنظر اختصاص می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// assignLawyer: send POST /api/lawyers/:assetId with the chosen lawyer id.
async function assignLawyer() {
  // Need a selected asset and a selected lawyer.
  if (!currentAssetId || !lawyerSelect.value) {
    message.textContent = "Select a lawyer first.";
    return;
  }
  try {
    const response = await fetch(`/api/lawyers/${currentAssetId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lawyerId: Number(lawyerSelect.value) }),
    });
    const data = await response.json();
    // A non-2xx answer is an error.
    if (!response.ok)
      throw new Error(data.message || "Could not assign lawyer.");
    message.textContent = data.message; // Show the server message.
    lawyerSelect.value = ""; // Reset the dropdown.
    await loadAssignedLawyers(currentAssetId); // Reload the assigned list.
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع ارتباط وکیل با دارایی را حذف می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// removeLawyer: send DELETE /api/lawyers/:assetId/:lawyerId.
async function removeLawyer(lawyerId) {
  try {
    const response = await fetch(`/api/lawyers/${currentAssetId}/${lawyerId}`, {
      method: "DELETE",
    });
    const data = await response.json();
    // A non-2xx answer is an error.
    if (!response.ok)
      throw new Error(data.message || "Could not remove lawyer.");
    message.textContent = data.message; // Show the server message.
    await loadAssignedLawyers(currentAssetId); // Reload the assigned list.
  } catch (error) {
    message.textContent = error.message;
  }
}
// Asset dropdown changed: hide the old data, then load the rules of the new asset.
assetSelect.addEventListener("change", async () => {
  currentAssetId = assetSelect.value || null; // Empty value means no asset.
  rulesSection.hidden = true;
  lawyerSection.hidden = true;
  message.textContent = "";
  if (currentAssetId) await loadRules(currentAssetId);
});
saveRulesButton.addEventListener("click", saveRules); // Save button.
assignLawyerButton.addEventListener("click", assignLawyer); // Assign button.
// Any switch or the days field changed: update the summary sentence.
[
  beneficiaryApproval,
  lawyerVerification,
  allBeneficiariesMustApprove,
  requireDeathCertificate,
  requireIdDocument,
  requiresAdminExecution,
  coolingOffDays,
].forEach((el) => el.addEventListener("change", updateFlowSummary));
loadAssets(); // Load the page data when it opens.

// Create a lawyer invitation and display the one-time activation token.
// ?. skips this block when the invite form is not on the page.
lawyerInviteForm?.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload.
  const button = lawyerInviteForm.querySelector('button[type="submit"]'); // Submit button.
  if (button) button.disabled = true; // Stop a second click while the request is running.
  if (lawyerTokenBox) lawyerTokenBox.hidden = true; // Hide an old token.
  if (lawyerInviteMessage)
    lawyerInviteMessage.textContent = "Creating lawyer invitation...";
  try {
    const response = await fetch("/api/lawyers", {
      method: "POST",
      credentials: "same-origin", // Send the session cookie.
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: lawyerFullName.value.trim(),
        email: lawyerEmail.value.trim(),
      }),
    });
    const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.
    // Not logged in: go to the login page.
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    // Any other error: throw so the catch block shows it.
    if (!response.ok)
      throw new Error(data.message || "Could not create lawyer invitation.");
    if (lawyerInviteMessage)
      lawyerInviteMessage.textContent =
        data.message || "Lawyer invitation created successfully.";
    // Show the one-time activation token when the server sent one.
    if (data.activationToken && lawyerActivationToken && lawyerTokenBox) {
      lawyerActivationToken.textContent = data.activationToken;
      lawyerTokenBox.hidden = false;
    }
    lawyerInviteForm.reset(); // Clear the form fields.
  } catch (error) {
    if (lawyerInviteMessage) lawyerInviteMessage.textContent = error.message;
  } finally {
    if (button) button.disabled = false; // Turn the button on again when the request is done.
  }
});

// Copy button: copy the lawyer activation token to the clipboard.
copyLawyerToken?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lawyerActivationToken.textContent);
    copyLawyerToken.textContent = "Copied"; // Tell the user it worked.
  } catch (_) {
    // The browser blocked the clipboard.
    copyLawyerToken.textContent = "Select and copy the token";
  }
});
