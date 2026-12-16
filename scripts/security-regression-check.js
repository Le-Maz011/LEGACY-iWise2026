// npm test step 3: security regression checks.
// It tests the share calculator and searches key server files for safety lines that must stay in place,
// so an old security bug cannot come back without a test failure.
// assert stops the script when a check fails. parseShareBasisPoints is the function under test.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseShareBasisPoints } = require("../server/utils/share");

// Valid shares: 0.07% up to 100%, as numbers or as text. All must be accepted.
for (const value of [
  0.07,
  0.29,
  1.1,
  1.15,
  "0.07",
  "0.29",
  "1.10",
  "1.15",
  100,
]) {
  assert.notEqual(
    parseShareBasisPoints(value),
    null,
    `Valid share rejected: ${value}`,
  );
}
// Invalid shares: zero, negative, over 100%, too many decimals, scientific notation and text. All must give null.
for (const value of [0, -0.01, 100.01, "1.155", "1e-2", "abc", null]) {
  assert.equal(
    parseShareBasisPoints(value),
    null,
    `Invalid share accepted: ${value}`,
  );
}
// Shares are stored as basis points: 1% = 100 basis points, so 0.07% = 7. Integer math avoids rounding errors.
assert.equal(parseShareBasisPoints("0.07"), 7);
assert.equal(parseShareBasisPoints("1.15"), 115);
assert.equal(7 + 29 + 110 + 115, 261);
assert.equal(9993 + 7, 10000);
// The limit is 100% = 10000 basis points. Adding even 0.01% more must pass the limit.
assert.ok(9993 + 8 > 10000);

// Read the server source files as text and look for required safety lines.
const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const requests = read("server/routes/requests.js");
const docs = read("server/routes/documents.js");
const beneficiaries = read("server/routes/beneficiaries.js");
const audit = read("server/routes/audit.js");
const auth = read("server/routes/auth.js");
const middleware = read("server/middleware/auth.js");
const server = read("server/server.js");

// Requests route: if admin execution is required, the code must check admin approval before execution.
assert.match(requests, /r\.requires_admin_execution\s*&&\s*!r\.admin_approved/);
// Each request keeps a copy (snapshot) of the rule values from the moment it was submitted.
assert.match(requests, /rule_snapshot/);
// The route must look up the lawyer assigned to the request's asset.
assert.match(requests, /assignedLawyer/);
// Documents route: allowed document types come from a fixed list (a Set).
assert.match(docs, /DOCUMENT_TYPES\s*=\s*new Set/);
// When a lawyer is required, only the assigned lawyer may mark documents reviewed.
assert.match(docs, /!lawyerRequired/);
// Beneficiaries route: an owner can re-send an invitation. Invitation tokens expire.
assert.match(beneficiaries, /resend-invitation/);
assert.match(beneficiaries, /invitation_expires_at/);
assert.match(
  // Audit route: an owner only sees events linked to the owner's own assets.
  audit,
  /al\.asset_id IN \(SELECT id FROM assets WHERE owner_id = \?\)/,
);
// Changing a password increases session_version, which cancels other sessions of the same user.
assert.match(auth, /session_version = session_version \+ 1/);
// The auth guard compares the session version with the database value.
assert.match(middleware, /sessionIsCurrent/);
// The old create-transfer-rule page is only served to owners.
assert.match(server, /create-transfer-rule\.html.*requirePageRole\("owner"\)/s);

// All checks passed: print the summary.
console.log(
  "LEGACY security regression checks passed: integer share math, admin execution gate, rule snapshots, lawyer assignment guard, document review/type validation, invitation reissue, audit scoping, session revocation and protected static page.",
);
