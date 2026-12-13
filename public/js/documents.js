/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const form = document.getElementById("documentForm");
const list = document.getElementById("documentsList");
const empty = document.getElementById("documentsEmpty");
const count = document.getElementById("documentCount");
const formMessage = document.getElementById("documentFormMessage");
let currentUser = null;

// این تابع درخواست API را می‌فرستد و پاسخ آن را برمی‌گرداند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

async function api(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    window.location.href = "/login.html";
    throw new Error("Your session has expired.");
  }
  if (!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
// این تابع تاریخ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function formatDate(value) {
  if (!value) return "Date unavailable";
  const d = new Date(value.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime())
    ? value
    : d.toLocaleString(document.documentElement.lang || "en-US");
}
// این تابع متن موردنظر را به خروجی اضافه می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function addText(parent, tag, value) {
  const el = document.createElement(tag);
  el.textContent = value || "";
  parent.append(el);
  return el;
}

// این تابع مدارک را برای نمایش آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function renderDocuments(documents) {
  list.replaceChildren();
  count.textContent = window.legacyTranslateTemplate
    ? window.legacyTranslateTemplate(
        documents.length === 1
          ? "{{count}} document record"
          : "{{count}} document records",
        { count: documents.length },
      )
    : `${documents.length} document record${documents.length === 1 ? "" : "s"}`;
  empty.hidden = documents.length !== 0;
  documents.forEach((doc) => {
    const item = document.createElement("article");
    item.className = "record-item";
    const head = document.createElement("div");
    head.className = "record-item-head";
    const details = document.createElement("div");
    addText(details, "h4", doc.title);
    addText(
      details,
      "p",
      `${doc.document_type || "Other"} · ${doc.asset_name || "General record"}`,
    );
    addText(details, "p", doc.description || "No description provided.");
    addText(
      details,
      "span",
      window.legacyTranslateTemplate
        ? window.legacyTranslateTemplate("Added {{date}} · {{file}}", {
            date: formatDate(doc.created_at),
            file: doc.original_filename || "No file attached",
          })
        : `Added ${formatDate(doc.created_at)} · ${doc.original_filename || "No file attached"}`,
    );
    const status = doc.verified_at
      ? window.legacyTranslateTemplate
        ? window.legacyTranslateTemplate(
            "Reviewed by {{reviewer}} on {{date}}",
            {
              reviewer: doc.verifier_name || "authorized reviewer",
              date: formatDate(doc.verified_at),
            },
          )
        : `Reviewed by ${doc.verifier_name || "authorized reviewer"} on ${formatDate(doc.verified_at)}`
      : "Awaiting review";
    addText(details, "p", status);
    if (doc.stored_filename) {
      const link = document.createElement("a");
      link.href = `/api/documents/${doc.id}/download`;
      link.textContent = "Download private file";
      link.rel = "noopener";
      details.append(link);
    }
    if (doc.reference_url) {
      const link = document.createElement("a");
      link.href = doc.reference_url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Open external reference";
      details.append(link);
    }
    head.append(details);
    if (
      (currentUser.role === "owner" || currentUser.role === "lawyer") &&
      doc.asset_id &&
      !doc.verified_at
    ) {
      const review = document.createElement("button");
      review.type = "button";
      review.className = "secondary-button";
      review.textContent = "Mark reviewed";
      review.addEventListener("click", async () => {
        const note = prompt("Review note (optional):") || "";
        try {
          const result = await api(`/api/documents/${doc.id}/review`, {
            method: "PATCH",
            body: JSON.stringify({ note }),
          });
          formMessage.textContent = result.message;
          await loadDocuments();
        } catch (e) {
          formMessage.textContent = e.message;
        }
      });
      head.append(review);
    }
    if (currentUser.role === "owner" && doc.owner_id === currentUser.id) {
      const remove = document.createElement("button");
      remove.className = "delete-record";
      remove.type = "button";
      remove.textContent = "Delete";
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
          await loadDocuments();
        } catch (e) {
          formMessage.textContent = e.message;
        }
      });
      head.append(remove);
    }
    item.append(head);
    list.append(item);
  });
}

// این تابع مدارک را از سرور می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

async function loadDocuments() {
  try {
    const session = await api("/api/auth/me");
    currentUser = session.user;
    const isOwner = currentUser.role === "owner";
    document.getElementById("documentFormCard").hidden = !(
      isOwner || currentUser.role === "beneficiary"
    );
    document.getElementById("documentAsset").disabled = !isOwner;
    if (isOwner) {
      const assets = await api("/api/assets");
      const select = document.getElementById("documentAsset");
      select.replaceChildren(new Option("General document", ""));
      (assets.assets || []).forEach((asset) =>
        select.add(new Option(asset.name, asset.id)),
      );
    }
    const data = await api("/api/documents");
    renderDocuments(data.documents || []);
  } catch (error) {
    formMessage.textContent = error.message;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector("button[type='submit']");
  button.disabled = true;
  formMessage.textContent = "Saving document...";
  try {
    const file = document.getElementById("documentFile").files[0];
    const common = {
      title: document.getElementById("documentTitle").value.trim(),
      assetId: document.getElementById("documentAsset").value || null,
      requestId: document.getElementById("documentRequest").value || null,
      documentType: document.getElementById("documentType").value,
      description: document.getElementById("documentDescription").value.trim(),
    };
    let result;
    if (file) {
      if (file.size > 5 * 1024 * 1024)
        throw new Error("The file exceeds the 5 MB limit.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = "";
      for (let i = 0; i < bytes.length; i += 0x8000)
        binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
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
    form.reset();
    formMessage.textContent = result.message;
    await loadDocuments();
  } catch (error) {
    formMessage.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
loadDocuments();
