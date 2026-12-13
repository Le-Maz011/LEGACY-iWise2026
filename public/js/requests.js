/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
document.addEventListener("DOMContentLoaded", () => {
  // ========================================
  // Elements
  // ========================================

  const requestForm = document.getElementById("requestForm");
  const requestsTableBody = document.getElementById("requestsTableBody");
  const statusFilter = document.getElementById("statusFilter");
  const formMessage = document.getElementById("formMessage");
  const submitRequestBtn = document.getElementById("submitRequestBtn");

  let allRequests = [];
  let currentUser = null;

  const API_URL = "/api/requests";

  // ========================================
  // Api helper
  // ========================================

// این تابع درخواست API را می‌فرستد و پاسخ را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      window.location.href = "login.html";
      throw new Error("Your session has expired.");
    }

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  }

  // ========================================
  // Load requests
  // ========================================

// این تابع درخواست‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function loadRequests() {
    requestsTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    Loading requests...
                </td>
            </tr>
        `;

    try {
      const data = await apiRequest(API_URL);

      allRequests = data.requests || [];
      currentUser = data.user;

      if (!currentUser) {
        throw new Error("Could not identify the logged-in user.");
      }

      document.getElementById("userName").textContent =
        currentUser.fullName || currentUser.full_name || "User";

      document.getElementById("userRole").textContent = window.legacyTranslate
        ? window.legacyTranslate(currentUser.role)
        : currentUser.role;

      const createSection = document.getElementById("createRequestSection");

      if (createSection) {
        createSection.style.display =
          currentUser.role === "beneficiary" ? "block" : "none";
      }

      updateStatistics();
      displayRequests();
    } catch (error) {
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

  function detectUserRole(request) {
    let role = "Unknown";

    if ("beneficiary_email" in request) {
      role = "owner";
    } else if ("owner_name" in request) {
      role = "beneficiary";
    } else if ("beneficiary_name" in request) {
      role = "lawyer";
    }

    const roleNames = {
      owner: "Owner",
      beneficiary: "Beneficiary",
      lawyer: "Lawyer",
    };

    const userRole = document.getElementById("userRole");

    if (userRole) {
      userRole.textContent = roleNames[role] || "User";
    }

    const createSection = document.getElementById("createRequestSection");

    if (createSection && role !== "beneficiary") {
      createSection.style.display = "none";
    }
  }

  // ========================================
  // Update statistics
  // ========================================

// این تابع آمار صفحه را به‌روز می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function updateStatistics() {
    const total = allRequests.length;

    const pending = allRequests.filter(
      (request) => request.status === "Pending",
    ).length;

    const approved = allRequests.filter(
      (request) => request.status === "Approved",
    ).length;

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

  function displayRequests() {
    const selectedStatus = statusFilter.value;

    let filteredRequests = allRequests;

    if (selectedStatus !== "all") {
      filteredRequests = allRequests.filter(
        (request) => request.status === selectedStatus,
      );
    }

    requestsTableBody.replaceChildren();

    if (filteredRequests.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");

      cell.colSpan = 7;
      cell.className = "empty-message";
      cell.textContent = "No requests found.";

      row.appendChild(cell);
      requestsTableBody.appendChild(row);

      return;
    }

    filteredRequests.forEach((request) => {
      const row = document.createElement("tr");

      addCell(row, request.id);
      addCell(row, request.asset_name || `Asset #${request.asset_id}`);

      addCell(row, request.beneficiary_name || request.owner_name || "N/A");

      addCell(row, request.message || "No details");

      // Status badge
      const statusCell = document.createElement("td");
      const badge = document.createElement("span");

      badge.className = "status-badge " + getStatusClass(request.status);
      badge.textContent = request.status;

      statusCell.appendChild(badge);
      row.appendChild(statusCell);

      // Date
      addCell(row, formatDate(request.created_at));

      // Actions
      const actionCell = document.createElement("td");

      createActionButtons(request, actionCell);

      row.appendChild(actionCell);

      requestsTableBody.appendChild(row);
    });
  }

  // ========================================
  // Table cell helper
  // ========================================

// این تابع یک خانه به جدول اضافه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function addCell(row, value) {
    const cell = document.createElement("td");

    cell.textContent = value ?? "N/A";

    row.appendChild(cell);
  }

  // ========================================
  // Status class
  // ========================================

// این تابع کلاس ظاهری مناسب وضعیت را برمی‌گرداند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function getStatusClass(status) {
    const classes = {
      Pending: "status-pending",
      "Under Review": "status-under-review",
      Approved: "status-approved",
      Rejected: "status-rejected",
      Executed: "status-executed",
    };

    return classes[status] || "";
  }

  // ========================================
  // Create action buttons
  // ========================================

// این تابع دکمه‌های عملیاتی متناسب با وضعیت درخواست را می‌سازد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function createActionButtons(request, container) {
    const role = currentUser.role;
    if (role === "owner") {
      if (request.status === "Pending") {
        createButton(container, "Start Review", () =>
          reviewRequest(request.id, "Under Review"),
        );
        createButton(container, "Reject", () =>
          reviewRequest(request.id, "Rejected"),
        );
      }
      if (request.status === "Under Review") {
        createButton(container, "Approve", () =>
          reviewRequest(request.id, "Approved"),
        );
        createButton(container, "Reject", () =>
          reviewRequest(request.id, "Rejected"),
        );
      }
      if (request.status === "Approved") {
        if (request.requires_admin_execution && !request.admin_approved) {
          const pending = document.createElement("span");
          pending.textContent = "Awaiting administrator approval";
          container.appendChild(pending);
        } else {
          createButton(container, "Execute", () => executeRequest(request.id));
        }
      }
      if (request.status === "Executed" && request.certificate_number) {
        const link = document.createElement("a");
        link.href = `/certificate.html?requestId=${encodeURIComponent(request.id)}`;
        link.textContent = "View certificate";
        link.className = "action-btn";
        container.appendChild(link);
      }
    }

    if (role === "beneficiary") {
      const myApproval = (request.approvals || []).find(
        (item) => Number(item.beneficiary_id) === Number(currentUser.id),
      );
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
      if (!request.lawyer_verified)
        createButton(container, "Verify", () => verifyRequest(request.id));
      else {
        const verified = document.createElement("span");
        verified.textContent = "Verified";
        verified.style.color = "#76d6a7";
        container.appendChild(verified);
      }
    }

    if (
      role === "admin" &&
      request.status === "Approved" &&
      request.requires_admin_execution &&
      !request.admin_approved
    ) {
      createButton(container, "Approve execution", () =>
        approveAdminExecution(request.id),
      );
    }

    if (!container.hasChildNodes())
      container.textContent = "No actions available";
  }

// این تابع تصمیم وارث را درباره درخواست ثبت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function decideBeneficiary(requestId, action) {
    const note =
      action === "reject"
        ? prompt("Please explain why you reject this request:") || ""
        : prompt("Optional consent note:") || "";
    if (action === "reject" && note.trim().length < 5) {
      alert("A rejection reason of at least five characters is required.");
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
      alert(result.message);
      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  }

// این تابع تأیید مدیریتی اجرای درخواست را ثبت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function approveAdminExecution(requestId) {
    const note = prompt("Optional administrator execution note:") || "";
    try {
      const result = await apiRequest(`${API_URL}/${requestId}/admin-approve`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      });
      alert(result.message);
      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Create action button
  // ========================================

// این تابع دکمه موردنظر را می‌سازد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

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

  async function reviewRequest(requestId, action) {
    let note = "";

    if (action === "Approved" || action === "Rejected") {
      note = prompt("Enter an optional review note:") || "";
    }

    if (action === "Under Review") {
      if (!confirm("Start reviewing this request?")) {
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

      alert(data.message);

      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Verify request
  // ========================================

// این تابع درخواست را از نظر تأیید وکیل بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function verifyRequest(requestId) {
    const note = prompt("Enter an optional verification note:") || "";

    if (!confirm("Verify this request?")) {
      return;
    }

    try {
      const data = await apiRequest(`${API_URL}/${requestId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      });

      alert(data.message);

      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Execute request
  // ========================================

// این تابع درخواست تأییدشده را اجرا می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  async function executeRequest(requestId) {
    const confirmed = confirm("Are you sure you want to execute this request?");

    if (!confirmed) {
      return;
    }

    try {
      const data = await apiRequest(`${API_URL}/${requestId}/execute`, {
        method: "PATCH",
      });

      alert(
        data.certificateNumber
          ? `${data.message} Certificate: ${data.certificateNumber}`
          : data.message,
      );

      await loadRequests();
    } catch (error) {
      alert(error.message);
    }
  }

  // ========================================
  // Submit new request
  // ========================================

  requestForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const assetId = Number(document.getElementById("assetId").value);

    const message = document.getElementById("requestMessage").value.trim();

    if (!Number.isSafeInteger(assetId) || assetId <= 0) {
      formMessage.textContent = "Enter a valid asset ID.";
      return;
    }

    if (message.length < 10 || message.length > 1000) {
      formMessage.textContent =
        "Your message must be between 10 and 1000 characters.";
      return;
    }

    submitRequestBtn.disabled = true;
    submitRequestBtn.textContent = "Submitting...";

    formMessage.textContent = "";

    try {
      const data = await apiRequest(API_URL, {
        method: "POST",
        body: JSON.stringify({
          assetId,
          message,
        }),
      });

      formMessage.textContent = data.message;

      formMessage.style.color = "#76d6a7";

      requestForm.reset();

      await loadRequests();
    } catch (error) {
      formMessage.textContent = error.message;
      formMessage.style.color = "#f08d96";
    } finally {
      submitRequestBtn.disabled = false;
      submitRequestBtn.textContent = "Submit Request";
    }
  });

  // ========================================
  // Status filter
  // ========================================

  statusFilter.addEventListener("change", displayRequests);

  // ========================================
  // Date formatter
  // ========================================

// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function formatDate(date) {
    if (!date) {
      return "N/A";
    }

    const parsedDate = new Date(date.replace(" ", "T") + "Z");

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString();
  }

  // ========================================
  // Html escaping
  // ========================================

// این تابع کاراکترهای خاص HTML را ایمن می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

  function escapeHTML(value) {
    const element = document.createElement("div");

    element.textContent = value;

    return element.innerHTML;
  }

  // ========================================
  // Initialize page
  // ========================================

  loadRequests();
});
