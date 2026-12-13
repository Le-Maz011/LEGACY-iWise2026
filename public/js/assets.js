/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const assetForm = document.getElementById("assetForm");
const assetFormSection = document.getElementById("assetFormSection");
const assetName = document.getElementById("assetName");
const assetType = document.getElementById("assetType");
const estimatedValue = document.getElementById("estimatedValue");
const assetDescription = document.getElementById("assetDescription");
const formMessage = document.getElementById("formMessage");
const loadingMessage = document.getElementById("loadingMessage");
const assetsTableWrapper = document.getElementById("assetsTableWrapper");
const assetsTableBody = document.getElementById("assetsTableBody");
const emptyState = document.getElementById("emptyState");
const assetCount = document.getElementById("assetCount");
const totalValue = document.getElementById("totalValue");

const assignmentForm = document.getElementById("assignmentForm");
const assignmentAsset = document.getElementById("assignmentAsset");
const assignmentBeneficiary = document.getElementById("assignmentBeneficiary");
const sharePercentage = document.getElementById("sharePercentage");
const assignmentMessage = document.getElementById("assignmentMessage");
const allocatedPercentage = document.getElementById("allocatedPercentage");
const remainingPercentage = document.getElementById("remainingPercentage");
const assignmentList = document.getElementById("assignmentList");

const assignmentSection = document.querySelector(".assignment-section");

let currentUser = null;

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
    window.location.href = "/login.html";
    throw new Error("Your session has expired.");
  }

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

// CHECK THE LOGGED IN USER(S)
// این تابع نقش فعلی کاربر را بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function checkUserRole() {
  const data = await apiRequest("/api/auth/me");
  currentUser = data.user;

  if (!currentUser) {
    throw new Error("Could not identify the logged-in user.");
  }

  const isOwner = currentUser.role === "owner";

  if (currentUser.role === "beneficiary") {
    const heading = document.querySelector(
      ".asset-stats .stat-card:nth-child(2) p",
    );
    const intro = document.querySelector(".page-intro p:last-child");
    if (heading)
      heading.textContent = "Estimated value of your assigned shares";
    if (intro)
      intro.textContent =
        "Review the assets assigned to you and the estimated value of your allocated share in each one.";
    const pageHeading = document.querySelector(".page-intro h2");
    if (pageHeading) pageHeading.textContent = "Your Assigned Assets";
    const valueHeader = document.querySelector(
      ".assets-table thead th:nth-child(3)",
    );
    if (valueHeader) valueHeader.textContent = "Your Share Value";
  }

  if (currentUser.role === "lawyer") {
    const pageTitle = document.querySelector(".topbar h1, .topbar h2");
    const introTitle = document.querySelector(".page-intro h1, .page-intro h2");
    const introText = document.querySelector(".page-intro p:last-child");
    if (pageTitle) pageTitle.textContent = "Assigned Assets";
    if (introTitle) introTitle.textContent = "Assets Under Your Legal Review";
    if (introText)
      introText.textContent =
        "These are the assets whose owners have assigned you as their lawyer. You can review related beneficiaries, transfer conditions, requests and authorized documents.";
  }

  if (assetFormSection) {
    assetFormSection.hidden = !isOwner;
  }

  if (assignmentSection) {
    assignmentSection.hidden = !isOwner;
  }

  return isOwner;
}

// Load assets
// این تابع دارایی‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadAssets() {
  try {
    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = "Loading your assets...";
    }

    const data = await apiRequest("/api/assets");
    await displayAssets(data.assets || []);
  } catch (error) {
    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = error.message;
    }

    console.error(error);
  }
}

// Display assets
// این تابع دارایی‌ها را در صفحه نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function displayAssets(assets) {
  if (!assetsTableBody) return;

  assetsTableBody.replaceChildren();
  let combinedValue = 0;
  const isBeneficiary = currentUser?.role === "beneficiary";
  const isLawyer = currentUser?.role === "lawyer";
  const tr = (phrase) =>
    window.LEGACY_TRANSLATE ? window.LEGACY_TRANSLATE(phrase) : phrase;
  const number = (value) =>
    Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

  for (const asset of assets) {
    const fullValue = Number(asset.estimated_value || 0);
    const sharePercentage = isBeneficiary
      ? Number(asset.share_percentage || 0)
      : 100;
    const value = (fullValue * sharePercentage) / 100;
    combinedValue += isBeneficiary ? value : fullValue;

    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    nameCell.textContent = asset.name || tr("Unnamed asset");
    const typeCell = document.createElement("td");
    typeCell.textContent = asset.asset_type || "—";
    const valueCell = document.createElement("td");
    valueCell.textContent = isBeneficiary
      ? `${number(value)} (${sharePercentage}%)`
      : number(fullValue);
    const dateCell = document.createElement("td");
    if (asset.created_at) {
      const parsedDate = new Date(asset.created_at.replace(" ", "T"));
      dateCell.textContent = Number.isNaN(parsedDate.getTime())
        ? asset.created_at
        : parsedDate.toLocaleDateString();
    } else {
      dateCell.textContent = "—";
    }
    row.append(nameCell, typeCell, valueCell, dateCell);
    assetsTableBody.appendChild(row);

    if (isLawyer) {
      const detailsRow = document.createElement("tr");
      detailsRow.className = "lawyer-beneficiary-details-row";
      const detailsCell = document.createElement("td");
      detailsCell.colSpan = 4;
      const panel = document.createElement("section");
      panel.className = "lawyer-beneficiary-details";
      const heading = document.createElement("h3");
      heading.textContent = tr("Beneficiary distribution");
      panel.appendChild(heading);
      const intro = document.createElement("p");
      intro.className = "lawyer-beneficiary-intro";
      intro.textContent = `${tr("Asset value")}: ${number(fullValue)}`;
      panel.appendChild(intro);

      try {
        const allocation = await apiRequest(
          `/api/assets/${encodeURIComponent(asset.id)}/beneficiaries`,
        );
        const beneficiaries = allocation.beneficiaries || [];
        if (!beneficiaries.length) {
          const empty = document.createElement("p");
          empty.className = "lawyer-beneficiary-empty";
          empty.textContent = tr(
            "No beneficiaries are assigned to this asset.",
          );
          panel.appendChild(empty);
        } else {
          const table = document.createElement("table");
          table.className = "lawyer-beneficiary-table";
          const thead = document.createElement("thead");
          const headerRow = document.createElement("tr");
          [
            "Beneficiary",
            "Share percentage",
            "Estimated share value",
            "Transferred",
          ].forEach((label) => {
            const th = document.createElement("th");
            th.textContent = tr(label);
            headerRow.appendChild(th);
          });
          thead.appendChild(headerRow);
          const tbody = document.createElement("tbody");
          beneficiaries.forEach((beneficiary) => {
            const beneficiaryRow = document.createElement("tr");
            const name = document.createElement("td");
            name.textContent =
              beneficiary.full_name || tr("Unnamed beneficiary");
            const share = document.createElement("td");
            share.textContent = `${number(beneficiary.share_percentage)}%`;
            const amount = document.createElement("td");
            amount.textContent = number(beneficiary.estimated_share_value);
            const transferred = document.createElement("td");
            transferred.textContent = `${number(beneficiary.transferred_percentage)}% · ${number(beneficiary.transferred_value)}`;
            beneficiaryRow.append(name, share, amount, transferred);
            tbody.appendChild(beneficiaryRow);
          });
          table.append(thead, tbody);
          panel.appendChild(table);
        }
      } catch (error) {
        const errorMessage = document.createElement("p");
        errorMessage.className = "lawyer-beneficiary-error";
        errorMessage.textContent =
          error.message || tr("Could not load beneficiary distribution.");
        panel.appendChild(errorMessage);
      }

      detailsCell.appendChild(panel);
      detailsRow.appendChild(detailsCell);
      assetsTableBody.appendChild(detailsRow);
    }
  }

  if (assetCount) assetCount.textContent = assets.length;
  if (totalValue) totalValue.textContent = number(combinedValue);
  if (loadingMessage) loadingMessage.hidden = true;
  if (assetsTableWrapper) assetsTableWrapper.hidden = assets.length === 0;
  if (emptyState) emptyState.hidden = assets.length !== 0;
}

// Register a new asset
if (assetForm) {
  assetForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const submitButton = assetForm.querySelector("button[type='submit']");

    if (submitButton) {
      submitButton.disabled = true;
    }

    if (formMessage) {
      formMessage.textContent = "Registering asset...";
    }

    try {
      const result = await apiRequest("/api/assets", {
        method: "POST",
        body: JSON.stringify({
          name: assetName.value.trim(),
          assetType: assetType.value,
          estimatedValue: estimatedValue.value || null,
          description: assetDescription.value.trim(),
        }),
      });

      if (formMessage) {
        formMessage.textContent =
          result.message || "Asset registered successfully.";
      }

      assetForm.reset();
      await loadAssets();
      await loadAssignmentOptions();
    } catch (error) {
      if (formMessage) {
        formMessage.textContent = error.message;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

// Load assets and beneficiaries into the dropdowns
// این تابع گزینه‌های تخصیص دارایی را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadAssignmentOptions() {
  if (!assignmentAsset || !assignmentBeneficiary || !currentUser) {
    return;
  }

  if (currentUser.role !== "owner") {
    return;
  }

  try {
    const [assetsData, beneficiariesData] = await Promise.all([
      apiRequest("/api/assets"),
      apiRequest("/api/beneficiaries"),
    ]);

    assignmentAsset.replaceChildren();
    assignmentBeneficiary.replaceChildren();

    const assetPlaceholder = document.createElement("option");
    assetPlaceholder.value = "";
    assetPlaceholder.textContent = "Select an asset";
    assignmentAsset.appendChild(assetPlaceholder);

    const beneficiaryPlaceholder = document.createElement("option");
    beneficiaryPlaceholder.value = "";
    beneficiaryPlaceholder.textContent = "Select a beneficiary";
    assignmentBeneficiary.appendChild(beneficiaryPlaceholder);

    const assets = assetsData.assets || [];
    const beneficiaries = beneficiariesData.beneficiaries || [];

    assets.forEach((asset) => {
      const option = document.createElement("option");
      option.value = asset.id;
      option.textContent = asset.name;
      assignmentAsset.appendChild(option);
    });

    beneficiaries.forEach((beneficiary) => {
      const option = document.createElement("option");
      option.value = beneficiary.id;
      option.textContent =
        beneficiary.full_name ||
        beneficiary.fullName ||
        beneficiary.name ||
        "Unnamed beneficiary";

      assignmentBeneficiary.appendChild(option);
    });

    if (assignmentMessage) {
      if (assets.length === 0 || beneficiaries.length === 0) {
        assignmentMessage.textContent =
          "You need at least one asset and one beneficiary before making an assignment.";
      } else {
        assignmentMessage.textContent = "";
      }
    }

    if (assets.length > 0) {
      await loadCurrentAssignments();
    }
  } catch (error) {
    if (assignmentMessage) {
      assignmentMessage.textContent = error.message;
    }

    console.error(error);
  }
}

// Load current assignments
// این تابع تخصیص‌های فعلی را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function loadCurrentAssignments() {
  if (!assignmentAsset || !assignmentList) return;

  const assetId = assignmentAsset.value;
  assignmentList.replaceChildren();

  if (!assetId) {
    if (allocatedPercentage) allocatedPercentage.textContent = "0%";
    if (remainingPercentage) remainingPercentage.textContent = "100%";
    return;
  }

  try {
    const data = await apiRequest(
      `/api/assets/${encodeURIComponent(assetId)}/beneficiaries`,
    );

    if (allocatedPercentage) {
      allocatedPercentage.textContent = `${data.allocated}%`;
    }

    if (remainingPercentage) {
      remainingPercentage.textContent = `${data.remaining}%`;
    }

    (data.beneficiaries || []).forEach((beneficiary) => {
      const row = document.createElement("div");
      row.className = "assignment-person";

      const name = document.createElement("span");
      name.textContent =
        beneficiary.full_name ||
        beneficiary.fullName ||
        beneficiary.name ||
        "Unnamed beneficiary";

      const controls = document.createElement("div");
      controls.className = "assignment-edit-controls";
      const percentageInput = document.createElement("input");
      percentageInput.type = "number";
      percentageInput.min = String(beneficiary.transferred_percentage || 0.01);
      percentageInput.max = "100";
      percentageInput.step = "0.01";
      percentageInput.value = Number(beneficiary.share_percentage).toString();
      percentageInput.setAttribute(
        "aria-label",
        `Share percentage for ${name.textContent}`,
      );
      percentageInput.style.width = "92px";
      const percentLabel = document.createElement("span");
      percentLabel.textContent = "%";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "secondary-button";
      saveButton.textContent = "Save";
      saveButton.addEventListener("click", async () => {
        const nextShare = Number(percentageInput.value);
        saveButton.disabled = true;
        try {
          const result = await apiRequest(
            `/api/assets/${encodeURIComponent(assetId)}/beneficiaries/${encodeURIComponent(beneficiary.id)}`,
            {
              method: "PATCH",
              body: JSON.stringify({ sharePercentage: nextShare }),
            },
          );
          if (assignmentMessage) assignmentMessage.textContent = result.message;
          await loadCurrentAssignments();
        } catch (error) {
          if (assignmentMessage) assignmentMessage.textContent = error.message;
        } finally {
          saveButton.disabled = false;
        }
      });
      controls.append(percentageInput, percentLabel, saveButton);
      row.append(name, controls);
      assignmentList.appendChild(row);
    });
  } catch (error) {
    if (assignmentMessage) {
      assignmentMessage.textContent = error.message;
    }
  }
}

if (assignmentAsset) {
  assignmentAsset.addEventListener("change", loadCurrentAssignments);
}

// Submit a new assignment
if (assignmentForm) {
  assignmentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const assetId = assignmentAsset.value;

    if (!assetId) {
      assignmentMessage.textContent = "Please select an asset.";
      return;
    }

    const submitButton = assignmentForm.querySelector("button[type='submit']");

    if (submitButton) {
      submitButton.disabled = true;
    }

    assignmentMessage.textContent = "Saving assignment...";

    try {
      const result = await apiRequest(
        `/api/assets/${encodeURIComponent(assetId)}/beneficiaries`,
        {
          method: "POST",
          body: JSON.stringify({
            beneficiaryId: assignmentBeneficiary.value,
            sharePercentage: sharePercentage.value,
          }),
        },
      );

      assignmentMessage.textContent =
        result.message || "Beneficiary assigned successfully.";

      sharePercentage.value = "";
      assignmentBeneficiary.value = "";

      await loadCurrentAssignments();
    } catch (error) {
      assignmentMessage.textContent = error.message;
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
      }
    }
  });
}

// Start the page
// این تابع بخش‌های لازم صفحه را آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
async function initializePage() {
  try {
    const isOwner = await checkUserRole();

    await loadAssets();

    if (isOwner) {
      await loadAssignmentOptions();
    }
  } catch (error) {
    console.error(error);

    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = error.message;
    }
  }
}

initializePage();
