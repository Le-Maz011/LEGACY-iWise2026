const db = require("../database/database");

function sessionIsCurrent(req) {
  if (!req.session.user) return false;
  const current = db
    .prepare("SELECT session_version FROM users WHERE id=?")
    .get(req.session.user.id);
  return (
    !!current &&
    Number(current.session_version || 0) ===
      Number(req.session.user.sessionVersion || 0)
  );
}

/* این فایل بخشی از LEGACY است. اول روند اصلی و تابع‌های مرتبط را بخوانید؛ اعتبارسنجی، بررسی نقش‌ها و کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنما: این فایل بخشی از LEGACY است. تابع‌ها و مسیرها را از روی نام و روند اجرای کد دنبال کنید و کنترل دسترسی یا اعتبارسنجی را حذف نکنید. */
// این میان‌افزار بررسی می‌کند کاربر وارد حسابش شده باشد؛ ورودی‌ها و اعتبارسنجی مربوط به آن را هم در نظر بگیرید.
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({
      message: "Please log in first.",
    });
  }

  if (!sessionIsCurrent(req)) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid");
      res
        .status(401)
        .json({
          message: "Your session is no longer valid. Please log in again.",
        });
    });
  }

  next();
}

// این تابع دسترسی به صفحه را بر اساس وضعیت ورود کاربر کنترل می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function requirePageAuth(req, res, next) {
  if (!sessionIsCurrent(req)) {
    if (req.session)
      return req.session.destroy(() => res.redirect("/login.html"));
    return res.redirect("/login.html");
  }
  next();
}

// این تابع اجازه ورود به صفحه را بر اساس نقش کاربر بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function requirePageRole(...allowedRoles) {
  return (req, res, next) => {
    if (!sessionIsCurrent(req)) {
      if (req.session)
        return req.session.destroy(() => res.redirect("/login.html"));
      return res.redirect("/login.html");
    }
    if (!allowedRoles.includes(req.session.user.role)) {
      const destination =
        req.session.user.role === "admin" ? "/admin.html" : "/dashboard.html";
      return res.redirect(destination);
    }
    next();
  };
}

// این تابع نقش کاربر را برای این عملیات بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in first.",
      });
    }

    if (!sessionIsCurrent(req)) {
      return req.session.destroy(() => {
        res.clearCookie("connect.sid");
        res
          .status(401)
          .json({
            message: "Your session is no longer valid. Please log in again.",
          });
      });
    }

    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
}

module.exports = {
  requireAuth,
  requirePageAuth,
  requirePageRole,
  requireRole,
};
