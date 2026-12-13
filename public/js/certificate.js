/* این فایل بخشی از LEGACY است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
document.addEventListener("DOMContentLoaded", async () => {
  const status = document.getElementById("status"),
    fields = document.getElementById("fields"),
    hash = document.getElementById("hash");
  const id = new URLSearchParams(location.search).get("requestId");
  if (!id) {
    status.textContent = "A request ID is required.";
    return;
  }
  try {
    const response = await fetch(
      `/api/requests/${encodeURIComponent(id)}/certificate`,
      { credentials: "same-origin" },
    );
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Certificate unavailable.");
    const c = data.certificate;
    const issued = new Date(c.issued_at).toLocaleString(
      document.documentElement.lang || "en-US",
    );
    status.textContent = window.legacyTranslateTemplate
      ? window.legacyTranslateTemplate(
          "Certificate {{number}} · Issued {{date}}",
          { number: c.certificate_number, date: issued },
        )
      : `Certificate ${c.certificate_number} · Issued ${issued}`;
    const rows = [
      ["Asset", c.asset_name],
      ["Transferred from", c.from_owner_name],
      ["Transferred to", c.to_owner_name],
      ["Ownership transferred", `${Number(c.share_percentage).toFixed(2)}%`],
      ["Request reference", `#${c.request_id}`],
      ["Request date", c.request_date],
    ];
    rows.forEach(([label, value]) => {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value ?? "—";
      fields.append(dt, dd);
    });
    hash.textContent = c.content_hash;
  } catch (error) {
    status.textContent = error.message;
  }
});
