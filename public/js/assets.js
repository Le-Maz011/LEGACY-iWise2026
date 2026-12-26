/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on assets.html. It lists assets, lets an owner add assets and edit beneficiary shares.
const assetForm = document.getElementById("assetForm"); // Form for a new asset.
const assetFormSection = document.getElementById("assetFormSection"); // Card around the asset form.
const assetName = document.getElementById("assetName"); // Name field.
const assetType = document.getElementById("assetType"); // Type field.
const estimatedValue = document.getElementById("estimatedValue"); // Value field.
const assetDescription = document.getElementById("assetDescription"); // Description field.
const formMessage = document.getElementById("formMessage"); // Message under the asset form.
const loadingMessage = document.getElementById("loadingMessage"); // Loading or error text.
const assetsTableWrapper = document.getElementById("assetsTableWrapper"); // Table container.
const assetsTableBody = document.getElementById("assetsTableBody"); // Table body for the rows.
const emptyState = document.getElementById("emptyState"); // Empty-state message.
const assetCount = document.getElementById("assetCount"); // Asset count card.
const totalValue = document.getElementById("totalValue"); // Value card.

const assignmentForm = document.getElementById("assignmentForm"); // Form for a new share.
const assignmentAsset = document.getElementById("assignmentAsset"); // Asset dropdown.
const assignmentBeneficiary = document.getElementById("assignmentBeneficiary"); // Beneficiary dropdown.
const sharePercentage = document.getElementById("sharePercentage"); // Share percentage field.
const assignmentMessage = document.getElementById("assignmentMessage"); // Message under the share form.
const allocatedPercentage = document.getElementById("allocatedPercentage"); // Sum of assigned shares.
const remainingPercentage = document.getElementById("remainingPercentage"); // Free part of the asset.
const assignmentList = document.getElementById("assignmentList"); // List of current shares.

const assignmentSection = document.querySelector(".assignment-section"); // Whole assignment area.

let currentUser = null; // The logged-in user, filled by checkUserRole().

// این تابع درخواست API را می‌فرستد و پاسخ را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// apiRequest: one helper for JSON API calls. It adds the session cookie and JSON type.
// On 401 it goes to the login page. Other errors throw an Error with the server message.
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
    window.location.href = "/login.html";
    throw new Error("Your session has expired.");
  }

  // Any other error: throw so the caller can show the message.
  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data; // The safe data from the server.
}

// CHECK THE LOGGED IN USER(S)
// این تابع نقش فعلی کاربر را بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// checkUserRole: read the session, change the page text for each role and return true for owners.
async function checkUserRole() {
  const data = await apiRequest("/api/auth/me"); // Who is logged in.
  currentUser = data.user; // Save the user for the other functions.

  if (!currentUser) {
    throw new Error("Could not identify the logged-in user.");
  }

  const isOwner = currentUser.role === "owner"; // True only for owners.

  // Beneficiary view: show only the value of his own share.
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

  // Lawyer view: show the assigned assets and the review text.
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

  // Only an owner sees the "add asset" form.
  if (assetFormSection) {
    assetFormSection.hidden = !isOwner;
  }

  // Only an owner sees the share assignment area.
  if (assignmentSection) {
    assignmentSection.hidden = !isOwner;
  }

  return isOwner; // True for owners.
}

// Load assets
// این تابع دارایی‌ها را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadAssets: show a loading text, read /api/assets and show the rows.
async function loadAssets() {
  try {
    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = "Loading your assets...";
    }

    const data = await apiRequest("/api/assets"); // Read the asset list.
    await displayAssets(data.assets || []); // Build the table rows.
  } catch (error) {
    // Error: show the message in the loading text line.
    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = error.message;
    }

    console.error(error);
  }
}

// Display assets
// این تابع دارایی‌ها را در صفحه نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// displayAssets: build one table row for each asset. For lawyers it also loads the beneficiary table of each asset.
async function displayAssets(assets) {
  if (!assetsTableBody) return; // Not on the assets page: stop.

  assetsTableBody.replaceChildren(); // Remove the old rows.
  let combinedValue = 0; // Sum shown in the value card.
  const isBeneficiary = currentUser?.role === "beneficiary";
  const isLawyer = currentUser?.role === "lawyer";
  // tr: translate one phrase when the translation helper exists.
  const tr = (phrase) =>
    window.LEGACY_TRANSLATE ? window.LEGACY_TRANSLATE(phrase) : phrase;
  // number: format a number with a short decimal part.
  const number = (value) =>
    Number(value || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });

  // Build the row of each asset.
  for (const asset of assets) {
    const fullValue = Number(asset.estimated_value || 0); // Full asset value.
    // Beneficiaries see only their share of the value. Other roles see 100%.
    const sharePercentage = isBeneficiary
      ? Number(asset.share_percentage || 0)
      : 100;
    const value = (fullValue * sharePercentage) / 100; // Value of this user's part.
    combinedValue += isBeneficiary ? value : fullValue; // Add to the card total.

    const row = document.createElement("tr"); // The new row.
    const nameCell = document.createElement("td"); // Asset name.
    nameCell.textContent = asset.name || tr("Unnamed asset");
    const typeCell = document.createElement("td"); // Asset type.
    typeCell.textContent = asset.asset_type || "—";
    const valueCell = document.createElement("td"); // Money value.
    // Beneficiaries see the share value and the percentage. Other roles see the full value.
    valueCell.textContent = isBeneficiary
      ? `${number(value)} (${sharePercentage}%)`
      : number(fullValue);
    const dateCell = document.createElement("td"); // Created date.
    if (asset.created_at) {
      const parsedDate = new Date(asset.created_at.replace(" ", "T")); // Local date object.
      dateCell.textContent = Number.isNaN(parsedDate.getTime())
        ? asset.created_at // Bad date: show the raw text.
        : parsedDate.toLocaleDateString(); // Short local date.
    } else {
      dateCell.textContent = "—";
    }
    row.append(nameCell, typeCell, valueCell, dateCell); // Put the four cells in the row.
    assetsTableBody.appendChild(row); // Add the row to the table.

    // Lawyers get an extra details row with the beneficiary shares of this asset.
    if (isLawyer) {
      const detailsRow = document.createElement("tr");
      detailsRow.className = "lawyer-beneficiary-details-row";
      const detailsCell = document.createElement("td");
      detailsCell.colSpan = 4; // The cell spans all four columns.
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
        // Read the shares of this asset.
        const allocation = await apiRequest(
          `/api/assets/${encodeURIComponent(asset.id)}/beneficiaries`,
        );
        const beneficiaries = allocation.beneficiaries || [];
        if (!beneficiaries.length) {
          // No beneficiaries: show a short text.
          const empty = document.createElement("p");
          empty.className = "lawyer-beneficiary-empty";
          empty.textContent = tr(
            "No beneficiaries are assigned to this asset.",
          );
          panel.appendChild(empty);
        } else {
          // Build a small table of beneficiary shares.
          const table = document.createElement("table");
          table.className = "lawyer-beneficiary-table";
          const thead = document.createElement("thead");
          const headerRow = document.createElement("tr");
          // Four column titles.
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
          // One row for each beneficiary of this asset.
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
        // Could not load the shares: show the error text in the panel.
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

  if (assetCount) assetCount.textContent = assets.length; // Number of assets.
  if (totalValue) totalValue.textContent = number(combinedValue); // Total value.
  if (loadingMessage) loadingMessage.hidden = true; // Hide the loading text.
  if (assetsTableWrapper) assetsTableWrapper.hidden = assets.length === 0; // Hide the table when empty.
  if (emptyState) emptyState.hidden = assets.length !== 0; // Show the empty text when empty.
}

// Register a new asset
// The form exists only for owners. POST /api/assets creates the asset and its default rules.
if (assetForm) {
  assetForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // Stop the normal page reload.

    const submitButton = assetForm.querySelector("button[type='submit']"); // Submit button.

    if (submitButton) {
      submitButton.disabled = true; // Stop a second click while the request is running.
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
          estimatedValue: estimatedValue.value || null, // Empty field becomes null.
          description: assetDescription.value.trim(),
        }),
      });

      if (formMessage) {
        formMessage.textContent =
          result.message || "Asset registered successfully.";
      }

      assetForm.reset(); // Clear the form fields.
      await loadAssets(); // Reload the table.
      await loadAssignmentOptions(); // Reload the share form dropdowns.
    } catch (error) {
      if (formMessage) {
        formMessage.textContent = error.message;
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false; // Turn the button on again when the request is done.
      }
    }
  });
}

// Load assets and beneficiaries into the dropdowns
// این تابع گزینه‌های تخصیص دارایی را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// loadAssignmentOptions: fill the two dropdowns of the share form. Only an owner uses this.
async function loadAssignmentOptions() {
  // Need the two dropdowns and the user. Only an owner can assign shares.
  if (!assignmentAsset || !assignmentBeneficiary || !currentUser) {
    return;
  }

  if (currentUser.role !== "owner") {
    return;
  }

  try {
    // Read assets and beneficiaries at the same time.
    const [assetsData, beneficiariesData] = await Promise.all([
      apiRequest("/api/assets"),
      apiRequest("/api/beneficiaries"),
    ]);

    assignmentAsset.replaceChildren(); // Remove the old asset options.
    assignmentBeneficiary.replaceChildren(); // Remove the old beneficiary options.

    // First asset option: empty value, short text.
    const assetPlaceholder = document.createElement("option");
    assetPlaceholder.value = "";
    assetPlaceholder.textContent = "Select an asset";
    assignmentAsset.appendChild(assetPlaceholder);

    // First beneficiary option: empty value, short text.
    const beneficiaryPlaceholder = document.createElement("option");
    beneficiaryPlaceholder.value = "";
    beneficiaryPlaceholder.textContent = "Select a beneficiary";
    assignmentBeneficiary.appendChild(beneficiaryPlaceholder);

    const assets = assetsData.assets || []; // Asset list.
    const beneficiaries = beneficiariesData.beneficiaries || []; // Beneficiary list.

    // Add one option for each asset.
    assets.forEach((asset) => {
      const option = document.createElement("option");
      option.value = asset.id;
      option.textContent = asset.name;
      assignmentAsset.appendChild(option);
    });

    // Add one option for each beneficiary. Use the first name field that exists.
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

    // Show a hint when one of the lists is empty. Otherwise clear the message.
    if (assignmentMessage) {
      if (assets.length === 0 || beneficiaries.length === 0) {
        assignmentMessage.textContent =
          "You need at least one asset and one beneficiary before making an assignment.";
      } else {
        assignmentMessage.textContent = "";
      }
    }

    // When assets exist, load the current shares of the selected asset.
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
// loadCurrentAssignments: show the shares of the selected asset, each with an input and a Save button.
async function loadCurrentAssignments() {
  if (!assignmentAsset || !assignmentList) return; // Missing elements: stop.

  const assetId = assignmentAsset.value; // Selected asset id, or "".
  assignmentList.replaceChildren(); // Remove the old rows.

  // No asset selected: show 0% allocated and 100% free, then stop.
  if (!assetId) {
    if (allocatedPercentage) allocatedPercentage.textContent = "0%";
    if (remainingPercentage) remainingPercentage.textContent = "100%";
    return;
  }

  try {
    // Read the shares of this asset.
    const data = await apiRequest(
      `/api/assets/${encodeURIComponent(assetId)}/beneficiaries`,
    );

    // Show the allocated and remaining percentages.
    if (allocatedPercentage) {
      allocatedPercentage.textContent = `${data.allocated}%`;
    }

    if (remainingPercentage) {
      remainingPercentage.textContent = `${data.remaining}%`;
    }

    // Build one editable row for each beneficiary who has a share.
    (data.beneficiaries || []).forEach((beneficiary) => {
      const row = document.createElement("div");
      row.className = "assignment-person";

      const name = document.createElement("span"); // Beneficiary name.
      name.textContent =
        beneficiary.full_name ||
        beneficiary.fullName ||
        beneficiary.name ||
        "Unnamed beneficiary";

      const controls = document.createElement("div"); // Input and button group.
      controls.className = "assignment-edit-controls";
      const percentageInput = document.createElement("input"); // New share field.
      percentageInput.type = "number";
      // The input cannot go below the part already transferred.
      percentageInput.min = String(beneficiary.transferred_percentage || 0.01);
      percentageInput.max = "100";
      percentageInput.step = "0.01"; // Two decimal steps.
      percentageInput.value = Number(beneficiary.share_percentage).toString(); // Current share.
      percentageInput.setAttribute(
        "aria-label",
        window.legacyTranslateTemplate
          ? window.legacyTranslateTemplate("Share percentage for {{name}}", {
              name: name.textContent,
            })
          : `Share percentage for ${name.textContent}`,
      );
      percentageInput.style.width = "92px";
      const percentLabel = document.createElement("span"); // Percent sign.
      percentLabel.textContent = "%";
      const saveButton = document.createElement("button"); // Save button.
      saveButton.type = "button";
      saveButton.className = "secondary-button";
      saveButton.textContent = window.LEGACY_TRANSLATE
        ? window.LEGACY_TRANSLATE("Save")
        : "Save";
      // On click: send PATCH with the new share value.
      saveButton.addEventListener("click", async () => {
        const nextShare = Number(percentageInput.value); // New value as a number.
        saveButton.disabled = true; // Stop a second click while the request is running.
        try {
          const result = await apiRequest(
            `/api/assets/${encodeURIComponent(assetId)}/beneficiaries/${encodeURIComponent(beneficiary.id)}`,
            {
              method: "PATCH",
              body: JSON.stringify({ sharePercentage: nextShare }),
            },
          );
          if (assignmentMessage) assignmentMessage.textContent = result.message;
          await loadCurrentAssignments(); // Reload the shares.
        } catch (error) {
          if (assignmentMessage) assignmentMessage.textContent = error.message;
        } finally {
          saveButton.disabled = false; // Turn the button on again when the request is done.
        }
      });
      controls.append(percentageInput, percentLabel, saveButton); // Put the three controls in the group.
      row.append(name, controls); // Put the name and the group in the row.
      assignmentList.appendChild(row); // Add the row to the list.
    });
  } catch (error) {
    if (assignmentMessage) {
      assignmentMessage.textContent = error.message;
    }
  }
}

// Asset dropdown changed: reload its current shares.
if (assignmentAsset) {
  assignmentAsset.addEventListener("change", loadCurrentAssignments);
}

// Submit a new assignment
// The form exists only for owners. POST /api/assets/:assetId/beneficiaries creates the share.
if (assignmentForm) {
  assignmentForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // Stop the normal page reload.

    const assetId = assignmentAsset.value; // Selected asset id.

    // Need an asset first. Stop when none is selected.
    if (!assetId) {
      assignmentMessage.textContent = "Please select an asset.";
      return;
    }

    const submitButton = assignmentForm.querySelector("button[type='submit']"); // Submit button.

    if (submitButton) {
      submitButton.disabled = true; // Stop a second click while the request is running.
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

      sharePercentage.value = ""; // Clear the share field.
      assignmentBeneficiary.value = ""; // Reset the beneficiary dropdown.

      await loadCurrentAssignments(); // Reload the shares.
    } catch (error) {
      assignmentMessage.textContent = error.message;
    } finally {
      if (submitButton) {
        submitButton.disabled = false; // Turn the button on again when the request is done.
      }
    }
  });
}

// Start the page
// این تابع بخش‌های لازم صفحه را آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// initializePage: check the role, load the assets, and load the share dropdowns for owners.
async function initializePage() {
  try {
    const isOwner = await checkUserRole(); // Read the role and adapt the page.

    await loadAssets(); // Load and show the asset rows.

    if (isOwner) {
      await loadAssignmentOptions(); // Owners also get the share form data.
    }
  } catch (error) {
    console.error(error);

    // Show the error in the loading text line.
    if (loadingMessage) {
      loadingMessage.hidden = false;
      loadingMessage.textContent = error.message;
    }
  }
}

initializePage(); // Start the page when the script loads.
