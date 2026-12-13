/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const beneficiaryForm = document.getElementById("beneficiaryForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");

const formMessage = document.getElementById("formMessage");
const loadingMessage = document.getElementById("loadingMessage");

const tableWrapper = document.getElementById("tableWrapper");
const tableBody = document.getElementById("beneficiariesTableBody");
const emptyState = document.getElementById("emptyState");

const beneficiaryCount = document.getElementById("beneficiaryCount");
const activationTokenBox = document.getElementById("activationTokenBox");
const activationToken = document.getElementById("activationToken");
const copyActivationToken = document.getElementById("copyActivationToken");

// Load beneficiaries
// این تابع فهرست وارث‌ها را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadBeneficiaries() {
  try {
    const response = await fetch("/api/beneficiaries");

    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    if (!response.ok) {
      throw new Error("Could not load beneficiaries.");
    }

    const data = await response.json();

    const sessionResponse = await fetch("/api/auth/me");
    const sessionData = await sessionResponse.json();
    const isOwner = sessionData.user?.role === "owner";
    document.querySelector(".form-section").hidden = !isOwner;
    const heading = document.querySelector(".page-intro h1");
    const intro = document.querySelector(".page-intro p:last-child");
    if (!isOwner) {
      heading.textContent =
        sessionData.user?.role === "lawyer"
          ? "Beneficiaries on Assigned Assets"
          : "Other Beneficiaries";
      intro.textContent =
        sessionData.user?.role === "lawyer"
          ? "People assigned to assets for which you provide legal verification."
          : "Other beneficiaries who share at least one asset with you.";
      document.querySelector(".summary-card span").textContent =
        "CONNECTED BENEFICIARIES";
      document.querySelector(".list-section .section-heading h2").textContent =
        "Connected Beneficiaries";
      const dateHeader = document.querySelector(
        "#tableWrapper thead th:nth-last-child(2)",
      );
      const invitationHeader = document.querySelector(
        "#tableWrapper thead th:last-child",
      );
      if (dateHeader) dateHeader.hidden = true;
      if (invitationHeader) invitationHeader.hidden = true;
    }
    displayBeneficiaries(data.beneficiaries, isOwner);
  } catch (error) {
    loadingMessage.textContent = error.message;
    console.error(error);
  }
}

// Display beneficiaries
// این تابع فهرست وارث‌ها را در صفحه نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function displayBeneficiaries(beneficiaries, isOwner = true) {
  tableBody.replaceChildren();

  beneficiaryCount.textContent = beneficiaries.length;

  beneficiaries.forEach((beneficiary) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    nameCell.textContent = beneficiary.full_name;

    const emailCell = document.createElement("td");
    emailCell.textContent = beneficiary.email;

    const assetsCell = document.createElement("td");
    assetsCell.textContent = beneficiary.assigned_assets ?? 0;

    const dateCell = document.createElement("td");
    dateCell.textContent = beneficiary.created_at
      ? new Date(beneficiary.created_at.replace(" ", "T")).toLocaleDateString(
          "en-US",
        )
      : "—";
    if (!isOwner) dateCell.hidden = true;

    const invitationCell = document.createElement("td");
    if (isOwner && beneficiary.invitation_expires_at) {
      const expired =
        new Date(beneficiary.invitation_expires_at.replace(" ", "T") + "Z") <=
        new Date();
      const status = document.createElement("span");
      status.textContent = expired
        ? "Invitation expired"
        : "Awaiting activation";
      invitationCell.appendChild(status);
      const resend = document.createElement("button");
      resend.type = "button";
      resend.className = "secondary-button";
      resend.textContent = "Reissue token";
      resend.addEventListener("click", async () => {
        resend.disabled = true;
        try {
          const response = await fetch(
            `/api/beneficiaries/${beneficiary.id}/resend-invitation`,
            { method: "POST" },
          );
          const result = await response.json();
          if (!response.ok)
            throw new Error(result.message || "Could not reissue invitation.");
          activationToken.textContent = result.activationToken;
          activationTokenBox.hidden = false;
          formMessage.textContent = result.message;
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
          formMessage.textContent = error.message;
        } finally {
          resend.disabled = false;
        }
      });
      invitationCell.appendChild(resend);
    } else if (isOwner) {
      invitationCell.textContent = "Activated";
    } else {
      invitationCell.hidden = true;
    }

    row.append(nameCell, emailCell, assetsCell, dateCell, invitationCell);
    tableBody.appendChild(row);
  });

  loadingMessage.hidden = true;

  if (beneficiaries.length === 0) {
    tableWrapper.hidden = true;
    emptyState.hidden = false;
    emptyState.textContent = isOwner
      ? "No activated beneficiaries yet. Pending invitations will appear here after the beneficiary activates their account."
      : "No other beneficiaries are currently connected to assets assigned to your account.";
  } else {
    tableWrapper.hidden = false;
    emptyState.hidden = true;
  }
}

// Create beneficiary
beneficiaryForm?.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = beneficiaryForm.querySelector("button");
  submitButton.disabled = true;
  activationTokenBox.hidden = true;
  copyActivationToken.textContent = "Copy Token";

  formMessage.textContent = "Creating beneficiary account...";

  try {
    const response = await fetch("/api/beneficiaries", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fullName: fullNameInput.value,
        email: emailInput.value,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Could not create beneficiary.");
    }

    formMessage.textContent = result.message;

    if (result.activationToken) {
      activationToken.textContent = result.activationToken;
      activationTokenBox.hidden = false;
    }

    beneficiaryForm.reset();

    await loadBeneficiaries();
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

copyActivationToken?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(activationToken.textContent);
    copyActivationToken.textContent = "Copied";
  } catch {
    copyActivationToken.textContent = "Select and copy the token";
  }
});

// Start page
loadBeneficiaries();

const userName = document.getElementById("userName");
const userRole = document.getElementById("userRole");

const assetCount = document.getElementById("assetCount");

const requestCount = document.getElementById("requestCount");
const totalValue = document.getElementById("totalValue");

const activityList = document.getElementById("activityList");

// Load dashboard
// این تابع اطلاعات داشبورد را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadDashboard() {
  try {
    const response = await fetch("/api/dashboard", {
      credentials: "same-origin",
    });

    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    if (!response.ok) {
      throw new Error("Dashboard loading failed");
    }

    const data = await response.json();

    // User information
    if (userName) {
      userName.textContent = data.user.fullName;
    }

    if (userRole) {
      userRole.textContent = window.legacyTranslate
        ? window.legacyTranslate(data.user.role)
        : data.user.role;
    }

    // Statistics
    if (assetCount) {
      assetCount.textContent = data.stats.assets;
    }

    if (beneficiaryCount) {
      beneficiaryCount.textContent = data.stats.beneficiaries;
    }

    if (requestCount) {
      requestCount.textContent = data.stats.requests;
    }

    if (totalValue) {
      totalValue.textContent = Number(data.stats.totalValue).toLocaleString(
        "en-US",
      );
    }
  } catch (error) {
    console.error("Dashboard error:", error);
  }

  loadRecentActivity();
}

// Load recent activities
// این تابع فعالیت‌های اخیر را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadRecentActivity() {
  if (!activityList) return;

  try {
    const response = await fetch("/api/audit", {
      credentials: "same-origin",
    });

    if (!response.ok) {
      throw new Error("Could not load activities");
    }

    const data = await response.json();

    activityList.replaceChildren();

    const logs = (data.logs || []).slice(0, 3);

    if (logs.length === 0) {
      activityList.textContent = "No recent activities.";

      return;
    }

    logs.forEach((log) => {
      const item = document.createElement("div");
      item.className = "activity-item";

      const icon = document.createElement("div");
      icon.className = "activity-icon info-icon";
      icon.textContent = "✓";

      const content = document.createElement("div");

      const title = document.createElement("h3");
      title.textContent = log.action.replaceAll("_", " ");

      const description = document.createElement("p");
      description.textContent =
        log.details || new Date(log.created_at).toLocaleString();

      content.append(title, description);
      item.append(icon, content);

      activityList.appendChild(item);
    });
  } catch (error) {
    console.error("Activity error:", error);

    activityList.textContent = "Activities are currently unavailable.";
  }
}

// Start
loadDashboard();
