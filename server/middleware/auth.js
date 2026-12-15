// This file contains the "guards" that run before routes. They check who is calling.
const db = require("../database/database"); // Database connection, used to read the user's current session version.

// Returns true when the logged-in session still matches the user row in the database.
// This lets the server cancel old sessions (for example after a password change).
function sessionIsCurrent(req) {
  if (!req.session.user) return false; // No user in the session means not logged in.
  const current = db // Read the user row from the database.
    .prepare("SELECT session_version FROM users WHERE id=?") // Question marks are filled safely with values.
    .get(req.session.user.id); // Run the query with the user id from the session.
  return (
    !!current && // The user must still exist.
    Number(current.session_version || 0) === // Compare the database version
      Number(req.session.user.sessionVersion || 0) // with the version saved in the session when the user logged in.
  );
}

/* این فایل بخشی از LEGACY است. اول روند اصلی و تابع‌های مرتبط را بخوانید؛ اعتبارسنجی، بررسی نقش‌ها و کنترل‌های امنیتی را بدون تست حذف نکنید. */
/* راهنما: این فایل بخشی از LEGACY است. تابع‌ها و مسیرها را از روی نام و روند اجرای کد دنبال کنید و کنترل دسترسی یا اعتبارسنجی را حذف نکنید. */
// این میان‌افزار بررسی می‌کند کاربر وارد حسابش شده باشد؛ ورودی‌ها و اعتبارسنجی مربوط به آن را هم در نظر بگیرید.
// Middleware for API routes: the caller must be logged in, and the response is JSON.
function requireAuth(req, res, next) {
  // If there is no user in the session, refuse with HTTP 401 (not logged in).
  if (!req.session.user) {
    return res.status(401).json({
      message: "Please log in first.",
    });
  }

  // If the session is old or the user was deleted, close the session and clear the cookie.
  if (!sessionIsCurrent(req)) {
    return req.session.destroy(() => {
      res.clearCookie("connect.sid"); // Remove the session cookie from the browser.
      res
        .status(401) // HTTP 401 means "you must log in again".
        .json({
          message: "Your session is no longer valid. Please log in again.",
        });
    });
  }

  next(); // All checks passed. Continue to the actual route handler.
}

// این تابع دسترسی به صفحه را بر اساس وضعیت ورود کاربر کنترل می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Middleware for HTML pages: only a current logged-in session may continue.
// Wrong or missing login sends the browser to the login page instead of JSON.
function requirePageAuth(req, res, next) {
  if (!sessionIsCurrent(req)) {
    // Destroy the old session first, then redirect the browser to the login page.
    if (req.session)
      return req.session.destroy(() => res.redirect("/login.html"));
    // If there is no session object at all, just redirect.
    return res.redirect("/login.html");
  }
  next(); // Logged in. Continue to the page.
}

// این تابع اجازه ورود به صفحه را بر اساس نقش کاربر بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Middleware factory for HTML pages. Pass the roles that may open the page, for example requirePageRole("admin").
// It returns a middleware function that runs before the page is sent.
function requirePageRole(...allowedRoles) {
  return (req, res, next) => {
    // First check that the user is logged in and the session is still valid.
    if (!sessionIsCurrent(req)) {
      // Destroy the old session first, then redirect to login.
      if (req.session)
        return req.session.destroy(() => res.redirect("/login.html"));
      return res.redirect("/login.html");
    }
    // If the user's role is not in the allowed list, send them to their own home page.
    if (!allowedRoles.includes(req.session.user.role)) {
      const destination =
        req.session.user.role === "admin" ? "/admin.html" : "/dashboard.html"; // Admins go to admin.html, others to dashboard.html.
      return res.redirect(destination);
    }
    next(); // Role is allowed. Continue to the page.
  };
}

// این تابع نقش کاربر را برای این عملیات بررسی می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Middleware factory for API routes. Example: requireRole("owner", "admin").
// It checks login first, then checks that the role is in the allowed list. Errors are returned as JSON.
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    // Not logged in: HTTP 401.
    if (!req.session.user) {
      return res.status(401).json({
        message: "Please log in first.",
      });
    }

    // Session is old or invalid: close it, clear the cookie, and answer HTTP 401.
    if (!sessionIsCurrent(req)) {
      return req.session.destroy(() => {
        res.clearCookie("connect.sid"); // Remove the session cookie from the browser.
        res
          .status(401)
          .json({
            message: "Your session is no longer valid. Please log in again.",
          });
      });
    }

    // Logged in, but the role is not allowed for this action: HTTP 403 (forbidden).
    if (!allowedRoles.includes(req.session.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next(); // Allowed. Continue to the route handler.
  };
}

// Export the four guards so route files and server.js can import them.
module.exports = {
  requireAuth, // API: must be logged in.
  requirePageAuth, // Page: must be logged in.
  requirePageRole, // Page: must be logged in with one of the given roles.
  requireRole, // API: must be logged in with one of the given roles.
};
