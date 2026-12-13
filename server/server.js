require("dotenv").config();

const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const session = require("express-session");

require("./database/database");

const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
const assetsRoutes = require("./routes/assets");
const { requirePageAuth, requirePageRole } = require("./middleware/auth");
const beneficiariesRoutes = require("./routes/beneficiaries");
const requestsRoutes = require("./routes/requests");
const transferRulesRoutes = require("./routes/transferRules");
const lawyersRoutes = require("./routes/lawyers");
const documentsRoutes = require("./routes/documents");
const auditRoutes = require("./routes/audit");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

if (!process.env.SESSION_SECRET) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET must be configured in the production environment.",
    );
  }

  // First-run convenience for local development. The generated secret is saved
  // in the ignored .env file so sessions remain valid after a server restart.
  const generatedSecret = crypto.randomBytes(48).toString("hex");
  const envPath = path.join(__dirname, "../.env");
  try {
    fs.appendFileSync(envPath, `\nSESSION_SECRET=${generatedSecret}\n`, "utf8");
  } catch (error) {
    console.warn(
      "Could not save a local .env file; this session secret will only last until restart.",
    );
  }
  process.env.SESSION_SECRET = generatedSecret;
  console.warn(
    "No SESSION_SECRET was found. A local development secret has been generated.",
  );
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-Frame-Options", "DENY");
  next();
});
app.set("trust proxy", process.env.NODE_ENV === "production" ? 1 : false);
app.use(express.json({ limit: "8mb" }));

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

// Protect every private workspace page
const privatePages = [
  "dashboard.html",
  "guide.html",
  "assets.html",
  "beneficiaries.html",
  "transfers.html",
  "requests.html",
  "documents.html",
];

privatePages.forEach((page) => {
  app.get(
    `/${page}`,
    requirePageRole(...["owner", "beneficiary", "lawyer"]),
    (req, res) => {
      res.sendFile(path.join(__dirname, "../public", page));
    },
  );
});
// Administrator pages have their own navigation and are restricted by role
[
  "admin.html",
  "admin-audit.html",
  "admin-profile.html",
  "admin-guide.html",
  "admin-health.html",
].forEach((page) => {
  app.get(`/${page}`, requirePageRole("admin"), (req, res) => {
    res.sendFile(path.join(__dirname, "../public", page));
  });
});

// Admins use their dedicated audit and profile pages, not the Owner workspace
// Admins are also built different
app.get("/create-transfer-rule.html", requirePageRole("owner"), (req, res) => {
  res.sendFile(path.join(__dirname, "../public", "create-transfer-rule.html"));
});

app.get(
  "/audit.html",
  requirePageRole("owner", "beneficiary", "lawyer"),
  (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "audit.html"));
  },
);
app.get(
  "/profile.html",
  requirePageRole("owner", "beneficiary", "lawyer"),
  (req, res) => {
    res.sendFile(path.join(__dirname, "../public", "profile.html"));
  },
);

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/assets", assetsRoutes);
app.use("/api/beneficiaries", beneficiariesRoutes);
app.use("/api/requests", requestsRoutes);
app.use("/api/transfer-rules", transferRulesRoutes);
app.use("/api/lawyers", lawyersRoutes);
app.use("/api/documents", documentsRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/admin", adminRoutes);

app.get("/api/status", (req, res) => {
  res.json({
    message: "LEGACY server is running successfully!",
  });
});

app.listen(PORT, () => {
  console.log(`LEGACY is running at http://localhost:${PORT}`);
});
