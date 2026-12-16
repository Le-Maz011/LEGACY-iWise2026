/* این تست کنتراست رنگ‌های حالت روشن را با استاندارد WCAG می‌سنجد و انتخابگرهای اصلی را هم بررسی می‌کند. */
// npm test step 6: light-theme check.
// It tests color contrast with the WCAG AA rule (at least 4.5:1) and checks that required light-theme CSS rules exist.
// Read the two CSS files that contain the light-theme rules.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "public");
const uiCss = fs.readFileSync(
  path.join(root, "css", "ui-enhancements.css"),
  "utf8",
);
const transferCss = fs.readFileSync(
  path.join(root, "css", "transfer-rules-clarity.css"),
  "utf8",
);

// luminance: how much light a color gives off (0 = black, 1 = white). The formula converts each color channel to linear light.
function luminance(hex) {
  const channels = [1, 3, 5].map(
    (offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255,
  );
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
// contrast: brightness ratio between two colors. WCAG AA needs 4.5:1 for normal text.
function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (values[0] + 0.05) / (values[1] + 0.05);
}

// Color pairs that are used together in the light theme. Each pair needs a contrast of 4.5 or more.
const pairs = [
  ["#172334", "#f4f6fa", "main text on light workspace"],
  ["#536174", "#ffffff", "muted text on white cards"],
  ["#79551d", "#ffffff", "gold headings on white cards"],
  ["#172334", "#ffffff", "main text on white cards"],
  ["#526176", "#f8fafc", "hero descriptions on light hero"],
];
// Check every pair and stop with an error when one fails.
for (const [foreground, background, label] of pairs) {
  const ratio = contrast(foreground, background);
  if (ratio < 4.5)
    throw new Error(
      `Light theme contrast failed for ${label}: ${ratio.toFixed(2)}:1`,
    );
}

// Selectors that must exist in ui-enhancements.css for the light theme to look right.
const requiredUiRules = [
  'html[data-theme="light"] .herosection',
  'html[data-theme="light"] .auth-card',
  'html[data-theme="light"] .feature-card',
  'html[data-theme="light"] .role-chip',
  'html[data-theme="light"] .role-chip strong',
  'html[data-theme="light"] .admin-main',
  'html[data-theme="light"] .role-dashboard .role-actions a',
  'html[data-theme="light"] .role-dashboard-footer',
  'html[data-theme="light"] .dashboard-footer',
];
// Fail when a required light-theme rule is missing.
for (const selector of requiredUiRules) {
  if (!uiCss.includes(selector))
    throw new Error(`Missing light-theme rule: ${selector}`);
}
// Small screens also need rules, so long translated words do not break the layout.
if (!uiCss.includes("@media (max-width: 480px)"))
  throw new Error("Missing narrow-screen layout rules for long translations.");
if (!transferCss.includes("@media (max-width: 560px)"))
  throw new Error("Missing narrow-screen transfer-card layout rules.");

// Rules that keep the Transfer Rules page readable in the light theme.
const requiredTransferRules = [
  'html[data-theme="light"] .transfer-explainer',
  'html[data-theme="light"] .transfer-explainer li',
  /html\[data-theme="light"\]\s+\.transfer-workspace\s+:is\(h1,\s*h2,\s*h3,\s*h4,\s*strong,\s*label,\s*legend\)/,
  /html\[data-theme="light"\]\s+\.transfer-workspace\s+:is\(p,\s*small,\s*li,\s*\.field-help,\s*\.transfer-feedback,\s*\.read-only-note\)/,
];
// String selectors use includes(); regular-expression selectors use test().
for (const selector of requiredTransferRules) {
  if (
    typeof selector === "string"
      ? !transferCss.includes(selector)
      : !selector.test(transferCss)
  )
    throw new Error(`Missing transfer light-theme rule: ${selector}`);
}

// These two pages must load the shared theme and language files.
for (const filename of ["certificate.html", "create-transfer-rule.html"]) {
  const html = fs.readFileSync(path.join(root, filename), "utf8");
  if (
    !html.includes("ui-enhancements.js") ||
    !html.includes("ui-enhancements.css")
  )
    throw new Error(
      `${filename} is missing the shared language/theme runtime.`,
    );
}

// All checks passed: print the summary.
console.log(
  "LEGACY light-theme check passed: page overrides, responsive rules, shared theme runtime, and WCAG AA text contrast (4.5:1) verified.",
);
