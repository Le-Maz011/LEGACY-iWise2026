/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on documents.html: list documents, upload a private file, add links, review and delete.
const form = document.getElementById("documentForm"); // Form for adding a document.
const list = document.getElementById("documentsList"); // Container for the document cards.
const empty = document.getElementById("documentsEmpty"); // Empty-state message.
const count = document.getElementById("documentCount"); // Number of document records.
const formMessage = document.getElementById("documentFormMessage"); // Message line under the form.
let currentUser = null; // The logged-in user, filled by loadDocuments().

// این تابع درخواست API را می‌فرستد و پاسخ آن را برمی‌گرداند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// api: one helper for JSON API calls. It adds the session cookie and JSON type.
// On 401 it goes to the login page. Other errors throw an Error with the server message.
async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin", // Send the session cookie.
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }, // Keep extra headers when given.
  });
  const data = await response.json().catch(() => ({})); // Use {} when the body is not JSON.
  // Session is gone: send the user to the login page and stop.
  if (response.status === 401) {
    window.location.href = "/login.html";
    throw new Error("Your session has expired.");
  }
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data; // The safe data from the server.
}
// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// formatDate: turn a database UTC time ("YYYY-MM-DD HH:MM:SS") into local date text.
function formatDate(value) {
  if (!value) return "Date unavailable"; // No value: show a fixed text.
  const d = new Date(value.replace(" ", "T") + "Z"); // Add the T and Z so the browser reads UTC.
  return Number.isNaN(d.getTime())
    ? value // Bad date: show the raw text.
    : d.toLocaleString(document.documentElement.lang || "en-US"); // Use the page language.
}
// این تابع متن موردنظر را به خروجی اضافه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// addText: make a new element with a tag name, set its text, append it and return it.
function addText(parent, tag, value) {
  const el = document.createElement(tag);
  el.textContent = value || ""; // Empty text when value is missing.
  parent.append(el);
  return el;
}

// این تابع مدارک را برای نمایش آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// renderDocuments: build one card for each document record.
function renderDocuments(documents) {
  list.replaceChildren(); // Remove the old cards.
  // Show "1 document record" or "N document records", translated when the helper exists.
  count.textContent = window.legacyTranslateTemplate
    ? window.legacyTranslateTemplate(
        documents.length === 1
          ? "{{count}} document record"
          : "{{count}} document records",
        { count: documents.length },
      )
    : `${documents.length} document record${documents.length === 1 ? "" : "s"}`;
  empty.hidden = documents.length !== 0; // Show the empty message only when there are no records.
  // Build the card of each document.
  documents.forEach((doc) => {
    const item = document.createElement("article"); // The card.
    item.className = "record-item";
    const head = document.createElement("div"); // Top part with text and buttons.
    head.className = "record-item-head";
    const details = document.createElement("div"); // Text part of the card.
    addText(details, "h4", doc.title); // Document title.
    // Type of the document and the asset name, or "General record".
    const tr = (text) =>
      window.LEGACY_TRANSLATE ? window.LEGACY_TRANSLATE(text) : text;
    addText(
      details,
      "p",
      `${tr(doc.document_type || "Other")} · ${doc.asset_name || tr("General record")}`,
    );
    addText(details, "p", doc.description || "No description provided.");
    // Added time and file name line, translated when the helper exists.
    addText(
      details,
      "span",
      window.legacyTranslateTemplate
        ?           window.legacyTranslateTemplate("Added {{date}} · {{file}}", {
            date: formatDate(doc.created_at),
            file:
              doc.original_filename ||
              (window.LEGACY_TRANSLATE
                ? window.LEGACY_TRANSLATE("No file attached")
                : "No file attached"),
          })
        : `Added ${formatDate(doc.created_at)} · ${doc.original_filename || "No file attached"}`,
    );
    // Review line: who reviewed the document and when, or "Awaiting review".
    const status = doc.verified_at
      ? window.legacyTranslateTemplate
        ? window.legacyTranslateTemplate(
            "Reviewed by {{reviewer}} on {{date}}",
            {
              reviewer:
                doc.verifier_name ||
                (window.LEGACY_TRANSLATE
                  ? window.LEGACY_TRANSLATE("authorized reviewer")
                  : "authorized reviewer"),
              date: formatDate(doc.verified_at),
            },
          )
        : `Reviewed by ${doc.verifier_name || "authorized reviewer"} on ${formatDate(doc.verified_at)}`
      : "Awaiting review";
    addText(details, "p", status);
    // Private uploaded file: add a download link.
    if (doc.stored_filename) {
      const link = document.createElement("a");
      link.href = `/api/documents/${doc.id}/download`;
      link.textContent = "Download private file";
      link.rel = "noopener";
      details.append(link);
    }
    // Outside link: open it in a new tab with safe rel values.
    if (doc.reference_url) {
      const link = document.createElement("a");
      link.href = doc.reference_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open external reference";
      details.append(link);
    }
    head.append(details); // Put the text part into the card head.
    // Owners and lawyers can review a document of an asset when it is not reviewed yet.
    if (
      (currentUser.role === "owner" || currentUser.role === "lawyer") &&
      doc.asset_id &&
      !doc.verified_at
    ) {
      const review = document.createElement("button");
      review.type = "button";
      review.className = "secondary-button";
      review.textContent = "Mark reviewed";
      // On click: ask for an optional note, then send PATCH /review.
      review.addEventListener("click", async () => {
        const note = prompt("Review note (optional):") || "";
        try {
          const result = await api(`/api/documents/${doc.id}/review`, {
            method: "PATCH",
            body: JSON.stringify({ note }),
          });
          formMessage.textContent = result.message;
          await loadDocuments(); // Reload the list.
        } catch (e) {
          formMessage.textContent = e.message;
        }
      });
      head.append(review);
    }
    // The owner who owns the row can delete it.
    if (currentUser.role === "owner" && doc.owner_id === currentUser.id) {
      const remove = document.createElement("button");
      remove.className = "delete-record";
      remove.type = "button";
      remove.textContent = "Delete";
      // On click: ask for confirmation, then send DELETE.
      remove.addEventListener("click", async () => {
        if (
          !confirm(
            window.legacyTranslateTemplate
              ? window.legacyTranslateTemplate('Delete \"{{title}}\"?', {
                  title: doc.title,
                })
              : `Delete "${doc.title}"?`,
          )
        )
          return;
        try {
          await api(`/api/documents/${doc.id}`, { method: "DELETE" });
          await loadDocuments(); // Reload the list.
        } catch (e) {
          formMessage.textContent = e.message;
        }
      });
      head.append(remove);
    }
    item.append(head); // Put the head into the card.
    list.append(item); // Add the card to the list.
  });
}

// این تابع مدارک را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadDocuments: read the session, prepare the form for the role, then load and show the documents.
async function loadDocuments() {
  try {
    const session = await api("/api/auth/me"); // Who is logged in.
    currentUser = session.user;
    const isOwner = currentUser.role === "owner";
    // Owners and beneficiaries see the add form. Lawyers do not.
    document.getElementById("documentFormCard").hidden = !(
      isOwner || currentUser.role === "beneficiary"
    );
    // Only owners can link a document to an asset.
    document.getElementById("documentAsset").disabled = !isOwner;
    if (isOwner) {
      // Fill the asset list with the assets of this owner.
      const assets = await api("/api/assets");
      const select = document.getElementById("documentAsset");
      select.replaceChildren(new Option("General document", "")); // First option has an empty value.
      (assets.assets || []).forEach((asset) =>
        select.add(new Option(asset.name, asset.id)),
      );
    }
    const data = await api("/api/documents"); // Load the documents.
    renderDocuments(data.documents || []); // Build the cards.
  } catch (error) {
    formMessage.textContent = error.message;
  }
}

// Handle the add form. A chosen file goes to /upload as base64; without a file, an owner sends a link record.
form.addEventListener("submit", async (event) => {
  event.preventDefault(); // Stop the normal page reload.
  const button = form.querySelector("button[type='submit']"); // Submit button.
  button.disabled = true; // Stop a second click while the request is running.
  formMessage.textContent = "Saving document...";
  try {
    const file = document.getElementById("documentFile").files[0]; // Chosen file, or undefined.
    // Values shared by both send paths.
    const common = {
      title: document.getElementById("documentTitle").value.trim(),
      assetId: document.getElementById("documentAsset").value || null,
      requestId: document.getElementById("documentRequest").value || null,
      documentType: document.getElementById("documentType").value,
      description: document.getElementById("documentDescription").value.trim(),
    };
    let result;
    if (file) {
      // File path: check the size here too. The server checks it again.
      if (file.size > 5 * 1024 * 1024)
        throw new Error("The file exceeds the 5 MB limit.");
      const bytes = new Uint8Array(await file.arrayBuffer()); // File bytes.
      // Build a binary string in 0x8000-byte blocks. Small blocks avoid a call stack overflow.
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000)
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      // Send base64 text to /upload. btoa() turns the binary string into base64.
      result = await api("/api/documents/upload", {
        method: "POST",
        body: JSON.stringify({
          ...common,
          filename: file.name,
          mimeType: file.type,
          dataBase64: btoa(binary),
        }),
      });
    } else {
      // No file: only an owner may add a metadata-only record with a link.
      if (currentUser.role !== "owner")
        throw new Error(
          "Beneficiaries must attach an actual file to a request.",
        );
      result = await api("/api/documents", {
        method: "POST",
        body: JSON.stringify({
          ...common,
          referenceUrl: document.getElementById("referenceUrl").value.trim(),
        }),
      });
    }
    form.reset(); // Clear the form fields.
    formMessage.textContent = result.message; // Show the success message.
    await loadDocuments(); // Reload the list.
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    button.disabled = false; // Turn the button on again when the request is done.
  }
});
loadDocuments(); // Load the documents when the page opens.
