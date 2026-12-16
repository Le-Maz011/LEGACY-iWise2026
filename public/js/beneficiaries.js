/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on beneficiaries.html and on the dashboard page.
// On beneficiaries.html it lists beneficiaries and lets an owner create one.
// On the dashboard page it loads the summary numbers and recent activity.
const beneficiaryForm = document.getElementById("beneficiaryForm"); // Form for a new beneficiary.
const fullNameInput = document.getElementById("fullName"); // Name field.
const emailInput = document.getElementById("email"); // Email field.

const formMessage = document.getElementById("formMessage"); // Message line under the form.
const loadingMessage = document.getElementById("loadingMessage"); // Loading or error text.

const tableWrapper = document.getElementById("tableWrapper"); // Table container.
const tableBody = document.getElementById("beneficiariesTableBody"); // Table body for the rows.
const emptyState = document.getElementById("emptyState"); // Empty-state message.

const beneficiaryCount = document.getElementById("beneficiaryCount"); // Count element (used on both pages).
const activationTokenBox = document.getElementById("activationTokenBox"); // Box that shows the token.
const activationToken = document.getElementById("activationToken"); // Text of the token.
const copyActivationToken = document.getElementById("copyActivationToken"); // Copy button.

// Load beneficiaries
// این تابع فهرست وارث‌ها را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadBeneficiaries: read /api/beneficiaries and adapt the page to the role of the user.
async function loadBeneficiaries() {
  try {
    const response = await fetch("/api/beneficiaries"); // Send the session cookie.

    // Not logged in: go to the login page.
    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    // Any other error: throw so the catch block shows it.
    if (!response.ok) {
      throw new Error("Could not load beneficiaries.");
    }

    const data = await response.json(); // The beneficiary list.

    // Read who is logged in to know the role.
    const sessionResponse = await fetch("/api/auth/me");
    const sessionData = await sessionResponse.json();
    const isOwner = sessionData.user?.role === "owner";
    // Only an owner sees the create form.
    document.querySelector(".form-section").hidden = !isOwner;
    const heading = document.querySelector(".page-intro h1"); // Page heading.
    const intro = document.querySelector(".page-intro p:last-child"); // Intro text under the heading.
    if (!isOwner) {
      // Change the page text for lawyers and beneficiaries.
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
      // Hide the created date and invitation columns for non-owners.
      const dateHeader = document.querySelector(
        "#tableWrapper thead th:nth-last-child(2)",
      );
      const invitationHeader = document.querySelector(
        "#tableWrapper thead th:last-child",
      );
      if (dateHeader) dateHeader.hidden = true;
      if (invitationHeader) invitationHeader.hidden = true;
    }
    displayBeneficiaries(data.beneficiaries, isOwner); // Build the table.
  } catch (error) {
    loadingMessage.textContent = error.message; // Show the error text.
    console.error(error);
  }
}

// Display beneficiaries
// این تابع فهرست وارث‌ها را در صفحه نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// displayBeneficiaries: build one table row for each beneficiary.
function displayBeneficiaries(beneficiaries, isOwner = true) {
  tableBody.replaceChildren(); // Remove the old rows.

  beneficiaryCount.textContent = beneficiaries.length; // Update the count card.

  // Build the cells of each helper.
  beneficiaries.forEach((beneficiary) => {
    const row = document.createElement("tr"); // The new row.

    const nameCell = document.createElement("td");
    nameCell.textContent = beneficiary.full_name; // Full name.

    const emailCell = document.createElement("td");
    emailCell.textContent = beneficiary.email; // Email address.

    const assetsCell = document.createElement("td");
    assetsCell.textContent = beneficiary.assigned_assets ?? 0; // Number of shared assets.

    const dateCell = document.createElement("td");
    // Created date in a short local format, or a dash.
    dateCell.textContent = beneficiary.created_at
      ? new Date(beneficiary.created_at.replace(" ", "T")).toLocaleDateString(
          "en-US",
        )
      : "—";
    if (!isOwner) dateCell.hidden = true; // Non-owners do not see this column.

    const invitationCell = document.createElement("td");
    if (isOwner && beneficiary.invitation_expires_at) {
      // A pending invitation exists. Check whether it has expired.
      const expired =
        new Date(beneficiary.invitation_expires_at.replace(" ", "T") + "Z") <=
        new Date();
      const status = document.createElement("span");
      status.textContent = expired
        ? "Invitation expired"
        : "Awaiting activation";
      invitationCell.appendChild(status);
      // Add a button to make a new activation token.
      const resend = document.createElement("button");
      resend.type = "button";
      resend.className = "secondary-button";
      resend.textContent = "Reissue token";
      resend.addEventListener("click", async () => {
        resend.disabled = true; // Stop a second click while the request is running.
        try {
          const response = await fetch(
            `/api/beneficiaries/${beneficiary.id}/resend-invitation`,
            { method: "POST" },
          );
          const result = await response.json();
          // A non-2xx answer is an error.
          if (!response.ok)
            throw new Error(result.message || "Could not reissue invitation.");
          // Show the new token and the message at the top of the page.
          activationToken.textContent = result.activationToken;
          activationTokenBox.hidden = false;
          formMessage.textContent = result.message;
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (error) {
          formMessage.textContent = error.message;
        } finally {
          resend.disabled = false; // Turn the button on again when the request is done.
        }
      });
      invitationCell.appendChild(resend);
    } else if (isOwner) {
      // No pending invitation: the account is already active.
      invitationCell.textContent = "Activated";
    } else {
      invitationCell.hidden = true; // Non-owners do not see this column.
    }

    row.append(nameCell, emailCell, assetsCell, dateCell, invitationCell); // Put the cells in the row.
    tableBody.appendChild(row); // Add the row to the table.
  });

  loadingMessage.hidden = true; // Hide the loading text.

  // Show the table or the empty-state text.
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
// Handle the create form. Only owners have this form, so ?. skips the listener on other pages.
beneficiaryForm?.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload.

  const submitButton = beneficiaryForm.querySelector("button"); // Submit button.
  submitButton.disabled = true; // Stop a second click while the request is running.
  activationTokenBox.hidden = true; // Hide an old token.
  copyActivationToken.textContent = "Copy Token"; // Reset the copy button text.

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

    const result = await response.json(); // Read the JSON answer.

    // A non-2xx answer is an error.
    if (!response.ok) {
      throw new Error(result.message || "Could not create beneficiary.");
    }

    formMessage.textContent = result.message; // Show the success message.

    // Show the one-time activation token when the server sent one.
    if (result.activationToken) {
      activationToken.textContent = result.activationToken;
      activationTokenBox.hidden = false;
    }

    beneficiaryForm.reset(); // Clear the form fields.

    await loadBeneficiaries(); // Reload the list.
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    submitButton.disabled = false; // Turn the button on again when the request is done.
  }
});

// Copy button: copy the token text to the clipboard.
copyActivationToken?.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(activationToken.textContent);
    copyActivationToken.textContent = "Copied"; // Tell the user it worked.
  } catch {
    // The browser blocked the clipboard.
    copyActivationToken.textContent = "Select and copy the token";
  }
});

// Start page
loadBeneficiaries(); // Load the list when the page opens.

// The rest of this file is for the dashboard page. These elements exist only there.
const userName = document.getElementById("userName"); // Name in the header.
const userRole = document.getElementById("userRole"); // Role under the name.

const assetCount = document.getElementById("assetCount"); // Asset count card.

const requestCount = document.getElementById("requestCount"); // Request count card.
const totalValue = document.getElementById("totalValue"); // Value card.

const activityList = document.getElementById("activityList"); // Recent activity list.

// Load dashboard
// این تابع اطلاعات داشبورد را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadDashboard: read /api/dashboard and fill the dashboard cards. Does nothing on other pages.
async function loadDashboard() {
  try {
    const response = await fetch("/api/dashboard", {
      credentials: "same-origin", // Send the session cookie.
    });

    // Not logged in: go to the login page.
    if (response.status === 401) {
      window.location.href = "/login.html";
      return;
    }

    // Any other error: throw so the catch block writes it to the console.
    if (!response.ok) {
      throw new Error("Dashboard loading failed");
    }

    const data = await response.json(); // The user data and the numbers.

    // User information
    if (userName) {
      userName.textContent = data.user.fullName; // Show the name.
    }

    // Role text: translate when the translation helper exists.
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
    console.error("Dashboard error:", error); // Other pages have no dashboard cards.
  }

  loadRecentActivity(); // Load the activity list after the numbers.
}

// Load recent activities
// این تابع فعالیت‌های اخیر را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadRecentActivity: read /api/audit and show the newest three events on the dashboard.
async function loadRecentActivity() {
  if (!activityList) return; // Not on the dashboard page: stop.

  try {
    const response = await fetch("/api/audit", {
      credentials: "same-origin", // Send the session cookie.
    });

    // Any error: throw so the catch block shows a short text.
    if (!response.ok) {
      throw new Error("Could not load activities");
    }

    const data = await response.json(); // The audit rows.

    activityList.replaceChildren(); // Remove the old items.

    const logs = (data.logs || []).slice(0, 3); // Only the first three rows.

    // No rows: show a short text and stop.
    if (logs.length === 0) {
      activityList.textContent = "No recent activities.";

      return;
    }

    // Build one small item for each log row.
    logs.forEach((log) => {
      const item = document.createElement("div");
      item.className = "activity-item";

      // Icon circle with a check mark.
      const icon = document.createElement("div");
      icon.className = "activity-icon info-icon";
      icon.textContent = "✓";

      const content = document.createElement("div"); // Text part.

      const title = document.createElement("h3");
      title.textContent = log.action.replaceAll("_", " "); // Underscores become spaces.

      const description = document.createElement("p");
      description.textContent =
        log.details || new Date(log.created_at).toLocaleString(); // Details, or the date when details is empty.

      content.append(title, description); // Put the two lines in the text part.
      item.append(icon, content); // Put the icon and the text in the item.

      activityList.appendChild(item); // Add the item to the list.
    });
  } catch (error) {
    console.error("Activity error:", error);

    activityList.textContent = "Activities are currently unavailable.";
  }
}

// Start
loadDashboard(); // Load the dashboard when the page opens (only works on dashboard.html).
