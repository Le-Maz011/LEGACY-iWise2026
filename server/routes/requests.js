// This router handles transfer requests. It covers the full workflow:
// create, independent beneficiary consent, owner review, lawyer verification, admin approval and execution.
const express = require("express"); // Web server framework. It gives us Router().
const crypto = require("crypto"); // Creates random bytes for the certificate number and the SHA-256 hash.
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth, requireRole } = require("../middleware/auth"); // Guards for login and role checks.

const router = express.Router(); // A small Express app that holds only the /api/requests routes.
// Statuses that mean the request is still open (not executed and not rejected).
const OPEN = ["Pending", "Under Review", "Approved"];

// این تابع بخش مربوط به «audit» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// audit: write one row to the audit log. assetId is optional.
function audit(user, action, details, assetId = null) {
  db.prepare(
    "INSERT INTO audit_logs (user_id, action, details, asset_id) VALUES (?, ?, ?, ?)",
  ).run(user.id, action, details || "", assetId); // Empty text when details is missing.
}

// Replace the rule fields of a request row with the values saved in rule_snapshot.
// The snapshot is the rule that applied when the request was made, so later rule edits do not change old requests.
function applyRuleSnapshot(row) {
  if (!row || !row.rule_snapshot) return row; // Nothing to apply.
  try {
    const snapshot = JSON.parse(row.rule_snapshot); // Read the saved JSON text.
    // Only these seven rule fields come from the snapshot.
    for (const key of [
      "beneficiary_approval_required",
      "lawyer_verification_required",
      "all_beneficiaries_must_approve",
      "require_death_certificate",
      "require_id_document",
      "cooling_off_days",
      "requires_admin_execution",
    ]) {
      // Copy a field only when the snapshot really has it.
      if (Object.prototype.hasOwnProperty.call(snapshot, key))
        row[key] = snapshot[key];
    }
  } catch (error) {
    // Bad JSON: keep the row as it is and write the problem to the server log.
    console.error("Invalid request rule snapshot:", row.id, error);
  }
  return row; // The row with the snapshot values applied.
}

// این تابع اطلاعات درخواست را از پایگاه داده می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// loadRequest: read one request with asset, owner, requester and current rule data, then apply its snapshot.
function loadRequest(requestId) {
  const request = db
    .prepare(
      `
    SELECT r.*, a.name AS asset_name, a.owner_id, owner.full_name AS owner_name,
      requester.full_name AS beneficiary_name, requester.email AS beneficiary_email,
      COALESCE(tr.beneficiary_approval_required,1) AS beneficiary_approval_required,
      COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required,
      COALESCE(tr.all_beneficiaries_must_approve,1) AS all_beneficiaries_must_approve,
      COALESCE(tr.require_death_certificate,0) AS require_death_certificate,
      COALESCE(tr.require_id_document,0) AS require_id_document,
      COALESCE(tr.cooling_off_days,0) AS cooling_off_days,\n      COALESCE(tr.requires_admin_execution,0) AS requires_admin_execution
    FROM requests r
    JOIN assets a ON a.id=r.asset_id
    JOIN users owner ON owner.id=a.owner_id
    JOIN users requester ON requester.id=r.beneficiary_id
    LEFT JOIN transfer_rules tr ON tr.asset_id=a.id
    WHERE r.id=?
  `,
    )
    .get(requestId);
  return applyRuleSnapshot(request); // Use the saved rule values when they exist.
}

// این تابع تأییدهای ثبت‌شده برای درخواست را پیدا می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// approvalsFor: list the independent beneficiary decisions of one request.
function approvalsFor(requestId) {
  return db
    .prepare(
      `
    SELECT ra.id, ra.beneficiary_id, ra.decision, ra.note, ra.decided_at,
      u.full_name AS beneficiary_name
    FROM request_approvals ra JOIN users u ON u.id=ra.beneficiary_id
    WHERE ra.request_id=? ORDER BY u.full_name
  `,
    )
    .all(requestId);
}

// این تابع بررسی می‌کند تأییدهای لازم وارث‌ها ثبت شده باشد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// beneficiaryApprovalSatisfied: true when the co-beneficiary consent rule is met.
function beneficiaryApprovalSatisfied(request) {
  if (!request.beneficiary_approval_required) return true; // No approval needed.
  const approvals = approvalsFor(request.id); // Decisions recorded so far.
  if (!approvals.length) return true; // No co-beneficiary rows exist, so there is nobody to ask.
  if (approvals.some((item) => item.decision === "Rejected")) return false; // Any rejection stops the request.
  // "All must approve" needs every row Approved. Otherwise one Approved decision is enough.
  return request.all_beneficiaries_must_approve
    ? approvals.every((item) => item.decision === "Approved")
    : approvals.some((item) => item.decision === "Approved");
}

// این تابع بررسی می‌کند مدارک لازم ارسال و تأیید شده باشند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// requiredDocumentsSatisfied: true when every required document type is present and reviewed.
function requiredDocumentsSatisfied(request) {
  const docs = db
    .prepare(
      "SELECT document_type, verified_at FROM documents WHERE request_id=?",
    )
    .all(request.id);
  // A death certificate is required and must have a verified_at time.
  if (
    request.require_death_certificate &&
    !docs.some((d) => d.document_type === "Death Certificate" && d.verified_at)
  )
    return false;
  // An identity document is required and must have a verified_at time.
  if (
    request.require_id_document &&
    !docs.some((d) => d.document_type === "Identity" && d.verified_at)
  )
    return false;
  return true; // All needed documents are verified.
}

// List only requests visible to the signed-in role and include their independent approval state.
router.get("/", requireAuth, (req, res) => {
  const user = req.session.user; // The logged-in user from the session.
  try {
    let where = ""; // Extra SQL condition for the role of the user.
    let params = []; // Values for the ? placeholders in that condition.
    if (user.role === "owner") {
      // Owner sees requests for his own assets.
      where = "a.owner_id=?";
      params = [user.id];
    } else if (user.role === "beneficiary") {
      // Beneficiary sees his own requests and requests on assets that give him a share.
      where =
        "(r.beneficiary_id=? OR EXISTS (SELECT 1 FROM asset_beneficiaries ab WHERE ab.asset_id=a.id AND ab.beneficiary_id=?))";
      params = [user.id, user.id];
    } else if (user.role === "lawyer") {
      // Lawyer sees requests on assets assigned to him.
      where =
        "EXISTS (SELECT 1 FROM asset_lawyers al WHERE al.asset_id=a.id AND al.lawyer_id=?)";
      params = [user.id];
    } else if (user.role !== "admin")
      // Unknown role: answer HTTP 403.
      return res.status(403).json({ message: "You do not have permission." });

    // The first two ? placeholders are always the user id (for can_approve). Role params come after them.
    // can_approve is 1 when the user is another beneficiary of the same asset.
    const rows = db
      .prepare(
        `
      SELECT r.*, a.name AS asset_name, a.owner_id, owner.full_name AS owner_name,
        requester.full_name AS beneficiary_name, requester.email AS beneficiary_email,
        COALESCE(tr.beneficiary_approval_required,1) AS beneficiary_approval_required,
        COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required,
        COALESCE(tr.all_beneficiaries_must_approve,1) AS all_beneficiaries_must_approve,
        COALESCE(tr.requires_admin_execution,0) AS requires_admin_execution,
        CASE WHEN r.beneficiary_id<>? AND EXISTS(
          SELECT 1 FROM asset_beneficiaries mine WHERE mine.asset_id=a.id AND mine.beneficiary_id=?
        ) THEN 1 ELSE 0 END AS can_approve
      FROM requests r JOIN assets a ON a.id=r.asset_id
      JOIN users owner ON owner.id=a.owner_id
      JOIN users requester ON requester.id=r.beneficiary_id
      LEFT JOIN transfer_rules tr ON tr.asset_id=a.id
      ${where ? `WHERE ${where}` : ""}
      ORDER BY r.created_at DESC, r.id DESC
    `,
      )
      .all(user.id, user.id, ...params);

    // For each row: apply the saved rule snapshot, add approvals and the approval state.
    const requests = rows.map((rawRow) => {
      const row = applyRuleSnapshot(rawRow);
      return {
        ...row,
        approvals: approvalsFor(row.id),
        approval_satisfied: beneficiaryApprovalSatisfied(row),
      };
    });
    res.json({
      requests,
      user: { id: user.id, fullName: user.fullName, role: user.role },
    });
  } catch (error) {
    // Any database error is written to the server log and sent as HTTP 500.
    console.error("Request loading error:", error);
    res.status(500).json({ message: "Could not load requests." });
  }
});

// A beneficiary requests transfer of their assigned allocation.
// The request saves a copy of the rule that applies now.
router.post("/", requireRole("beneficiary"), (req, res) => {
  const assetId = Number(req.body.assetId); // Asset id from the JSON body.
  const message = req.body.message; // Text that explains the request.
  const user = req.session.user; // The logged-in beneficiary.
  // Bad asset id.
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    return res.status(400).json({ message: "Please select a valid asset." });
  // The message must be text with 10 to 1000 characters after trimming.
  if (
    typeof message !== "string" ||
    message.trim().length < 10 ||
    message.trim().length > 1000
  ) {
    return res.status(400).json({
      message:
        "Please provide a request description between 10 and 1000 characters.",
    });
  }

  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction: all checks and the insert work as one unit.
    // Read this beneficiary's share of the asset and the owner of the asset.
    const assignment = db
      .prepare(
        `
      SELECT ab.share_percentage, ab.transferred_percentage, a.owner_id
      FROM asset_beneficiaries ab JOIN assets a ON a.id=ab.asset_id
      WHERE ab.asset_id=? AND ab.beneficiary_id=?
    `,
      )
      .get(assetId, user.id);
    if (!assignment) {
      db.exec("ROLLBACK"); // Undo and stop.
      return res
        .status(403)
        .json({ message: "You are not assigned to this asset." });
    }
    // Remaining share in basis points = assigned share minus the part already transferred.
    const remainingShareBasisPoints =
      Math.round(Number(assignment.share_percentage) * 100) -
      Math.round(Number(assignment.transferred_percentage || 0) * 100);
    if (remainingShareBasisPoints <= 0) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Your assigned share has already been transferred." });
    }
    // One beneficiary can have only one open request for the same asset.
    const existing = db
      .prepare(
        "SELECT id FROM requests WHERE asset_id=? AND beneficiary_id=? AND status IN ('Pending','Under Review','Approved')",
      )
      .get(assetId, user.id);
    if (existing) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message: "You already have an active request for this asset.",
      });
    }

    // Read the rule of this asset. Missing columns use safe defaults (COALESCE).
    // When no rule row exists at all, use the default object in the || fallback.
    const rule = db
      .prepare(
        `SELECT
          COALESCE(beneficiary_approval_required,1) AS beneficiary_approval_required,
          COALESCE(lawyer_verification_required,1) AS lawyer_verification_required,
          COALESCE(all_beneficiaries_must_approve,1) AS all_beneficiaries_must_approve,
          COALESCE(require_death_certificate,0) AS require_death_certificate,
          COALESCE(require_id_document,0) AS require_id_document,
          COALESCE(cooling_off_days,0) AS cooling_off_days,
          COALESCE(requires_admin_execution,0) AS requires_admin_execution
        FROM transfer_rules WHERE asset_id=?`,
      )
      .get(assetId) || {
      beneficiary_approval_required: 1,
      lawyer_verification_required: 1,
      all_beneficiaries_must_approve: 1,
      require_death_certificate: 0,
      require_id_document: 0,
      cooling_off_days: 0,
      requires_admin_execution: 0,
    };
    // When lawyer verification is required, at least one lawyer must be assigned first.
    if (rule.lawyer_verification_required) {
      const assignedLawyer = db
        .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? LIMIT 1")
        .get(assetId);
      if (!assignedLawyer) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "This asset requires lawyer verification, but no lawyer is assigned. Ask the owner to assign a lawyer before submitting a request.",
        });
      }
    }
    // Create the request with status Pending and save the rule as JSON text.
    const created = db
      .prepare(
        "INSERT INTO requests (asset_id,beneficiary_id,message,status,rule_snapshot) VALUES (?,?,?,'Pending',?)",
      )
      .run(assetId, user.id, message.trim(), JSON.stringify(rule));
    const requestId = Number(created.lastInsertRowid); // Id of the new request.
    // When beneficiary approval is required, add one Pending decision row for each co-beneficiary.
    if (rule.beneficiary_approval_required !== 0) {
      const coBeneficiaries = db
        .prepare(
          "SELECT beneficiary_id FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
        )
        .all(assetId, user.id); // All beneficiaries of the asset except the requester.
      for (const co of coBeneficiaries) {
        // INSERT OR IGNORE skips pairs that already exist.
        db.prepare(
          "INSERT OR IGNORE INTO request_approvals (request_id,beneficiary_id) VALUES (?,?)",
        ).run(requestId, co.beneficiary_id);
      }
    }
    // Write the action to the audit log.
    audit(
      user,
      "REQUEST_CREATED",
      `Created request ${requestId} for asset ${assetId}`,
      assetId,
    );
    db.exec("COMMIT"); // Save all changes together.
    res
      .status(201)
      .json({ message: "Request submitted successfully.", requestId });
  } catch (error) {
    // On any error, undo the transaction.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Request submission error:", error);
    res.status(500).json({ message: "Could not submit request." });
  }
});

// Independent consent from another beneficiary assigned to the same asset.
// The requester cannot decide his own request.
router.patch(
  "/:requestId/beneficiary-approval",
  requireRole("beneficiary"),
  (req, res) => {
    const id = Number(req.params.requestId); // Request id from the URL.
    // Turn the action text into one of the three decision values. Anything else is "".
    const decision =
      req.body.action === "approve"
        ? "Approved"
        : req.body.action === "reject"
          ? "Rejected"
          : "";
    const note = typeof req.body.note === "string" ? req.body.note.trim() : ""; // Optional note text.
    const user = req.session.user; // The logged-in beneficiary.
    // Bad request id or decision.
    if (!Number.isSafeInteger(id) || id <= 0 || !decision)
      return res.status(400).json({ message: "Invalid request or decision." });
    // A rejection needs a reason with at least five characters.
    if (decision === "Rejected" && note.length < 5)
      return res.status(400).json({
        message: "Please provide a reason of at least five characters.",
      });
    try {
      db.exec("BEGIN IMMEDIATE"); // Start one transaction.
      const request = loadRequest(id); // Read the request with its saved rule snapshot.
      if (!request || !OPEN.includes(request.status)) {
        db.exec("ROLLBACK");
        return res.status(404).json({ message: "Open request not found." });
      }
      // The requester cannot approve or reject his own request.
      if (request.beneficiary_id === user.id) {
        db.exec("ROLLBACK");
        return res
          .status(403)
          .json({ message: "You cannot approve your own request." });
      }
      // The user must have a share in the same asset.
      const assigned = db
        .prepare(
          "SELECT 1 AS yes FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?",
        )
        .get(request.asset_id, user.id);
      if (!assigned) {
        db.exec("ROLLBACK");
        return res.status(403).json({
          message: "Only another named beneficiary may approve this request.",
        });
      }
      // Read this user's own approval row.
      const approval = db
        .prepare(
          "SELECT id,decision FROM request_approvals WHERE request_id=? AND beneficiary_id=?",
        )
        .get(id, user.id);
      if (!approval) {
        db.exec("ROLLBACK");
        return res.status(403).json({
          message:
            "No approval is required from your account for this request.",
        });
      }
      // One decision for each beneficiary. A second change is not allowed.
      if (approval.decision !== "Pending") {
        db.exec("ROLLBACK");
        return res
          .status(409)
          .json({ message: "You have already decided this approval." });
      }
      // Save the decision, the note and the decision time.
      db.prepare(
        "UPDATE request_approvals SET decision=?,note=?,decided_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(decision, note || null, approval.id);
      if (decision === "Rejected") {
        // Any rejection rejects the whole request.
        db.prepare(
          "UPDATE requests SET status='Rejected',owner_note=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        ).run(note, id);
      } else {
        // Approved: check whether the approval rule is now satisfied.
        const refreshed = loadRequest(id);
        const all = approvalsFor(id);
        const satisfied = refreshed.all_beneficiaries_must_approve
          ? all.every((a) => a.decision === "Approved") // Every row must be Approved.
          : all.some((a) => a.decision === "Approved"); // One Approved row is enough.
        if (satisfied) {
          // Mark the request as approved by beneficiaries and save who and when.
          db.prepare(
            "UPDATE requests SET beneficiary_approved=1,beneficiary_approved_by=?,beneficiary_approved_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",
          ).run(user.id, id);
        }
      }
      // Write the action to the audit log.
      audit(
        user,
        `BENEFICIARY_${decision.toUpperCase()}`,
        `Beneficiary ${user.id} ${decision.toLowerCase()} request ${id}`,
        request.asset_id,
      );
      db.exec("COMMIT"); // Save all changes together.
      res.json({
        message: `Your independent consent was ${decision.toLowerCase()}.`,
      });
    } catch (error) {
      // On any error, undo the transaction.
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Beneficiary approval error:", error);
      res.status(500).json({ message: "Could not save your decision." });
    }
  },
);

// Owner moves a request through formal review and approval.
// Review order: Pending -> Under Review -> Approved or Rejected.
router.patch("/:requestId/review", requireRole("owner"), (req, res) => {
  const id = Number(req.params.requestId), // Request id from the URL.
    action = req.body.action, // Target status.
    note = typeof req.body.note === "string" ? req.body.note.trim() : ""; // Optional owner note.
  // Bad request id.
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
  // Only these three actions are allowed.
  if (!["Under Review", "Approved", "Rejected"].includes(action))
    return res.status(400).json({ message: "Invalid review action." });
  // The note is text and at most 1000 characters.
  if (note.length > 1000)
    return res.status(400).json({ message: "Review note is too long." });
  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction.
    const r = loadRequest(id); // Read the request with its saved rule snapshot.
    // Only the owner of the asset can review the request.
    if (!r || r.owner_id !== req.session.user.id) {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Request not found." });
    }
    // A closed request (Executed or Rejected) cannot change again.
    if (!OPEN.includes(r.status)) {
      db.exec("ROLLBACK");
      return res.status(409).json({ message: "This request is closed." });
    }
    // Only a Pending request can enter review.
    if (action === "Under Review" && r.status !== "Pending") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only pending requests can enter review." });
    }
    if (action === "Approved") {
      // Approval needs the request to be Under Review first.
      if (r.status !== "Under Review") {
        db.exec("ROLLBACK");
        return res
          .status(409)
          .json({ message: "Start the review before approving." });
      }
      // All required co-beneficiary approvals must be done.
      if (!beneficiaryApprovalSatisfied(r)) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "Required independent beneficiary approvals are still pending or rejected.",
        });
      }
      // All required documents must be uploaded and reviewed.
      if (!requiredDocumentsSatisfied(r)) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "Required supporting documents must be uploaded and verified first.",
        });
      }
    }
    // Save the new status and note. Set the review time or decision time only when this action needs it.
    db.prepare(
      "UPDATE requests SET status=?,owner_note=?,reviewed_at=CASE WHEN ?='Under Review' THEN CURRENT_TIMESTAMP ELSE reviewed_at END,decided_at=CASE WHEN ? IN ('Approved','Rejected') THEN CURRENT_TIMESTAMP ELSE decided_at END,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(action, note || null, action, action, id);
    // Write the action to the audit log.
    audit(
      req.session.user,
      "REQUEST_REVIEWED",
      `Request ${id} moved to ${action}`,
      r.asset_id,
    );
    db.exec("COMMIT"); // Save all changes together.
    res.json({ message: `Request moved to ${action}.`, status: action });
  } catch (error) {
    // On any error, undo the transaction.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Request review error:", error);
    res.status(500).json({ message: "Could not update request." });
  }
});

// Assigned lawyer independently verifies an approved request.
router.patch("/:requestId/verify", requireRole("lawyer"), (req, res) => {
  const id = Number(req.params.requestId), // Request id from the URL.
    note = typeof req.body.note === "string" ? req.body.note.trim() : ""; // Optional lawyer note.
  // Bad request id or a note longer than 1000 characters.
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res.status(400).json({ message: "Invalid request or note." });
  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction.
    const r = loadRequest(id); // Read the request with its saved rule snapshot.
    // The lawyer must be assigned to the asset of the request.
    const assigned =
      r &&
      db
        .prepare(
          "SELECT 1 AS yes FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?",
        )
        .get(r.asset_id, req.session.user.id);
    if (!r || !assigned) {
      db.exec("ROLLBACK");
      return res
        .status(404)
        .json({ message: "Request not found or not assigned to you." });
    }
    // Only an owner-approved request can be verified.
    if (r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only owner-approved requests can be verified." });
    }
    // Do not verify when the rule does not require it.
    if (!r.lawyer_verification_required) {
      db.exec("ROLLBACK");
      return res.status(400).json({
        message: "Lawyer verification is not required for this asset.",
      });
    }
    // Verify only once.
    if (r.lawyer_verified) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "This request has already been verified." });
    }
    // Mark the request as verified and save the note.
    db.prepare(
      "UPDATE requests SET lawyer_verified=1,lawyer_note=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(note || null, id);
    // Write the action to the audit log.
    audit(
      req.session.user,
      "REQUEST_LAWYER_VERIFIED",
      `Lawyer verified request ${id}`,
      r.asset_id,
    );
    db.exec("COMMIT"); // Save all changes together.
    res.json({ message: "Request verified successfully." });
  } catch (error) {
    // On any error, undo the transaction.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Lawyer verification error:", error);
    res.status(500).json({ message: "Could not verify request." });
  }
});

// Optional independent administrator execution gate, enabled per asset rule.
router.patch("/:requestId/admin-approve", requireRole("admin"), (req, res) => {
  const id = Number(req.params.requestId), // Request id from the URL.
    user = req.session.user, // The logged-in administrator.
    note = typeof req.body.note === "string" ? req.body.note.trim() : ""; // Optional admin note.
  // Bad request id or a note longer than 1000 characters.
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res.status(400).json({ message: "Invalid request or note." });
  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction.
    const r = loadRequest(id); // Read the request with its saved rule snapshot.
    // Only an owner-approved request can get admin approval.
    if (!r || r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Approved request not found." });
    }
    // Do not approve when the rule does not require admin execution.
    if (!r.requires_admin_execution) {
      db.exec("ROLLBACK");
      return res.status(400).json({
        message: "Administrator approval is not required for this asset.",
      });
    }
    // Approve only once.
    if (r.admin_approved) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Administrator approval has already been recorded." });
    }
    // Mark the request as admin-approved and save who and when.
    db.prepare(
      "UPDATE requests SET admin_approved=1,admin_approved_by=?,admin_approved_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(user.id, id);
    // Write the action to the audit log. The note is added when it is not empty.
    audit(
      user,
      "REQUEST_ADMIN_APPROVED",
      `Administrator approved execution of request ${id}${note ? `: ${note}` : ""}`,
      r.asset_id,
    );
    db.exec("COMMIT"); // Save all changes together.
    res.json({ message: "Administrator execution approval recorded." });
  } catch (error) {
    // On any error, undo the transaction.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error(error);
    res.status(500).json({ message: "Could not approve execution." });
  }
});

// Owner executes only after the independent approvals and document checks are complete.
// Execution moves the share, records the transfer, issues a certificate and writes an audit row.
router.patch("/:requestId/execute", requireRole("owner"), (req, res) => {
  const id = Number(req.params.requestId), // Request id from the URL.
    user = req.session.user; // The logged-in owner.
  // Bad request id.
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
  try {
    db.exec("BEGIN IMMEDIATE"); // Start one transaction: every change below succeeds or none do.
    const r = loadRequest(id); // Read the request with its saved rule snapshot.
    // Only the owner of the asset can execute the request.
    if (!r || r.owner_id !== user.id) {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Request not found." });
    }
    // Only an Approved request can be executed.
    if (r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only approved requests can be executed." });
    }
    // Co-beneficiary approvals must be complete.
    if (!beneficiaryApprovalSatisfied(r)) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message: "Independent beneficiary approval is still required.",
      });
    }
    // Lawyer verification must be done when the rule requires it.
    if (r.lawyer_verification_required && !r.lawyer_verified) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Lawyer verification is still required." });
    }
    // Admin approval must be done when the rule requires it.
    if (r.requires_admin_execution && !r.admin_approved) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "Administrator approval is required before this transfer can be executed.",
      });
    }
    // Required documents must be verified.
    if (!requiredDocumentsSatisfied(r)) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Required documents have not been verified." });
    }
    // Cooling-off period: count from the decision time (or creation time) plus the rule days.
    if (r.cooling_off_days > 0) {
      const readyAt = new Date(
        new Date(r.decided_at || r.created_at).getTime() +
          r.cooling_off_days * 86400000, // 86400000 ms = one day.
      );
      if (Date.now() < readyAt.getTime()) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message: `Cooling-off period ends ${readyAt.toISOString()}.`,
        });
      }
    }
    // Read the beneficiary share and the part already transferred.
    const allocation = db
      .prepare(
        "SELECT share_percentage,transferred_percentage FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?",
      )
      .get(r.asset_id, r.beneficiary_id);
    if (!allocation) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Beneficiary is no longer assigned to this asset." });
    }
    // Amount to transfer, in basis points, then in percent.
    const amountBasisPoints =
      Math.round(Number(allocation.share_percentage) * 100) -
      Math.round(Number(allocation.transferred_percentage || 0) * 100);
    const amount = amountBasisPoints / 100;
    // Nothing left to transfer, or the share is zero.
    if (amountBasisPoints <= 0) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "The beneficiary's assigned share has already been transferred.",
      });
    }
    // Read the ownership row of the current owner.
    const current = db
      .prepare(
        "SELECT share_percentage FROM asset_ownership WHERE asset_id=? AND owner_id=?",
      )
      .get(r.asset_id, user.id);
    const currentOwnerBasisPoints = Math.round(
      Number(current?.share_percentage || 0) * 100,
    );
    // The owner cannot give away more than he still owns.
    if (!current || currentOwnerBasisPoints < amountBasisPoints) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "The current owner does not hold enough ownership to transfer this share.",
      });
    }
    // Take the amount from the owner. Delete his row when nothing is left.
    const remainingBasisPoints = currentOwnerBasisPoints - amountBasisPoints;
    const remaining = remainingBasisPoints / 100;
    if (remainingBasisPoints <= 0)
      db.prepare(
        "DELETE FROM asset_ownership WHERE asset_id=? AND owner_id=?",
      ).run(r.asset_id, user.id);
    else
      db.prepare(
        "UPDATE asset_ownership SET share_percentage=? WHERE asset_id=? AND owner_id=?",
      ).run(remaining, r.asset_id, user.id);
    // Give the amount to the beneficiary. Add to an existing row when he already owns a part.
    db.prepare(
      `INSERT INTO asset_ownership (asset_id,owner_id,share_percentage) VALUES (?,?,?)
      ON CONFLICT(asset_id,owner_id) DO UPDATE SET share_percentage=asset_ownership.share_percentage+excluded.share_percentage`,
    ).run(r.asset_id, r.beneficiary_id, amount);
    // Record the finished transfer.
    db.prepare(
      "INSERT INTO asset_transfers (request_id,asset_id,from_owner_id,to_owner_id,share_percentage,executed_by) VALUES (?,?,?,?,?,?)",
    ).run(id, r.asset_id, user.id, r.beneficiary_id, amount, user.id);
    // Add the moved part to transferred_percentage, never above the share size.
    db.prepare(
      "UPDATE asset_beneficiaries SET transferred_percentage=MIN(share_percentage,transferred_percentage+?) WHERE asset_id=? AND beneficiary_id=?",
    ).run(amount, r.asset_id, r.beneficiary_id);
    // Build the certificate number: LEG-<year>-<6 digit request id>-<6 random hex characters>.
    const certificateNumber = `LEG-${new Date().getFullYear()}-${String(id).padStart(6, "0")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const issuedAt = new Date().toISOString(); // Certificate time.
    // The certificate content that is hashed. Any later change to these values changes the hash.
    const certificatePayload = {
      certificateNumber,
      requestId: id,
      assetId: r.asset_id,
      assetName: r.asset_name,
      fromOwnerId: user.id,
      fromOwnerName: user.fullName,
      toBeneficiaryId: r.beneficiary_id,
      toBeneficiaryName: r.beneficiary_name,
      sharePercentage: amount,
      issuedAt,
    };
    // SHA-256 fingerprint of the certificate content.
    const contentHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(certificatePayload))
      .digest("hex");
    // Save the certificate row.
    db.prepare(
      "INSERT INTO transfer_certificates (request_id,certificate_number,asset_id,from_owner_id,to_owner_id,share_percentage,issued_at,content_hash) VALUES (?,?,?,?,?,?,?,?)",
    ).run(
      id,
      certificateNumber,
      r.asset_id,
      user.id,
      r.beneficiary_id,
      amount,
      issuedAt,
      contentHash,
    );
    // Mark the request as Executed and save the executor and certificate number.
    db.prepare(
      "UPDATE requests SET status='Executed',executed_by=?,certificate_number=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(user.id, certificateNumber, id);
    // Write the action to the audit log.
    audit(
      user,
      "OWNERSHIP_TRANSFER_EXECUTED",
      `Transferred ${amount}% of asset ${r.asset_id} to beneficiary ${r.beneficiary_id}; certificate ${certificateNumber}; SHA-256 ${contentHash}`,
      r.asset_id,
    );
    db.exec("COMMIT"); // Save all changes together.
    res.json({
      message: "Ownership transferred and certificate issued.",
      status: "Executed",
      certificateNumber,
      certificateUrl: `/certificate.html?requestId=${id}`,
      transfer: {
        assetId: r.asset_id,
        beneficiaryId: r.beneficiary_id,
        sharePercentage: amount,
      },
    });
  } catch (error) {
    // On any error, undo the transaction so ownership never changes in half.
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Ownership transfer error:", error);
    res.status(500).json({ message: "Could not complete ownership transfer." });
  }
});

// Certificate data is visible only to participants in the transfer and administrators.
router.get("/:requestId/certificate", requireAuth, (req, res) => {
  const id = Number(req.params.requestId), // Request id from the URL.
    user = req.session.user; // The logged-in user from the session.
  // Bad request id.
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
  // Read the certificate with the asset name, both owner names and the request status.
  const certificate = db
    .prepare(
      `
    SELECT c.*,a.name AS asset_name,src.full_name AS from_owner_name,dst.full_name AS to_owner_name,
      r.status,r.created_at AS request_date
    FROM transfer_certificates c JOIN assets a ON a.id=c.asset_id
    JOIN users src ON src.id=c.from_owner_id JOIN users dst ON dst.id=c.to_owner_id
    JOIN requests r ON r.id=c.request_id WHERE c.request_id=?
  `,
    )
    .get(id);
  if (!certificate)
    return res.status(404).json({ message: "Certificate not found." });
  // Allowed: admin, the owner who gave the share, the beneficiary who got it, or the assigned lawyer.
  const allowed =
    user.role === "admin" ||
    user.id === certificate.from_owner_id ||
    user.id === certificate.to_owner_id ||
    (user.role === "lawyer" &&
      !!db
        .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
        .get(certificate.asset_id, user.id));
  if (!allowed)
    // Answer 404 so the page does not reveal that a certificate exists.
    return res.status(404).json({ message: "Certificate not found." });
  res.json({ certificate }); // Send the certificate to the page.
});

module.exports = router; // Export the router so server.js can mount it.
