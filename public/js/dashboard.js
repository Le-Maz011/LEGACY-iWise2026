/* این فایل بخشی از لگاسی است. قبل از تغییرش، روند اصلی و تابع‌های مرتبط را بخوانید و اعتبارسنجی، بررسی نقش‌ها یا کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنمای هم‌تیمی‌ها: تابع‌ها و مسیرهای مرتبط را از روی اسم و روند اجرای کد دنبال کنید. کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const byId = (id) => document.getElementById(id);
const setText = (id, value) => {
  const el = byId(id);
  if (el) el.textContent = value;
};

// این تابع مبلغ را با قالب مناسب نمایش می‌دهد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function money(value) {
  const amount = Number(value || 0);
  return `€${amount.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

// این تابع ظاهر صفحه را متناسب با نقش کاربر تنظیم می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function applyRolePresentation(role) {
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
  const config = settings[role] || settings.owner;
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

  if (role === "beneficiary") {
    byId("beneficiaryStat").hidden = true;
  }
  if (role === "lawyer") {
    byId("beneficiaryStat").hidden = true;
    byId("valueStat").hidden = true;
  }
}

// این تابع اطلاعات داشبورد را دریافت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

async function loadDashboard() {
  const message = byId("dashboardMessage");
  try {
    const response = await fetch("/api/dashboard", {
      credentials: "same-origin",
    });
    if (response.status === 401) {
      location.href = "/login.html";
      return;
    }
    if (!response.ok) {
      const failure = await response.json().catch(() => ({}));
      throw new Error(failure.message || "Could not load your dashboard.");
    }
    const data = await response.json();
    if (!data.user || !data.user.fullName || !data.user.role) {
      throw new Error(
        "Your account details could not be verified. Please sign in again.",
      );
    }
    const role = String(data.user.role).toLowerCase();
    if (role === "admin") {
      location.replace("/admin.html");
      return;
    }
    setText("userName", data.user.fullName);
    setText("userRole", role.charAt(0).toUpperCase() + role.slice(1));
    applyRolePresentation(role);
    setText("assetCount", data.stats.assets ?? 0);
    setText(
      "beneficiaryCount",
      role === "beneficiary"
        ? (data.stats.requests ?? 0)
        : (data.stats.beneficiaries ?? 0),
    );
    setText("requestCount", data.stats.requests ?? 0);
    setText("totalValue", money(data.stats.totalValue));
    message.textContent = "Your account information was loaded successfully.";
    message.classList.add("is-success");
  } catch (error) {
    console.error("Dashboard load failed:", error);
    message.textContent =
      error.message || "Could not load your account information.";
    message.classList.add("is-error");
  }
}
loadDashboard();
