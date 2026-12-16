/* این فایل بخشی از لگاسی است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// This script runs on dashboard.html and fills the summary numbers for the logged-in user.
const byId = (id) => document.getElementById(id); // Short helper for getElementById.
// setText: change the text of an element, if that element exists.
const setText = (id, value) => {
  const el = byId(id);
  if (el) el.textContent = value;
};

// این تابع مبلغ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// money: turn a number into a euro text, for example 1250.5 -> "€1,250.5".
function money(value) {
  const amount = Number(value || 0); // Missing value counts as 0.
  return `€${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

// این تابع ظاهر صفحه را متناسب با نقش کاربر تنظیم می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// applyRolePresentation: change the labels and hints on the page for the role of the user.
function applyRolePresentation(role) {
  // Text settings for each role. Unknown roles fall back to the owner text below.
  const settings = {
    owner: {
      description:
        "Manage your assets and the inheritance conditions you have defined.",
      assetLabel: "Registered assets",
      assetHint: "Assets owned by you",
      beneficiaryLabel: "Beneficiaries",
      beneficiaryHint: "People assigned to your assets", 
      requestLabel: "Transfer requests",
      requestHint: "Requests concerning your assets",
      valueLabel: "Estimated asset value",
      valueHint: "Combined value of your registered assets",
      title: "Manage your inheritance plan",
      body: "Register assets, assign beneficiaries, define transfer conditions, and review requests before any transfer is executed.",
    },
    beneficiary: {
      description:
        "Review the assets assigned to you and follow your inheritance requests.",
      assetLabel: "Assigned assets",
      assetHint: "Assets linked to your beneficiary account",
      beneficiaryLabel: "Your requests",
      beneficiaryHint: "Requests submitted by your account",
      requestLabel: "Transfer requests",
      requestHint: "Requests submitted by you",
      valueLabel: "Assigned share value",
      valueHint: "Estimated value of your assigned shares",
      title: "Your beneficiary workspace",
      body: "Review the transfer conditions set by the owner, submit eligible requests, and provide any required independent approval. You cannot manage the owner's assets or change beneficiary shares.",
    },
    lawyer: {
      description:
        "Review assigned transfer requests and verify the required documents.",
      assetLabel: "Assigned assets",
      assetHint: "Assets for which an owner assigned you",
      beneficiaryLabel: "Assigned requests",
      beneficiaryHint: "Requests connected to your assigned assets",
      requestLabel: "Requests to review",
      requestHint: "Requests within your assigned cases",
      valueLabel: "Asset value",
      valueHint: "Not available in the lawyer workspace",
      title: "Your legal review workspace",
      body: "Review requests and documents only for assets assigned to you. Verify required evidence and record your decision independently.",
    },
  };
  const config = settings[role] || settings.owner; // Pick the role text, or owner text as a fallback.
  // Copy each text value into its page element.
  setText("welcomeDescription", config.description);
  setText("assetLabel", config.assetLabel);
  setText("assetHint", config.assetHint);
  setText("beneficiaryLabel", config.beneficiaryLabel);
  setText("beneficiaryHint", config.beneficiaryHint);
  setText("requestLabel", config.requestLabel);
  setText("requestHint", config.requestHint);
  setText("valueLabel", config.valueLabel);
  setText("valueHint", config.valueHint);
  setText("workspaceTitle", config.title);
  setText("workspaceDescription", config.body);

  // Beneficiaries do not have a separate beneficiary count card.
  if (role === "beneficiary") {
    byId("beneficiaryStat").hidden = true;
  }
  // Lawyers do not have a beneficiary count card or a value card.
  if (role === "lawyer") {
    byId("beneficiaryStat").hidden = true;
    byId("valueStat").hidden = true;
  }
}

// این تابع اطلاعات داشبورد را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadDashboard: read /api/dashboard and fill the name, role and number cards.
async function loadDashboard() {
  const message = byId("dashboardMessage"); // Status line on the page.
  try {
    const response = await fetch("/api/dashboard", {
      credentials: "same-origin", // Send the session cookie.
    });
    // Not logged in: go to the login page.
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    // Any error: read the server message and throw it.
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      throw new Error(failure.message || "Could not load your dashboard.");
    }
    const data = await response.json(); // Read the JSON answer.
    // The answer must contain the user name and role.
    if (!data.user || !data.user.fullName || !data.user.role) {
      throw new Error(
        "Your account details could not be verified. Please sign in again.",
      );
    }
    const role = String(data.user.role).toLowerCase(); // Role in lowercase.
    // Administrators have their own page.
    if (role === "admin") {
      location.replace("/admin.html");
      return;
    }
    setText("userName", data.user.fullName); // Show the name.
    setText("userRole", role.charAt(0).toUpperCase() + role.slice(1)); // Role with a capital first letter.
    applyRolePresentation(role); // Change labels and hints for this role.
    setText("assetCount", data.stats.assets ?? 0); // ?? uses 0 when the value is null or undefined.
    // The second card shows requests for a beneficiary, and the beneficiary count for other roles.
    setText(
      "beneficiaryCount",
      role === "beneficiary"
        ? (data.stats.requests ?? 0)
        : (data.stats.beneficiaries ?? 0),
    );
    setText("requestCount", data.stats.requests ?? 0);
    setText("totalValue", money(data.stats.totalValue)); // Money text.
    message.textContent = "Your account information was loaded successfully.";
    message.classList.add("is-success"); // Green success style.
  } catch (error) {
    console.error("Dashboard load failed:", error);
    message.textContent =
      error.message || "Could not load your account information.";
    message.classList.add("is-error"); // Red error style.
  }
}
loadDashboard(); // Load the dashboard when the page opens.
