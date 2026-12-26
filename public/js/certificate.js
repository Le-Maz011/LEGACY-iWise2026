/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on certificate.html. It loads one transfer certificate and shows its data.
document.addEventListener("DOMContentLoaded", async () => {
  // Grab the three elements that this script changes.
  const status = document.getElementById("status"),
    fields = document.getElementById("fields"),
    hash = document.getElementById("hash");
  // Read ?requestId=... from the page URL.
  const id = new URLSearchParams(location.search).get("requestId");
  // No id in the URL: stop and show a message.
  if (!id) {
    status.textContent = "A request ID is required.";
    return;
  }
  try {
    // Ask the server for the certificate of this request. encodeURIComponent keeps the id safe in the URL.
    const response = await fetch(
      `/api/requests/${encodeURIComponent(id)}/certificate`,
      { credentials: "same-origin" },
    );
    const data = await response.json(); // Read the JSON answer.
    // A non-2xx answer is an error. Use the server message when it exists.
    if (!response.ok)
      throw new Error(data.message || "Certificate unavailable.");
    const c = data.certificate; // Short name for the certificate object.
    // Issue time as local date text, in the page language.
    const issued = new Date(c.issued_at).toLocaleString(
      document.documentElement.lang || "en-US",
    );
    // Request time: the database stores UTC text, so add T and Z before reading it.
    const requestDate = c.request_date
      ? new Date(c.request_date.replace(" ", "T") + "Z").toLocaleString(
          document.documentElement.lang || "en-US",
        )
      : "—";
    // Title line: certificate number and issue time, translated when the helper exists.
    status.textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(
          "Certificate {{number}} · Issued {{date}}",
          { number: c.certificate_number, date: issued },
        )
      : `Certificate ${c.certificate_number} · Issued ${issued}`;
    // Label and value pairs shown in the details list.
    const rows = [
      ["Asset", c.asset_name],
      ["Transferred from", c.from_owner_name],
      ["Transferred to", c.to_owner_name],
      ["Ownership transferred", `${Number(c.share_percentage).toFixed(2)}%`],
      ["Request reference", `#${c.request_id}`],
      ["Request date", requestDate],
    ];
    // Add one <dt> and one <dd> for each pair.
    rows.forEach(([label, value]) => {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value ?? "—"; // Empty value: show a dash.
      fields.append(dt, dd);
    });
    hash.textContent = c.content_hash; // The SHA-256 fingerprint of the certificate.
  } catch (error) {
    // Show the error text in the status line.
    status.textContent = error.message;
  }
});
