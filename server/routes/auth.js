const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../database/database");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// Lightweight per-process throttling for local deployments. Production deployments
// should additionally enforce rate limits at the reverse proxy/load balancer.
const loginAttempts = new Map();
// این تابع تعداد تلاش‌های ورود را محدود می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function loginThrottle(req, res, next) {
  const key = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = loginAttempts.get(key) || {
    count: 0,
    resetAt: now + 15 * 60 * 1000,
  };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 15 * 60 * 1000;
  }
  if (entry.count >= 10)
    return res.status(429).json({
      success: false,
      message: "Too many sign-in attempts. Try again in 15 minutes.",
    });
  entry.count += 1;
  loginAttempts.set(key, entry);
  next();
}

// این تابع آدرس ایمیل را به قالب یکسان تبدیل می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function normalizeEmail(email) {
  return String(email || "")
    .trim()
    .toLowerCase();
}

// این تابع نشست کاربر را ایجاد می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function createSession(req, res, user, statusCode, message) {
  req.session.regenerate((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Could not create your session.",
      });
    }

    req.session.user = {
      id: user.id,
      fullName: user.fullName,
      role: user.role,
      sessionVersion: Number(user.session_version || 0),
    };

    req.session.save((saveError) => {
      if (saveError) {
        return res.status(500).json({
          success: false,
          message: "Could not save your session.",
        });
      }

      res.status(statusCode).json({
        success: true,
        message,
        user: req.session.user,
      });
    });
  });
}

// Register
router.post("/register", async (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please complete all fields.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (password.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Your password must contain at least 10 characters.",
      });
    }

    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = db
      .prepare(
        `
      INSERT INTO users (full_name, email, password_hash, role)
      VALUES (?, ?, ?, 'owner')
    `,
      )
      .run(fullName, email, passwordHash);

    createSession(
      req,
      res,
      {
        id: Number(result.lastInsertRowid),
        fullName,
        role: "owner",
      },
      201,
      "Your account has been created successfully.",
    );
  } catch (error) {
    console.error("Registration error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during registration.",
    });
  }
});

// Login
router.post("/login", loginThrottle, async (req, res) => {
  try {
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please enter your email and password.",
      });
    }

    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Incorrect email or password.",
      });
    }

    loginAttempts.delete(req.ip || req.socket.remoteAddress || "unknown");

    createSession(
      req,
      res,
      {
        id: user.id,
        fullName: user.full_name,
        role: user.role,
        session_version: user.session_version,
      },
      200,
      "Login successful.",
    );
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
});

// Get profile
router.get("/profile", requireAuth, (req, res) => {
  try {
    const user = db
      .prepare(
        `
      SELECT id, full_name, email, role, created_at
      FROM users
      WHERE id = ?
    `,
      )
      .get(req.session.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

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
router.patch("/profile", requireAuth, (req, res) => {
  try {
    const fullName = String(req.body.fullName || "").trim();

    if (!fullName || fullName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Enter a name between 1 and 100 characters.",
      });
    }

    db.prepare(
      `
      UPDATE users
      SET full_name = ?
      WHERE id = ?
    `,
    ).run(fullName, req.session.user.id);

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
router.post("/change-password", requireAuth, async (req, res) => {
  try {
    const currentPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    const confirmPassword = String(req.body.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Complete all password fields.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "The new passwords do not match.",
      });
    }

    if (newPassword.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Your new password must contain at least 10 characters.",
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "Your new password must be different.",
      });
    }

    const user = db
      .prepare(
        `
      SELECT password_hash
      FROM users
      WHERE id = ?
    `,
      )
      .get(req.session.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Account not found.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password_hash,
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Your current password is incorrect.",
      });
    }

    const newPasswordHash = await bcrypt.hash(newPassword, 12);

    db.prepare(
      `
      UPDATE users
      SET password_hash = ?, session_version = session_version + 1
      WHERE id = ?
    `,
    ).run(newPasswordHash, req.session.user.id);

    const updated = db
      .prepare("SELECT session_version FROM users WHERE id=?")
      .get(req.session.user.id);
    const currentUser = {
      ...req.session.user,
      sessionVersion: Number(updated.session_version || 0),
    };
    req.session.regenerate((regenerateError) => {
      if (regenerateError)
        return res
          .status(500)
          .json({
            success: false,
            message:
              "Password changed, but the current session could not be renewed. Please log in again.",
          });
      req.session.user = currentUser;
      req.session.save((saveError) => {
        if (saveError)
          return res
            .status(500)
            .json({
              success: false,
              message:
                "Password changed, but the current session could not be saved. Please log in again.",
            });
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
router.get("/me", requireAuth, (req, res) => {
  if (!req.session.user) {
    return res.status(401).json({
      success: false,
      message: "You are not logged in.",
    });
  }

  res.json({
    success: true,
    user: req.session.user,
  });
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        success: false,
        message: "Could not log out.",
      });
    }

    res.clearCookie("connect.sid");

    res.json({
      success: true,
      message: "You have logged out successfully.",
    });
  });
});

module.exports = router;
