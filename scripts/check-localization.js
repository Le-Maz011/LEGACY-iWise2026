/* این اسکریپت متن‌های ثابت HTML و ویژگی‌هایی را که کاربر می‌بیند بررسی می‌کند.
   Agar matne jadid ezafe shod, bayad dar dictionary baraye hame zabanha tarjome beshe. */
// npm test step 5: localization check.
// It loads the translation dictionaries from public/js/ui-enhancements.js in a safe sandbox (node:vm) and checks that
// all visible HTML text, dynamic UI messages, server API messages and example audit details have a translation
// for all 8 non-English languages (fa, ar, es, de, nl, fr, pl, it).
// fs reads files, path joins paths, vm runs a small piece of the browser script in an isolated sandbox.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Locate the public folder and the shared UI script that holds all translation dictionaries.
const publicDir = path.join(__dirname, "..", "public");
const enhancementPath = path.join(publicDir, "js", "ui-enhancements.js");
const source = fs.readFileSync(enhancementPath, "utf8");
// Cut only the dictionary part of ui-enhancements.js: from "const languageNames" to the line before "function translateTextNode".
const start = source.indexOf("  const languageNames =");
const end = source.indexOf("  function translateTextNode", start);
if (start < 0 || end < 0)
  throw new Error("Localization dictionary could not be located.");

// Fake browser objects so the cut code can run in Node: document and localStorage.
const context = {
  document: {
    title: "",
    documentElement: { lang: "en", dir: "ltr" },
    body: { classList: { toggle() {} } },
  },
  localStorage: {
    getItem() {
      return null;
    },
  },
};
// Run the cut code in the sandbox and keep translate() as __translateForCheck. The 5 second timeout stops endless loops.
vm.runInNewContext(
  source.slice(start, end) + "\nglobalThis.__translateForCheck = translate;",
  context,
  { timeout: 5000 },
);

// The eight translated languages, in the order the dictionaries use.
const languages = ["fa", "ar", "es", "de", "nl", "fr", "pl", "it"];
// Some technical terms and international abbreviations are correctly identical in these locales.
// Some words are correct as written in a language (for example "ID" everywhere, or "Home" in Dutch and Italian).
// These few identical results are accepted on purpose.
const validIdentical = {
  fa: new Set(["ID", "L", "example@email.com"]),
  ar: new Set(["ID", "L", "example@email.com"]),
  es: new Set(["ID", "L", "Legal"]),
  de: new Set([
    "ID",
    "L",
    "Filter",
    "Details",
    "Status",
    "Type",
    "Name",
    "Administrator | LEGACY",
  ]),
  nl: new Set([
    "ID",
    "L",
    "Dashboard",
    "Dashboard | LEGACY",
    "Details",
    "Status",
    "Type",
    "Accounts",
    "Home",
    "ACCOUNT",
    "Filter",
  ]),
  fr: new Set([
    "ID",
    "L",
    "Documents",
    "Documents | LEGACY",
    "Conditions",
    "Action",
    "Date",
    "Type",
    "Description",
    "Actions",
    "SESSION ACTIVE",
  ]),
  pl: new Set(["ID", "L", "Status", "Administrator | LEGACY"]),
  it: new Set([
    "ID",
    "L",
    "Dashboard",
    "Dashboard | LEGACY",
    "Home",
    "ACCOUNT",
    "Password",
    "Email",
  ]),
};

// decodeEntities: turn HTML entities such as &amp; back into normal characters before checking.
function decodeEntities(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

// missing collects every text that has no translation.
const missing = [];
for (const filename of fs
  .readdirSync(publicDir)
  .filter((name) => name.endsWith(".html"))) {
  // Check every HTML page in public.
  let html = fs.readFileSync(path.join(publicDir, filename), "utf8");
  // Remove HTML comments, script blocks and style blocks, so only visible page text is checked.
  html = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[\s\S]*?<\/style>/gi, "");

  // Collect visible text between > and <. Skip empty text, the brand name LEGACY, and text that is only punctuation, symbols or numbers.
  const strings = [];
  for (const match of html.matchAll(/>([^<>]+)</g)) {
    const value = decodeEntities(match[1]).replace(/\s+/g, " ").trim();
    if (!value || value === "LEGACY" || /^[\p{P}\p{S}\d\s]+$/u.test(value))
      continue;
    strings.push(value);
  }
  for (const match of html.matchAll(
    // Also collect visible attributes: placeholder, title, aria-label and alt. Links starting with http are skipped.
    /\b(?:placeholder|title|aria-label|alt)\s*=\s*(["'])(.*?)\1/gi,
  )) {
    const value = decodeEntities(match[2]).trim();
    if (value && !/^https?:\/\//i.test(value)) strings.push(value);
  }

  // For each text and each language, call translate(). If the answer is still English and not in validIdentical, the translation is missing.
  for (const value of new Set(strings)) {
    for (const language of languages) {
      if (validIdentical[language].has(value)) continue;
      if (context.__translateForCheck(value, language) === value) {
        missing.push(`${filename} [${language}]: ${value}`);
      }
    }
  }
}

// Client-side messages created after page load must also be present in the dictionaries.
// Messages that browser scripts show later (status lines, prompts, audit labels). Each one must exist in the dictionaries.
const dynamicUiMessages = [
  "The passwords do not match.",
  "Use at least 12 characters.",
  "Activating account...",
  "Redirecting to login...",
  "Assigned Assets",
  "Your Assigned Assets",
  "Assets Under Your Legal Review",
  "Loading your assets...",
  "Unnamed asset",
  "Registering asset...",
  "Select an asset",
  "Select a beneficiary",
  "Please select an asset.",
  "Saving assignment...",
  "Beneficiaries on Assigned Assets",
  "Other Beneficiaries",
  "People assigned to assets for which you provide legal verification.",
  "Other beneficiaries who share at least one asset with you.",
  "CONNECTED BENEFICIARIES",
  "Connected Beneficiaries",
  "No activated beneficiaries yet. Pending invitations will appear here after the beneficiary activates their account.",
  "No other beneficiaries are currently connected to assets assigned to your account.",
  "Creating beneficiary account...",
  "Copy Token",
  "Copied",
  "Select and copy the token",
  "No recent activities.",
  "Activities are currently unavailable.",
  "No requests found.",
  "Awaiting administrator approval",
  "View certificate",
  "Awaiting review",
  "Verified",
  "No actions available",
  "A rejection reason of at least five characters is required.",
  "Start reviewing this request?",
  "Verify this request?",
  "Are you sure you want to execute this request?",
  "Enter a valid asset ID.",
  "Submitting...",
  "Submit Request",
  "Download private file",
  "Open external reference",
  "Mark reviewed",
  "Review note (optional):",
  "Delete",
  "Saving document...",
  "A request ID is required.",
  "Your account information was loaded successfully.",
  "Could not load your account information.",
  "Dashboard loading failed",
  "Owner can edit",
  "Read-only for your role",
  "YOUR ASSIGNED ASSETS",
  "Choose an assigned asset",
  "Select an asset to inspect its conditions.",
  "No assets are currently assigned to your account.",
  "Could not load assets assigned to your account.",
  "Could not load transfer conditions.",
  "You are viewing the owner-defined conditions for {{asset}}. These settings cannot be changed from your account.",
  "No lawyer has been assigned to this asset yet.",
  "Remove",
  "Transfer conditions saved.",
  "Select a lawyer first.",
  "Could not load lawyers.",
  "Could not load assigned lawyers.",
  "Could not assign lawyer.",
  "Could not remove lawyer.",
  "No beneficiary or lawyer approval is required by the current switches. The owner must still review the request and the workflow must be followed.",
  "Before execution, the system must record {{checks}}.",
  "approval from every other assigned beneficiary",
  "the required beneficiary approval",
  "independent verification by the assigned lawyer",
  "a verified death certificate",
  "a verified identity document",
  "administrator authorization for execution",
  "A cooling-off period of {{days}} days must also pass.",
  "This guide is showing the instructions for your owner account.",
  "This guide is showing the instructions for your beneficiary account.",
  "This guide is showing the instructions for your lawyer account.",
  "Your role could not be verified. Please sign in again to view the correct guide.",
  "Approve",
  "Approve consent",
  "Approve execution",
  "Execute",
  "Reject",
  "Reject consent",
  "Start Review",
  "Verify",
  "Enter an optional review note:",
  "Enter an optional verification note:",
  "Optional administrator execution note:",
  "Optional consent note:",
  "Please explain why you reject this request:",
  "System",
  "N/A",
  "ACTIVITY",
  "DELETE",
  "Your consent: {{decision}}",
  "Owner note: {{note}}",
  'Delete "{{title}}"?',
  "Certificate {{number}} · Issued {{date}}",
  "{{count}} recorded event",
  "{{count}} recorded events",
  "{{count}} document record",
  "{{count}} document records",
  "Certificate unavailable.",
  "Awaiting activation",
  "Invitation expired",
  "Reissue token",
  "Activated",
  "Request failed.",
  "Your session has expired.",
  "Date unavailable",
  "No description provided.",
  "No file attached",
  "Added {{date}} · {{file}}",
  "Reviewed by {{reviewer}} on {{date}}",
  "approved",
  "rejected",
  "Cooling-off period ends {{date}}.",
  "The {{setting}} setting must be true or false.",
  "beneficiary approval",
  "all beneficiaries must approve",
  "lawyer verification",
  "death certificate requirement",
  "identity document requirement",
  "administrator execution approval",
  "ASSET CREATED",
  "BENEFICIARY ASSIGNED",
  "LAWYER INVITED",
  "LAWYER ACCOUNT ACTIVATED",
  "LAWYER ASSIGNED",
  "LAWYER REMOVED",
  "BENEFICIARY CREATED",
  "TRANSFER RULES UPDATED",
  "DOCUMENT UPLOADED",
  "DOCUMENT ADDED",
  "DOCUMENT REVIEWED",
  "DOCUMENT DELETED",
  "REQUEST CREATED",
  "BENEFICIARY APPROVED",
  "BENEFICIARY REJECTED",
  "REQUEST REVIEWED",
  "REQUEST LAWYER VERIFIED",
  "REQUEST ADMIN APPROVED",
  "OWNERSHIP TRANSFER EXECUTED",
  "ADMIN ROLE GRANTED",
  "ADMIN ROLE RESTORED",
  "BENEFICIARY SHARE UPDATED",
  "Created asset: {{name}} (ID: {{id}})",
  "Assigned beneficiary {{beneficiary}} to asset {{asset}} with {{share}}% share.",
  "Created lawyer invitation for {{email}}",
  "Lawyer activated their account.",
  "Assigned lawyer {{lawyer}} to asset {{asset}}",
  "Removed lawyer {{lawyer}} from asset {{asset}}",
  "Created beneficiary account: {{email}}",
  "Updated transfer rules for asset {{asset}}",
  "Uploaded {{title}} ({{filename}})",
  "Added document record: {{title}}",
  "Reviewed document {{id}}: {{title}}",
  "Deleted document record: {{title}}",
  "Created request {{id}} for asset {{asset}}",
  "Beneficiary {{id}} {{decision}} request {{request}}",
  "Request {{id}} moved to {{status}}",
  "Lawyer verified request {{id}}",
  "Administrator approved execution of request {{id}}",
  "Administrator approved execution of request {{id}} with note: {{note}}",
  "Transferred {{share}}% of asset {{asset}} to beneficiary {{beneficiary}}; certificate {{certificate}}; SHA-256 {{hash}}",
  "Transferred from",
  "Transferred to",
  "Ownership transferred",
  "Request reference",
  "Request date",
  "Print certificate",
  "Back to requests",
  "owner",
  "beneficiary",
  "lawyer",
  "admin",
  "Admin",
  "User",
  "authorized reviewer",
  "LEGACY home",
  "Open navigation",
  "Primary navigation",
  "Switch theme",
  "How to use LEGACY",
  "Language",
  "Light",
  "Dark",
  "Switch to light theme",
  "Switch to dark theme",
  "About Us",
  "Features",
  "Login",
  "Activate Invitation",
  "Home",
  "Pending",
  "Under Review",
  "Approved",
  "Rejected",
  "Executed",
  "Active",
  "Inactive",
  "Real Estate",
  "Vehicle",
  "Investment",
  "Business",
  "Personal Property",
  "Other",
  "Supporting",
  "Death Certificate",
  "Identity",
  "Property",
  "Financial",
  "Legal",
  "Insurance",
  "Bank Account",
  "Cryptocurrency",
  "General record",
  "Save",
  "Unavailable",
  "No details",
  "Not verified",
  "Something went wrong.",
  "Could not connect to the server.",
  "Could not load your dashboard.",
  "Assets owned by you",
  "Requests concerning your assets",
  "Estimated asset value",
  "Estimated value of your assigned shares",
  "Your Share Value",
  "Assigned assets",
  "Assigned share value",
  "Your beneficiary workspace",
  "Your legal review workspace",
  "Review the assets assigned to you and follow your inheritance requests.",
  "These are the assets whose owners have assigned you as their lawyer. You can review related beneficiaries, transfer conditions, requests and authorized documents.",
  "Beneficiaries must attach an actual file to a request.",
  "The file exceeds the 5 MB limit.",
  "Your message must be between 10 and 1000 characters.",
  "Creating lawyer invitation...",
  "No assets registered.",
  "No activity recorded.",
  "Could not load overview.",
  "Share percentage for {{name}}",
  "Certificate: {{number}}",
  "Asset #{{id}}",
  "{{count}}/2 available",
  "Checked {{date}}",
];
// Check every dynamic message in every language. A few words are the same in some languages and are skipped on purpose.
for (const message of dynamicUiMessages) {
  for (const language of languages) {
    if (message === "System" && ["de", "pl"].includes(language)) continue;
    if (message === "Home" && ["nl", "it"].includes(language)) continue;
    if (message === "Legal" && language === "es") continue;
    if (context.__translateForCheck(message, language) === message) {
      missing.push(`client UI [${language}]: ${message}`);
    }
  }
}

// Exercise the interpolation paths used by dynamic API messages, not just their dictionary templates.
// extractFunction: cut one complete function out of the source text by counting { and }.
function extractFunction(source, functionStart) {
  const open = source.indexOf("{", functionStart);
  let depth = 0;
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === "{") depth += 1;
    else if (source[index] === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(functionStart, index + 1);
    }
  }
  throw new Error("Could not extract dynamic API translation function.");
}
// Find translateApiMessage(), the function that translates messages coming from the server API.
const apiFunctionStart = source.indexOf(
  "  function translateApiMessage(message)",
);
if (apiFunctionStart < 0)
  throw new Error("Dynamic API message translator is missing.");
const apiFunctionSource = extractFunction(source, apiFunctionStart);
// Test four example API messages in different languages. Each translated result must differ from the English input.
for (const [language, message] of [
  ["es", "Your independent consent was approved."],
  ["fr", "Request moved to Under Review."],
  ["de", "Cooling-off period ends 2026-12-08T12:00:00.000Z."],
  ["it", "beneficiary_approval_required must be true or false."],
]) {
  // Small fake context for translateApiMessage: current language, translate() and a simple {{value}} filler.
  const apiContext = {
    currentLanguage: language,
    translate: context.__translateForCheck,
    document: { documentElement: { lang: language } },
    window: {},
  };
  apiContext.window.LEGACY_TRANSLATE_TEMPLATE = (template, values = {}) =>
    Object.entries(values).reduce(
      (result, [key, value]) => result.replaceAll(`{{${key}}}`, String(value)),
      apiContext.translate(template, language),
    );
  vm.runInNewContext(
    `${apiFunctionSource}; globalThis.__apiTranslate = translateApiMessage;`,
    apiContext,
    { timeout: 5000 },
  );
  const translated = apiContext.__apiTranslate(message);
  if (translated === message)
    missing.push(`dynamic API interpolation [${language}]: ${message}`);
}

// Test audit-detail interpolation while preserving dynamic IDs, names, and hashes.
// Find window.LEGACY_TRANSLATE_AUDIT_DETAILS, the helper that translates audit log detail lines.
const auditHelperStart = source.indexOf(
  "  window.LEGACY_TRANSLATE_AUDIT_DETAILS = (detail) => {",
);
if (auditHelperStart < 0)
  throw new Error("Audit detail localization helper is missing.");
// Cut the arrow-function body by counting braces, the same way as extractFunction.
const auditBodyStart = source.indexOf("{", auditHelperStart);
let auditDepth = 0;
let auditBodyEnd = -1;
for (let index = auditBodyStart; index < source.length; index += 1) {
  if (source[index] === "{") auditDepth += 1;
  else if (source[index] === "}") {
    auditDepth -= 1;
    if (auditDepth === 0) {
      auditBodyEnd = index + 1;
      break;
    }
  }
}
if (auditBodyEnd < 0)
  throw new Error("Could not extract audit detail localization helper.");
const auditHelperSource = source.slice(auditHelperStart, auditBodyEnd);
// Test example audit detail lines (with names, ids and percentages) in six languages.
for (const [language, detail] of [
  ["es", "Created asset: Family house (ID: 27)"],
  ["fr", "Request 15 moved to Approved"],
  ["de", "Assigned lawyer 8 to asset 4"],
  [
    "fa",
    "Administrator role granted to admin@example.test using the local promotion script.",
  ],
  ["it", "Updated beneficiary 4 allocation on asset 8 to 25%."],
  ["nl", "Original administrator role restored after schema migration."],
]) {
  // Small fake context for the audit helper.
  const auditContext = {
    currentLanguage: language,
    translate: context.__translateForCheck,
    window: {},
  };
  auditContext.window.LEGACY_TRANSLATE_TEMPLATE = (template, values = {}) =>
    Object.entries(values).reduce(
      (result, [key, value]) => result.replaceAll(`{{${key}}}`, String(value)),
      auditContext.translate(template, language),
    );
  vm.runInNewContext(
    `${auditHelperSource}; globalThis.__auditTranslate = window.LEGACY_TRANSLATE_AUDIT_DETAILS;`,
    auditContext,
    { timeout: 5000 },
  );
  const translated = auditContext.__auditTranslate(detail);
  if (translated === detail)
    missing.push(`audit detail interpolation [${language}]: ${detail}`);
}

// API error/success messages are also visible in the interface after fetch().json(); verify their translations.
// Collect all user-facing messages from the server code: message: "...", message: '...' and new Error("...").
const serverDir = path.join(__dirname, "..", "server");
// apiMessages holds every message text found in the server files.
const apiMessages = new Set();
// collectApiMessages: walk the server folder and search each .js file for message strings.
function collectApiMessages(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collectApiMessages(fullPath);
    else if (entry.isFile() && entry.name.endsWith(".js")) {
      const code = fs.readFileSync(fullPath, "utf8");
      const patterns = [
        /message\s*:\s*"([^"]+)"/g,
        /message\s*:\s*'([^']+)'/g,
        /new Error\("([^"]+)"\)/g,
        /new Error\('([^']+)'\)/g,
      ];
      for (const pattern of patterns) {
        for (const match of code.matchAll(pattern)) apiMessages.add(match[1]);
      }
    }
  }
}
collectApiMessages(serverDir);
// These messages are only for logs or the console. Users never see them, so they do not need translation.
const internalOnlyMessages = new Set([
  "Admin safety check failed. Nothing was deleted.",
  "LEGACY server is running successfully!",
  "SESSION_SECRET must be configured in the production environment.",
  "Safety check failed. No account was changed.",
  "Unexpected number of users deleted. Rolling back.",
]);
// Every other server message must have a translation in every language.
for (const message of apiMessages) {
  if (internalOnlyMessages.has(message)) continue;
  for (const language of languages) {
    if (context.__translateForCheck(message, language) === message) {
      missing.push(`server API [${language}]: ${message}`);
    }
  }
}

// Any missing text: print the list and exit with code 1 so npm test fails. Otherwise print the success line.
if (missing.length) {
  process.stderr.write(
    `Localization check failed: ${missing.length} untranslated static strings.\n`,
  );
  process.stderr.write([...new Set(missing)].join("\n") + "\n");
  process.exitCode = 1;
} else {
  console.log(
    "LEGACY localization check passed: all static HTML text, visible text attributes, and user-facing API messages have translations for all eight non-English languages.",
  );
}
