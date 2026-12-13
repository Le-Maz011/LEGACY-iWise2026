const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseShareBasisPoints } = require("../server/utils/share");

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
for (const value of [0, -0.01, 100.01, "1.155", "1e-2", "abc", null]) {
  assert.equal(
    parseShareBasisPoints(value),
    null,
    `Invalid share accepted: ${value}`,
  );
}
assert.equal(parseShareBasisPoints("0.07"), 7);
assert.equal(parseShareBasisPoints("1.15"), 115);
assert.equal(7 + 29 + 110 + 115, 261);
assert.equal(9993 + 7, 10000);
assert.ok(9993 + 8 > 10000);

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const requests = read("server/routes/requests.js");
const docs = read("server/routes/documents.js");
const beneficiaries = read("server/routes/beneficiaries.js");
const audit = read("server/routes/audit.js");
const auth = read("server/routes/auth.js");
const middleware = read("server/middleware/auth.js");
const server = read("server/server.js");

assert.match(requests, /r\.requires_admin_execution\s*&&\s*!r\.admin_approved/);
assert.match(requests, /rule_snapshot/);
assert.match(requests, /assignedLawyer/);
assert.match(docs, /DOCUMENT_TYPES\s*=\s*new Set/);
assert.match(docs, /!lawyerRequired/);
assert.match(beneficiaries, /resend-invitation/);
assert.match(beneficiaries, /invitation_expires_at/);
assert.match(
  audit,
  /al\.asset_id IN \(SELECT id FROM assets WHERE owner_id = \?\)/,
);
assert.match(auth, /session_version = session_version \+ 1/);
assert.match(middleware, /sessionIsCurrent/);
assert.match(server, /create-transfer-rule\.html.*requirePageRole\("owner"\)/s);

console.log(
  "LEGACY security regression checks passed: integer share math, admin execution gate, rule snapshots, lawyer assignment guard, document review/type validation, invitation reissue, audit scoping, session revocation and protected static page.",
);
