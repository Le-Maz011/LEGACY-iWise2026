/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on requests.html. It lists transfer requests, shows the buttons that the role may use,
// and lets a beneficiary submit a new request.
document.addEventListener("DOMContentLoaded", () => {
  // ========================================
  // Elements
  // ========================================

  const requestForm = document.getElementById("requestForm"); // Form for a new request.
  const requestsTableBody = document.getElementById("requestsTableBody"); // Table body for the request rows.
  const statusFilter = document.getElementById("statusFilter"); // Dropdown that filters by status.
  const formMessage = document.getElementById("formMessage"); // Message under the form.
  const submitRequestBtn = document.getElementById("submitRequestBtn"); // Submit button.

  let allRequests = []; // All requests from the server.
  let currentUser = null; // The logged-in user, sent by the API.

  const API_URL = "/api/requests"; // Base URL of the request API.

  // Translate dialog text and template text with the selected interface language.
  const tr = (text) =>
    window.LEGACY_TRANSLATE ? window.LEGACY_TRANSLATE(text) : text;
  const trTemplate = (text, values) =>
    window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(text, values)
      : Object.entries(values).reduce(
          (result, [key, value]) =>
            result.replaceAll(`{{${key}}}`, String(value)),
          text,
        );

  // ========================================
  // Api helper
  // ========================================

// این تابع درخواست API را می‌فرستد و پاسخ را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// apiRequest: one helper for JSON API calls. It adds the session cookie and JSON type.
  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin", // Send the session cookie.
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers, // Keep extra headers when given.
      },
    });

    const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.

    // Session is gone: send the user to the login page and stop.
    if (response.status === 401) {
      window.location.href = "login.html";
      throw new Error("Your session has expired.");
    }

    // Any other error: throw so the caller can show the message.
    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data; // The safe data from the server.
  }

  // ========================================
  // Load requests
  // ========================================

// این تابع درخواست‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadRequests: show a loading row, read the requests and the user, then update the page.
  async function loadRequests() {
    // Loading row in the table.
    requestsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Loading requests...
                </td>
            </tr>
        `;

    try {
      const data = await apiRequest(API_URL); // Read the request list and the user.

      allRequests = data.requests || []; // Save the list for the filter.
      currentUser = data.user; // Save the user for the buttons.

      if (!currentUser) {
        throw new Error("Could not identify the logged-in user.");
      }

      // Show the name in the page header.
      document.getElementById("userName").textContent =
        currentUser.fullName || currentUser.full_name || "User";

      // Show the role, translated when the translation helper exists.
      document.getElementById("userRole").textContent = window.legacyTranslate
        ? window.legacyTranslate(currentUser.role)
        : currentUser.role;

      const createSection = document.getElementById("createRequestSection"); // New request card.

      // Only a beneficiary sees the new request form.
      if (createSection) {
        createSection.style.display =
          currentUser.role === "beneficiary" ? "block" : "none";
      }

      updateStatistics(); // Update the four count cards.
      displayRequests(); // Build the table rows.
    } catch (error) {
      // Error row in the table. escapeHTML keeps the message safe.
      requestsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-message">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
    }
  }

  // ========================================
  // Detect user role from response
  // ========================================

// این تابع نقش فعلی کاربر را تشخیص می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// detectUserRole: guess the role from the fields of one request row and update the header text.
  function detectUserRole(request) {
    let role = "Unknown"; // Fallback role.

    // Each role gets a different set of fields from the API.
    if ("beneficiary_email" in request) {
      role = "owner";
    } else if ("owner_name" in request) {
      role = "beneficiary";
    } else if ("beneficiary_name" in request) {
      role = "lawyer";
    }

    // Text shown for each role.
    const roleNames = {
      owner: "Owner",
      beneficiary: "Beneficiary",
      lawyer: "Lawyer",
    };

    const userRole = document.getElementById("userRole"); // Role text in the header.

    if (userRole) {
      userRole.textContent = roleNames[role] || "User";
    }

    const createSection = document.getElementById("createRequestSection"); // New request card.

    // Only a beneficiary can create a request.
    if (createSection && role !== "beneficiary") {
      createSection.style.display = "none";
    }
  }

  // ========================================
  // Update statistics
  // ========================================

// این تابع آمار صفحه را به‌روز می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// updateStatistics: count the requests by status and write the four numbers.
  function updateStatistics() {
    const total = allRequests.length; // All visible requests.

    // Count only the requests with status Pending.
    const pending = allRequests.filter(
      (request) => request.status === "Pending",
    ).length;

    // Count only the requests with status Approved.
    const approved = allRequests.filter(
      (request) => request.status === "Approved",
    ).length;

    // Count only the requests with status Rejected.
    const rejected = allRequests.filter(
      (request) => request.status === "Rejected",
    ).length;

    document.getElementById("totalRequests").textContent = total;

    document.getElementById("pendingRequests").textContent = pending;

    document.getElementById("approvedRequests").textContent = approved;

    document.getElementById("rejectedRequests").textContent = rejected;
  }

  // ========================================
  // Display requests
  // ========================================

// این تابع درخواست‌ها را در صفحه نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  // displayRequests: apply the status filter and build one table row for each request.
  function displayRequests() {
    const selectedStatus = statusFilter.value; // "all" or one status value.

    let filteredRequests = allRequests; // Start with every request.

    // Filter the list when a status is selected.
    if (selectedStatus !== "all") {
      filteredRequests = allRequests.filter(
        (request) => request.status === selectedStatus,
      );
    }

    requestsTableBody.replaceChildren(); // Remove the old rows.

    // No rows: show one empty row and stop.
    if (filteredRequests.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");

      cell.colSpan = 7; // The cell spans all seven columns.
      cell.className = "empty-message";
      cell.textContent = "No requests found.";

      row.appendChild(cell);
      requestsTableBody.appendChild(row);

      return;
    }

    // Build the row of each request.
    filteredRequests.forEach((request) => {
      const row = document.createElement("tr");

      addCell(row, request.id); // Request number.
      addCell(
        row,
        request.asset_name ||
          trTemplate("Asset #{{id}}", { id: request.asset_id }),
      ); // Asset name.

      // Show the beneficiary name, or the owner name, or "N/A".
      addCell(row, request.beneficiary_name || request.owner_name || "N/A");

      addCell(row, request.message || tr("No details")); // Text of the request.

      // Status badge
      const statusCell = document.createElement("td"); // Cell for the status.
      const badge = document.createElement("span"); // Colored badge.

      badge.className = "status-badge " + getStatusClass(request.status); // Color class for this status.
      badge.textContent = request.status; // Status text.

      statusCell.appendChild(badge); // Put the badge in the cell.
      row.appendChild(statusCell); // Put the cell in the row.

      // Date
      addCell(row, formatDate(request.created_at)); // Local date text.

      // Actions
      const actionCell = document.createElement("td"); // Cell for the buttons.

      createActionButtons(request, actionCell); // Add the buttons that this role may use.

      row.appendChild(actionCell); // Put the cell in the row.

      requestsTableBody.appendChild(row); // Add the row to the table.
    });
  }

  // ========================================
  // Table cell helper
  // ========================================

// این تابع یک خانه به جدول اضافه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// addCell: make one <td> with the text and append it to the row. Empty values show "N/A".
  function addCell(row, value) {
    const cell = document.createElement("td");

    cell.textContent = value ?? "N/A"; // ?? uses "N/A" only for null or undefined.

    row.appendChild(cell);
  }

  // ========================================
  // Status class
  // ========================================

// این تابع کلاس ظاهری مناسب وضعیت را برمی‌گرداند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// getStatusClass: map a status text to its CSS color class.
  function getStatusClass(status) {
    const classes = {
      Pending: "status-pending",
      "Under Review": "status-under-review",
      Approved: "status-approved",
      Rejected: "status-rejected",
      Executed: "status-executed",
    };

    return classes[status] || ""; // Unknown status: no color class.
  }

  // ========================================
  // Create action buttons
  // ========================================

// این تابع دکمه‌های عملیاتی متناسب با وضعیت درخواست را می‌سازد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// createActionButtons: add the buttons or notes that the current role and status allow.
  function createActionButtons(request, container) {
    const role = currentUser.role; // Role of the logged-in user.
    if (role === "owner") {
      // Owner of the asset: review pending requests.
      if (request.status === "Pending") {
        createButton(container, "Start Review", () =>
          reviewRequest(request.id, "Under Review"),
        );
        createButton(container, "Reject", () =>
          reviewRequest(request.id, "Rejected"),
        );
      }
      // Owner: approve or reject a request that is under review.
      if (request.status === "Under Review") {
        createButton(container, "Approve", () =>
          reviewRequest(request.id, "Approved"),
        );
        createButton(container, "Reject", () =>
          reviewRequest(request.id, "Rejected"),
        );
      }
      // Owner: execute an approved request, or show that the admin must approve first.
      if (request.status === "Approved") {
        if (request.requires_admin_execution && !request.admin_approved) {
          const pending = document.createElement("span");
          pending.textContent = "Awaiting administrator approval";
          container.appendChild(pending);
        } else {
          createButton(container, "Execute", () => executeRequest(request.id));
        }
      }
      // Owner: link to the certificate of a finished transfer.
      if (request.status === "Executed" && request.certificate_number) {
        const link = document.createElement("a");
        link.href = `/certificate.html?requestId=${encodeURIComponent(request.id)}`;
        link.textContent = "View certificate";
        link.className = "action-btn";
        container.appendChild(link);
      }
    }

    if (role === "beneficiary") {
      // Find this user's own consent row for the request, when there is one.
      const myApproval = (request.approvals || []).find(
        (item) => Number(item.beneficiary_id) === Number(currentUser.id),
      );
      // Another beneficiary of the asset can approve or reject while the consent is Pending.
      if (
        request.can_approve &&
        myApproval &&
        myApproval.decision === "Pending" &&
        ["Pending", "Under Review", "Approved"].includes(request.status)
      ) {
        createButton(container, "Approve consent", () =>
          decideBeneficiary(request.id, "approve"),
        );
        createButton(container, "Reject consent", () =>
          decideBeneficiary(request.id, "reject"),
        );
      } else if (myApproval) {
        // This user already decided. Show the decision.
        const note = document.createElement("span");
        note.textContent = window.legacyTranslateTemplate
          ? window.legacyTranslateTemplate("Your consent: {{decision}}", {
              decision: window.legacyTranslate
                ? window.legacyTranslate(myApproval.decision)
                : myApproval.decision,
            })
          : `Your consent: ${myApproval.decision}`;
        container.appendChild(note);
      } else {
        // No consent row for this user. Show the owner note or "Awaiting review".
        const note = document.createElement("span");
        note.textContent = request.owner_note
          ? window.legacyTranslateTemplate
            ? window.legacyTranslateTemplate("Owner note: {{note}}", {
                note: request.owner_note,
              })
            : `Owner note: ${request.owner_note}`
          : "Awaiting review";
        container.appendChild(note);
      }
    }

    if (role === "lawyer" && request.status === "Approved") {
      // The assigned lawyer can verify an approved request one time.
      if (!request.lawyer_verified)
        createButton(container, "Verify", () => verifyRequest(request.id));
      else {
        const verified = document.createElement("span");
        verified.className = "request-verified";
        verified.textContent = "Verified";
        container.appendChild(verified);
      }
    }

    if (
      role === "admin" &&
      request.status === "Approved" &&
      request.requires_admin_execution &&
      !request.admin_approved
    ) {
      // Admin sees this button only when the asset rule requires admin execution.
      createButton(container, "Approve execution", () =>
        approveAdminExecution(request.id),
      );
    }

    // No button or note was added for this role: show a short text.
    if (!container.hasChildNodes())
      container.textContent = "No actions available";
  }

// این تابع تصمیم وارث را درباره درخواست ثبت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// decideBeneficiary: send the independent consent of the other beneficiary.
  async function decideBeneficiary(requestId, action) {
    // A rejection asks for a reason. An approval note is optional.
    const note =
      action === "reject"
        ? prompt(tr("Please explain why you reject this request:")) || ""
        : prompt(tr("Optional consent note:")) || "";
    // A rejection needs a reason with at least five characters.
    if (action === "reject" && note.trim().length < 5) {
      alert(tr("A rejection reason of at least five characters is required."));
      return;
    }
    try {
      const result = await apiRequest(
        `${API_URL}/${requestId}/beneficiary-approval`,
        {
          method: "PATCH",
          body: JSON.stringify({ action, note }),
        },
      );
      alert(result.message); // Show the server message.
      await loadRequests(); // Reload the table.
    } catch (error) {
      alert(error.message);
    }
  }

// این تابع تأیید مدیریتی اجرای درخواست را ثبت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// approveAdminExecution: send the admin execution approval with an optional note.
  async function approveAdminExecution(requestId) {
    const note = prompt(tr("Optional administrator execution note:")) || "";
    try {
      const result = await apiRequest(`${API_URL}/${requestId}/admin-approve`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      });
      alert(result.message); // Show the server message.
      await loadRequests(); // Reload the table.
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Create action button
  // ========================================

// این تابع دکمه موردنظر را می‌سازد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// createButton: make one action button with a text and a click handler, then append it.
  function createButton(container, text, callback) {
    const button = document.createElement("button");

    button.type = "button";
    button.className = "action-btn";
    button.textContent = text;

    button.addEventListener("click", callback);

    container.appendChild(button);
  }

  // ========================================
  // Review request
  // ========================================

// این تابع درخواست را برای بررسی ثبت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// reviewRequest: move a request to Under Review, Approved or Rejected as the owner.
  async function reviewRequest(requestId, action) {
    let note = ""; // Optional owner note.

    // Approval and rejection ask for an optional note.
    if (action === "Approved" || action === "Rejected") {
      note = prompt(tr("Enter an optional review note:")) || "";
    }

    // Starting the review asks for a simple confirmation.
    if (action === "Under Review") {
      if (!confirm(tr("Start reviewing this request?"))) {
        return;
      }
    }

    try {
      const data = await apiRequest(`${API_URL}/${requestId}/review`, {
        method: "PATCH",
        body: JSON.stringify({
          action,
          note,
        }),
      });

      alert(data.message); // Show the server message.

      await loadRequests(); // Reload the table.
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Verify request
  // ========================================

// این تابع درخواست را از نظر تأیید وکیل بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// verifyRequest: send the independent lawyer verification with an optional note.
  async function verifyRequest(requestId) {
    const note = prompt(tr("Enter an optional verification note:")) || "";

    if (!confirm(tr("Verify this request?"))) {
      return;
    }

    try {
      const data = await apiRequest(`${API_URL}/${requestId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      });

      alert(data.message); // Show the server message.

      await loadRequests(); // Reload the table.
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Execute request
  // ========================================

// این تابع درخواست تأییدشده را اجرا می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// executeRequest: ask for confirmation, then run the transfer and show the certificate number.
  async function executeRequest(requestId) {
    const confirmed = confirm(tr("Are you sure you want to execute this request?"));

    if (!confirmed) {
      return;
    }

    try {
      const data = await apiRequest(`${API_URL}/${requestId}/execute`, {
        method: "PATCH",
      });

      // Show the message, with the certificate number when the server sent one.
      alert(
        data.certificateNumber
          ? `${data.message} ${trTemplate("Certificate: {{number}}", { number: data.certificateNumber })}`
          : data.message,
      );

      await loadRequests(); // Reload the table.
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Submit new request
  // ========================================

  // Handle the new request form. Only a beneficiary sees this form.
  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // Stop the normal page reload.

    const assetId = Number(document.getElementById("assetId").value); // Asset id as a number.

    const message = document.getElementById("requestMessage").value.trim(); // Request text.

    // The asset id must be a positive whole number.
    if (!Number.isSafeInteger(assetId) || assetId <= 0) {
      formMessage.textContent = "Enter a valid asset ID.";
      return;
    }

    // The text must have 10 to 1000 characters.
    if (message.length < 10 || message.length > 1000) {
      formMessage.textContent =
        "Your message must be between 10 and 1000 characters.";
      return;
    }

    submitRequestBtn.disabled = true; // Stop a second click while the request is running.
    submitRequestBtn.textContent = "Submitting...";

    formMessage.textContent = ""; // Clear the old message.

    try {
      const data = await apiRequest(API_URL, {
        method: "POST",
        body: JSON.stringify({
          assetId,
          message,
        }),
      });

      formMessage.textContent = data.message; // Show the success message.

      formMessage.classList.remove("is-error");
      formMessage.classList.add("is-success"); // Green text.

      requestForm.reset(); // Clear the form fields.

      await loadRequests(); // Reload the table.
    } catch (error) {
      formMessage.textContent = error.message; // Show the error message.
      formMessage.classList.remove("is-success");
      formMessage.classList.add("is-error"); // Red text.
    } finally {
      submitRequestBtn.disabled = false; // Turn the button on again when the request is done.
      submitRequestBtn.textContent = "Submit Request";
    }
  });

  // ========================================
  // Status filter
  // ========================================

  // Any filter change rebuilds the table with the selected status only.
  statusFilter.addEventListener("change", displayRequests);

  // ========================================
  // Date formatter
  // ========================================

// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// formatDate: turn a database UTC time into a short local date text.
  function formatDate(date) {
    if (!date) {
      return "N/A"; // No date: show "N/A".
    }

    const parsedDate = new Date(date.replace(" ", "T") + "Z"); // Add the T and Z so the browser reads UTC.

    // Bad date: show the raw text.
    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString(document.documentElement.lang || undefined); // Short local date in the page language.
  }

  // ========================================
  // Html escaping
  // ========================================

// این تابع کاراکترهای خاص HTML را ایمن می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// escapeHTML: let the browser encode special characters, then read the safe HTML text back.
  function escapeHTML(value) {
    const element = document.createElement("div");

    element.textContent = value; // The browser escapes <, >, & and quotes here.

    return element.innerHTML; // The escaped text.
  }

  // ========================================
  // Initialize page
  // ========================================

  loadRequests(); // Load the requests when the page is ready.
});
