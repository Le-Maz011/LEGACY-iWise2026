// This router handles everything about accounts: register, login, profile, password and logout.
const express = require("express"); // Express gives us Router().
const bcrypt = require("bcryptjs"); // bcrypt hashes passwords so the real password is never stored.
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth } = require("../middleware/auth"); // Guard: only logged-in users pass.

const router = express.Router(); // A small Express app that holds only the /api/auth routes.

// Lightweight per-process throttling for local deployments. Production deployments
// should additionally enforce rate limits at the reverse proxy/load balancer.
// Map from client IP address to { count, resetAt }. It lives in memory, so it resets on restart.
const loginAttempts = new Map();
// این تابع تعداد تلاش‌های ورود را محدود می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// Runs before POST /login. It blocks an IP address after 10 attempts in 15 minutes.
function loginThrottle(req, res, next) {
  // Use the caller's IP address as the key. Fall back to "unknown" if it is missing.
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now(); // Current time in milliseconds.
  // Read the old record for this IP, or create a fresh one with a 15-minute window.
  const entry = loginAttempts.get(key) || {
    count: 0, // Number of attempts in this window.
    resetAt: now + 15 * 60 * 1000, // Window end time: now + 15 minutes.
  };
  // If the window has passed, start a new window with a zero count.
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 15 * 60 * 1000;
  }
  // 10 or more attempts: answer HTTP 429 (too many requests) and stop the request here.
  if (entry.count >= 10)
    return res.status(429).json({
      success: false,
      message: "Too many sign-in attempts. Try again in 15 minutes.",
    });
  entry.count += 1; // Count this attempt.
  loginAttempts.set(key, entry); // Save the updated record back into the Map.
  next(); // Continue to the login handler.
}

// این تابع آدرس ایمیل را به قالب یکسان تبدیل می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Email is stored and compared in lowercase with no spaces, so "A@b.com" and "a@b.com" are the same account.
function normalizeEmail(email) {
  return String(email || "") // Convert to string; use "" when email is missing.
    .trim() // Remove spaces at the start and end.
    .toLowerCase(); // Convert to lowercase.
}

// این تابع نشست کاربر را ایجاد می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Starts a logged-in session for the user and sends the JSON response.
function createSession(req, res, user, statusCode, message) {
  // regenerate() gives a brand-new session id. This blocks session fixation attacks.
  req.session.regenerate((error) => {
    // If the session could not be renewed, answer HTTP 500 (server error).
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Could not create your session.",
      });
    }

    // Save only the safe user fields in the session. Never save the password hash.
    req.session.user = {
      id: user.id, // Database id of the user.
      fullName: user.fullName, // Display name.
      role: user.role, // owner, beneficiary, lawyer or admin. It decides what the user can open.
      sessionVersion: Number(user.session_version || 0), // Version number used to cancel old sessions.
    };

    // Save the session before answering, so it is not lost if the server stops.
    req.session.save((saveError) => {
      // If saving failed, answer HTTP 500.
      if (saveError) {
        return res.status(500).json({
          success: false,
          message: "Could not save your session.",
        });
      }

      // Success: send the chosen status code (200 or 201), the message and the safe user data.
      res.status(statusCode).json({
        success: true,
        message, // Shorthand for message: message.
        user: req.session.user,
      });
    });
  });
}

// Register
// POST /api/auth/register — create a new account and log it in. New accounts always get the "owner" role.
router.post("/register", async (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim(); // Read and clean the name.
    const email = normalizeEmail(req.body.email); // Read and normalize the email.
    const password = String(req.body.password || ""); // Read the password as a string.

    // All fields are required.
    if (!fullName || !email || !password) {
      return res.status(400).json({ // HTTP 400 = bad input.
        success: false,
        message: "Please complete all fields.",
      });
    }

    // Simple email format check: something@something.something, with no spaces.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // The password must have at least 10 characters.
    if (password.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Your password must contain at least 10 characters.",
      });
    }

    // Look for an account that already uses this email.
    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ?") // "?" is replaced safely by email.
      .get(email);

    // Email already in use: HTTP 409 (conflict).
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    // Hash the password with bcrypt, cost 12. Hashing is one-way, so the real password cannot be read back.
    const passwordHash = await bcrypt.hash(password, 12);

    // Insert the new user row. The role is fixed to 'owner' for public sign-ups.
    const result = db
      .prepare(
        `
      INSERT INTO users (full_name, email, password_hash, role)
      VALUES (?, ?, ?, 'owner')
    `,
      )
      .run(fullName, email, passwordHash); // Fill the three "?" placeholders.

    // Log the new user in. lastInsertRowid is the id that SQLite gave to the new row.
    createSession(
      req,
      res,
      {
        id: Number(result.lastInsertRowid),
        fullName,
        role: "owner",
      },
      201, // HTTP 201 = created.
      "Your account has been created successfully.",
    );
  } catch (error) {
    // Any unexpected error: log it on the server and tell the user only a general message.
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during registration.",
    });
  }
});

// Login
// POST /api/auth/login — check email and password, then start a session. loginThrottle runs first.
router.post("/login", loginThrottle, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email); // Normalize the typed email.
    const password = String(req.body.password || ""); // Read the typed password.

    // Both fields are required.
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    // Find the user row by email.
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    // No such email: answer HTTP 401. The message is the same as for a wrong password,
    // so strangers cannot learn which emails have accounts.
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    // Compare the typed password with the stored hash. bcrypt does this safely.
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    // Wrong password: same HTTP 401 message.
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    // Login worked, so clear the failed-attempt counter for this IP.
    loginAttempts.delete(req.ip || req.socket.remoteAddress || "unknown");

    // Start the session with the fields from the database row (note: full_name -> fullName).
    createSession(
      req,
      res,
      {
        id: user.id,
        fullName: user.full_name,
        role: user.role,
        session_version: user.session_version,
      },
      200, // HTTP 200 = OK.
      "Login successful.",
    );
  } catch (error) {
    // Unexpected error: log it and return a general HTTP 500 message.
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
});

// Get profile
// GET /api/auth/profile — return the logged-in user's own profile. requireAuth blocks guests.
router.get("/profile", requireAuth, (req, res) => {
  try {
    // Read the user row for the session's user id. Do not select password_hash.
    const user = db
      .prepare(
        `
      SELECT id, full_name, email, role, created_at
      FROM users
      WHERE id = ?
    `,
      )
      .get(req.session.user.id);

    // The session points to a user that no longer exists.
    if (!user) {
      return res.status(404).json({ // HTTP 404 = not found.
        success: false,
        message: "Account not found.",
      });
    }

    // Send the profile with camelCase keys that the frontend expects.
    res.json({
      success: true,
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at,
      },
    });
  } catch (error) {
    console.error("Profile error:", error);

    res.status(500).json({
      success: false,
      message: "Could not load your profile.",
    });
  }
});

// Update profile name
// PATCH /api/auth/profile — change only the display name of the logged-in user.
router.patch("/profile", requireAuth, (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim(); // Read and trim the new name.

    // The name must not be empty and must be 100 characters or fewer.
    if (!fullName || fullName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Enter a name between 1 and 100 characters.",
      });
    }

    // Update the name in the database for the logged-in user only.
    db.prepare(
      `
      UPDATE users
      SET full_name = ?
      WHERE id = ?
    `,
    ).run(fullName, req.session.user.id);

    // Keep the session copy in sync so the page shows the new name at once.
    req.session.user.fullName = fullName;

    res.json({
      success: true,
      message: "Your profile has been updated.",
      user: req.session.user,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    res.status(500).json({
      success: false,
      message: "Could not update your profile.",
    });
  }
});

// Change password
// POST /api/auth/change-password — check the current password, save a new hash, and renew the session.
router.post("/change-password", requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || ""); // The password the user has now.
    const newPassword = String(req.body.newPassword || ""); // The wanted new password.
    const confirmPassword = String(req.body.confirmPassword || ""); // The new password typed again.

    // All three fields are required.
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Complete all password fields.",
      });
    }

    // The two new passwords must be identical.
    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "The new passwords do not match.",
      });
    }

    // The new password must have at least 10 characters.
    if (newPassword.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Your new password must contain at least 10 characters.",
      });
    }

    // The new password must not be the same as the current one.
    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Your new password must be different.",
      });
    }

    // Read the stored hash for the logged-in user.
    const user = db
      .prepare(
        `
      SELECT password_hash
      FROM users
      WHERE id = ?
    `,
      )
      .get(req.session.user.id);

    // User row is missing.
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    // Check that the current password is correct before allowing the change.
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password_hash,
    );

    // Wrong current password: HTTP 401.
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    // Hash the new password with bcrypt, cost 12.
    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    // Save the new hash AND increase session_version by 1.
    // The higher version makes every other session of this user invalid on its next request.
    db.prepare(
      `
      UPDATE users
      SET password_hash = ?, session_version = session_version + 1
      WHERE id = ?
    `,
    ).run(newPasswordHash, req.session.user.id);

    // Read the new session_version so this browser's session can stay logged in.
    const updated = db
      .prepare("SELECT session_version FROM users WHERE id=?")
      .get(req.session.user.id);
    // Build the user data for the renewed session (keep the old fields, update the version).
    const currentUser = {
      ...req.session.user, // Copy all existing session user fields.
      sessionVersion: Number(updated.session_version || 0), // Use the new version.
    };
    // Give this browser a new session id too, because the password changed.
    req.session.regenerate((regenerateError) => {
      // New session could not be created: the password is already changed, ask the user to log in again.
      if (regenerateError)
        return res
          .status(500)
          .json({
            success: false,
            message:
              "Password changed, but the current session could not be renewed. Please log in again.",
          });
      req.session.user = currentUser; // Put the user back into the new session.
      // Save the new session before answering.
      req.session.save((saveError) => {
        // Save failed: same advice, log in again.
        if (saveError)
          return res
            .status(500)
            .json({
              success: false,
              message:
                "Password changed, but the current session could not be saved. Please log in again.",
            });
        // Everything worked.
        res.json({
          success: true,
          message: "Your password has been changed successfully.",
        });
      });
    });
  } catch (error) {
    console.error("Password change error:", error);

    res.status(500).json({
      success: false,
      message: "Could not change your password.",
    });
  }
});

// Check current session
// GET /api/auth/me — tell the frontend who is logged in. requireAuth rejects guests with 401.
router.get("/me", requireAuth, (req, res) => {
  // Extra safety check: if the session user is missing, answer 401.
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: "You are not logged in.",
    });
  }

  // Send the safe user data that is stored in the session.
  res.json({
    success: true,
    user: req.session.user,
  });
});

// Logout
// POST /api/auth/logout — delete the session on the server and remove the cookie.
router.post("/logout", (req, res) => {
  // destroy() removes the session data from the session store.
  req.session.destroy((error) => {
    // If the session could not be destroyed, answer HTTP 500.
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Could not log out.",
      });
    }

    res.clearCookie("connect.sid"); // Tell the browser to delete the session cookie.

    res.json({
      success: true,
      message: "You have logged out successfully.",
    });
  });
});

// Export the router so server.js can mount it at /api/auth.
module.exports = router;
