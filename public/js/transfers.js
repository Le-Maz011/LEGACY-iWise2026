/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const assetSelect = document.getElementById("assetSelect");
const loadingMessage = document.getElementById("loadingMessage");
const message = document.getElementById("message");
const rulesSection = document.getElementById("rulesSection");
const beneficiaryApproval = document.getElementById("beneficiaryApproval");
const lawyerVerification = document.getElementById("lawyerVerification");
const allBeneficiariesMustApprove = document.getElementById(
  "allBeneficiariesMustApprove",
);
const requireDeathCertificate = document.getElementById(
  "requireDeathCertificate",
);
const requireIdDocument = document.getElementById("requireIdDocument");
const requiresAdminExecution = document.getElementById(
  "requiresAdminExecution",
);
const coolingOffDays = document.getElementById("coolingOffDays");
const saveRulesButton = document.getElementById("saveRulesButton");
const lawyerSection = document.getElementById("lawyerSection");
const lawyerSelect = document.getElementById("lawyerSelect");
const assignLawyerButton = document.getElementById("assignLawyerButton");
const assignedLawyers = document.getElementById("assignedLawyers");
const flowSummary = document.getElementById("flowSummary");
const ruleAccessNote = document.getElementById("ruleAccessNote");
const lawyerInviteForm = document.getElementById("lawyerInviteForm");
const lawyerInviteMessage = document.getElementById("lawyerInviteMessage");
const lawyerFullName = document.getElementById("lawyerFullName");
const lawyerEmail = document.getElementById("lawyerEmail");
const lawyerTokenBox = document.getElementById("lawyerTokenBox");
const lawyerActivationToken = document.getElementById("lawyerActivationToken");
const copyLawyerToken = document.getElementById("copyLawyerToken");

let currentAssetId = null;
let currentRole = null;

// این تابع خلاصه مراحل انتقال را به‌روز می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function updateFlowSummary() {
  if (!flowSummary) return;
  const tr = (text) =>
    window.legacyTranslate ? window.legacyTranslate(text) : text;
  const template = (text, values) =>
    window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(text, values)
      : Object.entries(values).reduce(
          (result, [key, value]) =>
            result.replaceAll(`{{${key}}}`, String(value)),
          text,
        );
  const checks = [];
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
  const days = Math.max(0, Number(coolingOffDays.value || 0));
  let sentence = checks.length
    ? template("Before execution, the system must record {{checks}}.", {
        checks: checks.join(", "),
      })
    : tr(
        "No beneficiary or lawyer approval is required by the current switches. The owner must still review the request and the workflow must be followed.",
      );
  if (days)
    sentence += ` ${template("A cooling-off period of {{days}} days must also pass.", { days })}`;
  flowSummary.textContent = sentence;
}
// این تابع مشخص می‌کند کدام بخش‌ها قابل ویرایش باشند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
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
    el.disabled = !editable;
  });
  saveRulesButton.hidden = !editable;
  ruleAccessNote.textContent = editable
    ? "Owner can edit"
    : "Read-only for your role";
}
// این تابع دارایی‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadAssets() {
  try {
    const [userResponse, assetResponse] = await Promise.all([
      fetch("/api/auth/me"),
      fetch("/api/assets"),
    ]);
    const userData = await userResponse.json();
    const data = await assetResponse.json();
    if (!userResponse.ok || !assetResponse.ok)
      throw new Error(
        data.message || "Could not load assets assigned to your account.",
      );
    currentRole = userData.user.role;
    const isOwner = currentRole === "owner";
    document.querySelector(".lawyer-invite-card").hidden = !isOwner;
    if (!isOwner) {
      lawyerSection.hidden = true;
      document.querySelector(".asset-picker-card .eyebrow").textContent =
        "YOUR ASSIGNED ASSETS";
      document.querySelector(".asset-picker-card h2").textContent =
        "Choose an assigned asset";
    }
    setEditable(isOwner);
    assetSelect.replaceChildren(new Option("Select an asset", ""));
    data.assets.forEach((asset) =>
      assetSelect.add(new Option(asset.name, asset.id)),
    );
    loadingMessage.textContent = data.assets.length
      ? "Select an asset to inspect its conditions."
      : "No assets are currently assigned to your account.";
    if (!data.assets.length) assetSelect.disabled = true;
    if (isOwner) await loadLawyers();
  } catch (error) {
    loadingMessage.textContent = error.message;
  }
}
// این تابع قوانین انتقال را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadRules(assetId) {
  try {
    const response = await fetch(`/api/transfer-rules/${assetId}`);
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not load transfer conditions.");
    const r = data.rules;
    beneficiaryApproval.checked = Boolean(r.beneficiary_approval_required);
    lawyerVerification.checked = Boolean(r.lawyer_verification_required);
    allBeneficiariesMustApprove.checked = Boolean(
      r.all_beneficiaries_must_approve,
    );
    requireDeathCertificate.checked = Boolean(r.require_death_certificate);
    requireIdDocument.checked = Boolean(r.require_id_document);
    requiresAdminExecution.checked = Boolean(r.requires_admin_execution);
    coolingOffDays.value = Number(r.cooling_off_days || 0);
    rulesSection.hidden = false;
    setEditable(currentRole === "owner");
    updateFlowSummary();
    if (currentRole === "owner") {
      lawyerSection.hidden = false;
      await loadAssignedLawyers(assetId);
    } else {
      lawyerSection.hidden = true;
      message.textContent = `You are viewing the owner-defined conditions for ${r.asset_name}. These settings cannot be changed from your account.`;
    }
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع فهرست وکلا را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadLawyers() {
  const response = await fetch("/api/lawyers");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Could not load lawyers.");
  lawyerSelect.replaceChildren(new Option("Select a lawyer", ""));
  data.lawyers.forEach((lawyer) =>
    lawyerSelect.add(
      new Option(`${lawyer.full_name} (${lawyer.email})`, lawyer.id),
    ),
  );
}
// این تابع بخش مربوط به «loadAssignedLawyers» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadAssignedLawyers(assetId) {
  try {
    const response = await fetch(`/api/lawyers/${assetId}`);
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not load assigned lawyers.");
    assignedLawyers.replaceChildren();
    if (!data.lawyers.length) {
      assignedLawyers.textContent =
        "No lawyer has been assigned to this asset yet.";
      return;
    }
    data.lawyers.forEach((lawyer) => {
      const item = document.createElement("div");
      item.className = "assigned-lawyer";
      const details = document.createElement("span");
      details.textContent = `${lawyer.full_name} — ${lawyer.email}`;
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Remove";
      button.addEventListener("click", () => removeLawyer(lawyer.id));
      item.append(details, button);
      assignedLawyers.append(item);
    });
  } catch (error) {
    assignedLawyers.textContent = error.message;
  }
}
// این تابع قوانین انتقال را ذخیره می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function saveRules() {
  if (!currentAssetId || currentRole !== "owner") return;
  try {
    const response = await fetch(`/api/transfer-rules/${currentAssetId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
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
    if (!response.ok)
      throw new Error(data.message || "Could not save transfer conditions.");
    message.textContent = "Transfer conditions saved.";
    updateFlowSummary();
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع وکیل را به دارایی موردنظر اختصاص می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function assignLawyer() {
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
    if (!response.ok)
      throw new Error(data.message || "Could not assign lawyer.");
    message.textContent = data.message;
    lawyerSelect.value = "";
    await loadAssignedLawyers(currentAssetId);
  } catch (error) {
    message.textContent = error.message;
  }
}
// این تابع ارتباط وکیل با دارایی را حذف می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function removeLawyer(lawyerId) {
  try {
    const response = await fetch(`/api/lawyers/${currentAssetId}/${lawyerId}`, {
      method: "DELETE",
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Could not remove lawyer.");
    message.textContent = data.message;
    await loadAssignedLawyers(currentAssetId);
  } catch (error) {
    message.textContent = error.message;
  }
}
assetSelect.addEventListener("change", async () => {
  currentAssetId = assetSelect.value || null;
  rulesSection.hidden = true;
  lawyerSection.hidden = true;
  message.textContent = "";
  if (currentAssetId) await loadRules(currentAssetId);
});
saveRulesButton.addEventListener("click", saveRules);
assignLawyerButton.addEventListener("click", assignLawyer);
[
  beneficiaryApproval,
  lawyerVerification,
  allBeneficiariesMustApprove,
  requireDeathCertificate,
  requireIdDocument,
  requiresAdminExecution,
  coolingOffDays,
].forEach((el) => el.addEventListener("change", updateFlowSummary));
loadAssets();

// Create a lawyer invitation and display the one-time activation token.
lawyerInviteForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = lawyerInviteForm.querySelector('button[type="submit"]');
  if (button) button.disabled = true;
  if (lawyerTokenBox) lawyerTokenBox.hidden = true;
  if (lawyerInviteMessage)
    lawyerInviteMessage.textContent = "Creating lawyer invitation...";
  try {
    const response = await fetch("/api/lawyers", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: lawyerFullName.value.trim(),
        email: lawyerEmail.value.trim(),
      }),
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    if (!response.ok)
      throw new Error(data.message || "Could not create lawyer invitation.");
    if (lawyerInviteMessage)
      lawyerInviteMessage.textContent =
        data.message || "Lawyer invitation created successfully.";
    if (data.activationToken && lawyerActivationToken && lawyerTokenBox) {
      lawyerActivationToken.textContent = data.activationToken;
      lawyerTokenBox.hidden = false;
    }
    lawyerInviteForm.reset();
  } catch (error) {
    if (lawyerInviteMessage) lawyerInviteMessage.textContent = error.message;
  } finally {
    if (button) button.disabled = false;
  }
});

copyLawyerToken?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(lawyerActivationToken.textContent);
    copyLawyerToken.textContent = "Copied";
  } catch (_) {
    copyLawyerToken.textContent = "Select and copy the token";
  }
});
