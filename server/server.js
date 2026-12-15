// Load the variables from the .env file into process.env (for example PORT and SESSION_SECRET).
require("dotenv").config();

const express = require("express"); // Web server framework. It receives HTTP requests and sends responses.
const path = require("path"); // Builds file paths that work on Windows, Linux and macOS.
const fs = require("fs"); // Reads and writes files on the computer.
const crypto = require("crypto"); // Makes random values (used here to make a session secret).
const session = require("express-session"); // Keeps the user logged in by storing a session and a cookie.

// Open the SQLite database file. This line also creates the tables on first run.
require("./database/database");

// Import one route file for each feature. Each file exports an Express router with its own URLs.
const authRoutes = require("./routes/auth"); // /api/auth/... (register, login, profile, logout)
const dashboardRoutes = require("./routes/dashboard"); // /api/dashboard/... (summary numbers for the dashboard)
const assetsRoutes = require("./routes/assets"); // /api/assets/... (assets owned by the user)
const { requirePageAuth, requirePageRole } = require("./middleware/auth"); // Helpers that protect pages by login and role.
const beneficiariesRoutes = require("./routes/beneficiaries"); // /api/beneficiaries/... (beneficiary shares)
const requestsRoutes = require("./routes/requests"); // /api/requests/... (transfer requests and their workflow)
const transferRulesRoutes = require("./routes/transferRules"); // /api/transfer-rules/... (conditions for a transfer)
const lawyersRoutes = require("./routes/lawyers"); // /api/lawyers/... (lawyer invitations and review)
const documentsRoutes = require("./routes/documents"); // /api/documents/... (private document uploads)
const auditRoutes = require("./routes/audit"); // /api/audit/... (activity history)
const adminRoutes = require("./routes/admin"); // /api/admin/... (administrator tools)

const app = express(); // Create the Express application object.
const PORT = process.env.PORT || 3000; // Use the PORT from .env, or 3000 if it is not set.

// Every session cookie must be signed with a secret. If the secret is missing:
if (!process.env.SESSION_SECRET) {
  // In production the server must stop, because a random secret would log everyone out on restart.
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET must be configured in the production environment.",
    );
  }

  // For local development: make a random 48-byte secret and store it in the ignored .env file.
  // First-run convenience for local development. The generated secret is saved
  // in the ignored .env file so sessions remain valid after a server restart.
  const generatedSecret = crypto.randomBytes(48).toString("hex"); // Random secret as a hex string.
  const envPath = path.join(__dirname, "../.env"); // Path to the .env file in the project root.
  try {
    // Append the new secret to the .env file so it is reused after a restart.
    fs.appendFileSync(envPath, `\nSESSION_SECRET=${generatedSecret}\n`, "utf8");
  } catch (error) {
    // If the file cannot be written, still continue. The secret only lasts until this server stops.
    console.warn(
      "Could not save a local .env file; this session secret will only last until restart.",
    );
  }
  process.env.SESSION_SECRET = generatedSecret; // Use the new secret for this running process.
  console.warn(
    "No SESSION_SECRET was found. A local development secret has been generated.",
  );
}

// Hide the header that tells strangers the server uses Express.
app.disable("x-powered-by");
// Add security headers to every response before the request goes on.
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff"); // Stop the browser from guessing file types.
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin"); // Do not leak full page addresses to other sites.
  res.setHeader("X-Frame-Options", "DENY"); // Block other sites from showing this site inside a frame.
  next(); // Continue to the next middleware or route.
});
// Trust the proxy headers only in production (behind a reverse proxy); false means do not trust them.
app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : false);
// Read JSON request bodies, up to 8 MB (documents can be sent as base64 inside JSON).
app.use(express.json({ limit: "8mb" }));

// Configure the session: this is what remembers that a user is signed in.
app.use(
  session({
    secret: process.env.SESSION_SECRET, // Sign the session cookie with this secret.
    resave: false, // Do not save the session again when nothing changed.
    saveUninitialized: false, // Do not create a session for visitors who are not logged in.
    cookie: {
      httpOnly: true, // JavaScript in the browser cannot read the cookie (protects against XSS theft).
      secure: process.env.NODE_ENV === "production", // In production, send the cookie only over HTTPS.
      sameSite: "lax", // Do not send the cookie with cross-site POST requests (helps against CSRF).
      maxAge: 1000 * 60 * 60 * 24, // Cookie lifetime: 24 hours, in milliseconds.
    },
  }),
);

// Protect every private workspace page
// List of workspace pages that only logged-in owner, beneficiary or lawyer accounts may open.
const privatePages = [
  "dashboard.html",
  "guide.html",
  "assets.html",
  "beneficiaries.html",
  "transfers.html",
  "requests.html",
  "documents.html",
];

// For each private page, add a route that checks login and role first, then sends the HTML file.
privatePages.forEach((page) => {
  app.get(
    `/${page}`,
    requirePageRole(...["owner", "beneficiary", "lawyer"]), // Allowed roles for these pages.
    (req, res) => {
      res.sendFile(path.join(__dirname, "../public", page)); // Send the matching file from public/.
    },
  );
});
// Administrator pages have their own navigation and are restricted by role
// List of administrator pages. Only a user with the "admin" role may open them.
[
  "admin.html",
  "admin-audit.html",
  "admin-profile.html",
  "admin-guide.html",
  "admin-health.html",
].forEach((page) => {
  // Check that the user is an admin, then send the page file.
  app.get(`/${page}`, requirePageRole("admin"), (req, res) => {
    res.sendFile(path.join(__dirname, "../public", page));
  });
});

// Admins use their dedicated audit and profile pages, not the Owner workspace
// Admins are also built different
// Only owners may create transfer rules, so protect this page with the "owner" role.
app.get("/create-transfer-rule.html", requirePageRole("owner"), (req, res) => {
  res.sendFile(path.join(__dirname, "../public", "create-transfer-rule.html"));
});

// The audit page is shared by owner, beneficiary and lawyer accounts.
app.get(
  "/audit.html",
  requirePageRole("owner", "beneficiary", "lawyer"),
  (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "audit.html"));
  },
);
// The profile page is shared by owner, beneficiary and lawyer accounts.
app.get(
  "/profile.html",
  requirePageRole("owner", "beneficiary", "lawyer"),
  (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "profile.html"));
  },
);

// Serve frontend files
// Any other file in public/ (CSS, images, fonts, JS, public HTML) is sent as-is.
app.use(express.static(path.join(__dirname, "../public")));

// API routes
// Connect each URL prefix to its router. The router files decide the exact paths.
app.use("/api/auth", authRoutes); // Sign-up, login, profile, password, logout.
app.use("/api/dashboard", dashboardRoutes); // Dashboard summary data.
app.use("/api/assets", assetsRoutes); // Asset records.
app.use("/api/beneficiaries", beneficiariesRoutes); // Beneficiary records and shares.
app.use("/api/requests", requestsRoutes); // Transfer request workflow.
app.use("/api/transfer-rules", transferRulesRoutes); // Transfer rules.
app.use("/api/lawyers", lawyersRoutes); // Lawyer invitations and verification.
app.use("/api/documents", documentsRoutes); // Document upload and review.
app.use("/api/audit", auditRoutes); // Audit log.
app.use("/api/admin", adminRoutes); // Admin actions.

// Simple health check URL. It tells you the server is alive.
app.get("/api/status", (req, res) => {
  res.json({
    message: "LEGACY server is running successfully!",
  });
});

// Start listening for requests on the chosen port.
app.listen(PORT, () => {
  console.log(`LEGACY is running at http://localhost:${PORT}`);
});
