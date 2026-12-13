const express = require("express");
const crypto = require("crypto");
const db = require("../database/database");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
const OPEN = ["Pending", "Under Review", "Approved"];

// این تابع بخش مربوط به «audit» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function audit(user, action, details, assetId = null) {
  db.prepare(
    "INSERT INTO audit_logs (user_id, action, details, asset_id) VALUES (?, ?, ?, ?)",
  ).run(user.id, action, details || "", assetId);
}

function applyRuleSnapshot(row) {
  if (!row || !row.rule_snapshot) return row;
  try {
    const snapshot = JSON.parse(row.rule_snapshot);
    for (const key of [
      "beneficiary_approval_required",
      "lawyer_verification_required",
      "all_beneficiaries_must_approve",
      "require_death_certificate",
      "require_id_document",
      "cooling_off_days",
      "requires_admin_execution",
    ]) {
      if (Object.prototype.hasOwnProperty.call(snapshot, key))
        row[key] = snapshot[key];
    }
  } catch (error) {
    console.error("Invalid request rule snapshot:", row.id, error);
  }
  return row;
}

// این تابع اطلاعات درخواست را از پایگاه داده می‌گیرد؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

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
  return applyRuleSnapshot(request);
}

// این تابع تأییدهای ثبت‌شده برای درخواست را پیدا می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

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

function beneficiaryApprovalSatisfied(request) {
  if (!request.beneficiary_approval_required) return true;
  const approvals = approvalsFor(request.id);
  if (!approvals.length) return true;
  if (approvals.some((item) => item.decision === "Rejected")) return false;
  return request.all_beneficiaries_must_approve
    ? approvals.every((item) => item.decision === "Approved")
    : approvals.some((item) => item.decision === "Approved");
}

// این تابع بررسی می‌کند مدارک لازم ارسال و تأیید شده باشند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function requiredDocumentsSatisfied(request) {
  const docs = db
    .prepare(
      "SELECT document_type, verified_at FROM documents WHERE request_id=?",
    )
    .all(request.id);
  if (
    request.require_death_certificate &&
    !docs.some((d) => d.document_type === "Death Certificate" && d.verified_at)
  )
    return false;
  if (
    request.require_id_document &&
    !docs.some((d) => d.document_type === "Identity" && d.verified_at)
  )
    return false;
  return true;
}

// List only requests visible to the signed-in role and include their independent approval state.
router.get("/", requireAuth, (req, res) => {
  const user = req.session.user;
  try {
    let where = "";
    let params = [];
    if (user.role === "owner") {
      where = "a.owner_id=?";
      params = [user.id];
    } else if (user.role === "beneficiary") {
      where =
        "(r.beneficiary_id=? OR EXISTS (SELECT 1 FROM asset_beneficiaries ab WHERE ab.asset_id=a.id AND ab.beneficiary_id=?))";
      params = [user.id, user.id];
    } else if (user.role === "lawyer") {
      where =
        "EXISTS (SELECT 1 FROM asset_lawyers al WHERE al.asset_id=a.id AND al.lawyer_id=?)";
      params = [user.id];
    } else if (user.role !== "admin")
      return res.status(403).json({ message: "You do not have permission." });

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
    console.error("Request loading error:", error);
    res.status(500).json({ message: "Could not load requests." });
  }
});

// A beneficiary requests transfer of their assigned allocation.
router.post("/", requireRole("beneficiary"), (req, res) => {
  const assetId = Number(req.body.assetId);
  const message = req.body.message;
  const user = req.session.user;
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    return res.status(400).json({ message: "Please select a valid asset." });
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
    db.exec("BEGIN IMMEDIATE");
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
      db.exec("ROLLBACK");
      return res
        .status(403)
        .json({ message: "You are not assigned to this asset." });
    }
    const remainingShareBasisPoints =
      Math.round(Number(assignment.share_percentage) * 100) -
      Math.round(Number(assignment.transferred_percentage || 0) * 100);
    if (remainingShareBasisPoints <= 0) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Your assigned share has already been transferred." });
    }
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
    const created = db
      .prepare(
        "INSERT INTO requests (asset_id,beneficiary_id,message,status,rule_snapshot) VALUES (?,?,?,'Pending',?)",
      )
      .run(assetId, user.id, message.trim(), JSON.stringify(rule));
    const requestId = Number(created.lastInsertRowid);
    if (rule.beneficiary_approval_required !== 0) {
      const coBeneficiaries = db
        .prepare(
          "SELECT beneficiary_id FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id<>?",
        )
        .all(assetId, user.id);
      for (const co of coBeneficiaries) {
        db.prepare(
          "INSERT OR IGNORE INTO request_approvals (request_id,beneficiary_id) VALUES (?,?)",
        ).run(requestId, co.beneficiary_id);
      }
    }
    audit(
      user,
      "REQUEST_CREATED",
      `Created request ${requestId} for asset ${assetId}`,
      assetId,
    );
    db.exec("COMMIT");
    res
      .status(201)
      .json({ message: "Request submitted successfully.", requestId });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Request submission error:", error);
    res.status(500).json({ message: "Could not submit request." });
  }
});

// Independent consent from another beneficiary assigned to the same asset.
router.patch(
  "/:requestId/beneficiary-approval",
  requireRole("beneficiary"),
  (req, res) => {
    const id = Number(req.params.requestId);
    const decision =
      req.body.action === "approve"
        ? "Approved"
        : req.body.action === "reject"
          ? "Rejected"
          : "";
    const note = typeof req.body.note === "string" ? req.body.note.trim() : "";
    const user = req.session.user;
    if (!Number.isSafeInteger(id) || id <= 0 || !decision)
      return res.status(400).json({ message: "Invalid request or decision." });
    if (decision === "Rejected" && note.length < 5)
      return res.status(400).json({
        message: "Please provide a reason of at least five characters.",
      });
    try {
      db.exec("BEGIN IMMEDIATE");
      const request = loadRequest(id);
      if (!request || !OPEN.includes(request.status)) {
        db.exec("ROLLBACK");
        return res.status(404).json({ message: "Open request not found." });
      }
      if (request.beneficiary_id === user.id) {
        db.exec("ROLLBACK");
        return res
          .status(403)
          .json({ message: "You cannot approve your own request." });
      }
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
      if (approval.decision !== "Pending") {
        db.exec("ROLLBACK");
        return res
          .status(409)
          .json({ message: "You have already decided this approval." });
      }
      db.prepare(
        "UPDATE request_approvals SET decision=?,note=?,decided_at=CURRENT_TIMESTAMP WHERE id=?",
      ).run(decision, note || null, approval.id);
      if (decision === "Rejected") {
        db.prepare(
          "UPDATE requests SET status='Rejected',owner_note=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
        ).run(note, id);
      } else {
        const refreshed = loadRequest(id);
        const all = approvalsFor(id);
        const satisfied = refreshed.all_beneficiaries_must_approve
          ? all.every((a) => a.decision === "Approved")
          : all.some((a) => a.decision === "Approved");
        if (satisfied) {
          db.prepare(
            "UPDATE requests SET beneficiary_approved=1,beneficiary_approved_by=?,beneficiary_approved_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",
          ).run(user.id, id);
        }
      }
      audit(
        user,
        `BENEFICIARY_${decision.toUpperCase()}`,
        `Beneficiary ${user.id} ${decision.toLowerCase()} request ${id}`,
        request.asset_id,
      );
      db.exec("COMMIT");
      res.json({
        message: `Your independent consent was ${decision.toLowerCase()}.`,
      });
    } catch (error) {
      try {
        db.exec("ROLLBACK");
      } catch (_) {}
      console.error("Beneficiary approval error:", error);
      res.status(500).json({ message: "Could not save your decision." });
    }
  },
);

// Owner moves a request through formal review and approval.
router.patch("/:requestId/review", requireRole("owner"), (req, res) => {
  const id = Number(req.params.requestId),
    action = req.body.action,
    note = typeof req.body.note === "string" ? req.body.note.trim() : "";
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
  if (!["Under Review", "Approved", "Rejected"].includes(action))
    return res.status(400).json({ message: "Invalid review action." });
  if (note.length > 1000)
    return res.status(400).json({ message: "Review note is too long." });
  try {
    db.exec("BEGIN IMMEDIATE");
    const r = loadRequest(id);
    if (!r || r.owner_id !== req.session.user.id) {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Request not found." });
    }
    if (!OPEN.includes(r.status)) {
      db.exec("ROLLBACK");
      return res.status(409).json({ message: "This request is closed." });
    }
    if (action === "Under Review" && r.status !== "Pending") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only pending requests can enter review." });
    }
    if (action === "Approved") {
      if (r.status !== "Under Review") {
        db.exec("ROLLBACK");
        return res
          .status(409)
          .json({ message: "Start the review before approving." });
      }
      if (!beneficiaryApprovalSatisfied(r)) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "Required independent beneficiary approvals are still pending or rejected.",
        });
      }
      if (!requiredDocumentsSatisfied(r)) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message:
            "Required supporting documents must be uploaded and verified first.",
        });
      }
    }
    db.prepare(
      "UPDATE requests SET status=?,owner_note=?,reviewed_at=CASE WHEN ?='Under Review' THEN CURRENT_TIMESTAMP ELSE reviewed_at END,decided_at=CASE WHEN ? IN ('Approved','Rejected') THEN CURRENT_TIMESTAMP ELSE decided_at END,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(action, note || null, action, action, id);
    audit(
      req.session.user,
      "REQUEST_REVIEWED",
      `Request ${id} moved to ${action}`,
      r.asset_id,
    );
    db.exec("COMMIT");
    res.json({ message: `Request moved to ${action}.`, status: action });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Request review error:", error);
    res.status(500).json({ message: "Could not update request." });
  }
});

// Assigned lawyer independently verifies an approved request.
router.patch("/:requestId/verify", requireRole("lawyer"), (req, res) => {
  const id = Number(req.params.requestId),
    note = typeof req.body.note === "string" ? req.body.note.trim() : "";
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res.status(400).json({ message: "Invalid request or note." });
  try {
    db.exec("BEGIN IMMEDIATE");
    const r = loadRequest(id);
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
    if (r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only owner-approved requests can be verified." });
    }
    if (!r.lawyer_verification_required) {
      db.exec("ROLLBACK");
      return res.status(400).json({
        message: "Lawyer verification is not required for this asset.",
      });
    }
    if (r.lawyer_verified) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "This request has already been verified." });
    }
    db.prepare(
      "UPDATE requests SET lawyer_verified=1,lawyer_note=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(note || null, id);
    audit(
      req.session.user,
      "REQUEST_LAWYER_VERIFIED",
      `Lawyer verified request ${id}`,
      r.asset_id,
    );
    db.exec("COMMIT");
    res.json({ message: "Request verified successfully." });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Lawyer verification error:", error);
    res.status(500).json({ message: "Could not verify request." });
  }
});

// Optional independent administrator execution gate, enabled per asset rule.
router.patch("/:requestId/admin-approve", requireRole("admin"), (req, res) => {
  const id = Number(req.params.requestId),
    user = req.session.user,
    note = typeof req.body.note === "string" ? req.body.note.trim() : "";
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res.status(400).json({ message: "Invalid request or note." });
  try {
    db.exec("BEGIN IMMEDIATE");
    const r = loadRequest(id);
    if (!r || r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Approved request not found." });
    }
    if (!r.requires_admin_execution) {
      db.exec("ROLLBACK");
      return res.status(400).json({
        message: "Administrator approval is not required for this asset.",
      });
    }
    if (r.admin_approved) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Administrator approval has already been recorded." });
    }
    db.prepare(
      "UPDATE requests SET admin_approved=1,admin_approved_by=?,admin_approved_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(user.id, id);
    audit(
      user,
      "REQUEST_ADMIN_APPROVED",
      `Administrator approved execution of request ${id}${note ? `: ${note}` : ""}`,
      r.asset_id,
    );
    db.exec("COMMIT");
    res.json({ message: "Administrator execution approval recorded." });
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error(error);
    res.status(500).json({ message: "Could not approve execution." });
  }
});

// Owner executes only after the independent approvals and document checks are complete.
router.patch("/:requestId/execute", requireRole("owner"), (req, res) => {
  const id = Number(req.params.requestId),
    user = req.session.user;
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
  try {
    db.exec("BEGIN IMMEDIATE");
    const r = loadRequest(id);
    if (!r || r.owner_id !== user.id) {
      db.exec("ROLLBACK");
      return res.status(404).json({ message: "Request not found." });
    }
    if (r.status !== "Approved") {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Only approved requests can be executed." });
    }
    if (!beneficiaryApprovalSatisfied(r)) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message: "Independent beneficiary approval is still required.",
      });
    }
    if (r.lawyer_verification_required && !r.lawyer_verified) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Lawyer verification is still required." });
    }
    if (r.requires_admin_execution && !r.admin_approved) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "Administrator approval is required before this transfer can be executed.",
      });
    }
    if (!requiredDocumentsSatisfied(r)) {
      db.exec("ROLLBACK");
      return res
        .status(409)
        .json({ message: "Required documents have not been verified." });
    }
    if (r.cooling_off_days > 0) {
      const readyAt = new Date(
        new Date(r.decided_at || r.created_at).getTime() +
          r.cooling_off_days * 86400000,
      );
      if (Date.now() < readyAt.getTime()) {
        db.exec("ROLLBACK");
        return res.status(409).json({
          message: `Cooling-off period ends ${readyAt.toISOString()}.`,
        });
      }
    }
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
    const amountBasisPoints =
      Math.round(Number(allocation.share_percentage) * 100) -
      Math.round(Number(allocation.transferred_percentage || 0) * 100);
    const amount = amountBasisPoints / 100;
    if (amountBasisPoints <= 0) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "The beneficiary's assigned share has already been transferred.",
      });
    }
    const current = db
      .prepare(
        "SELECT share_percentage FROM asset_ownership WHERE asset_id=? AND owner_id=?",
      )
      .get(r.asset_id, user.id);
    const currentOwnerBasisPoints = Math.round(
      Number(current?.share_percentage || 0) * 100,
    );
    if (!current || currentOwnerBasisPoints < amountBasisPoints) {
      db.exec("ROLLBACK");
      return res.status(409).json({
        message:
          "The current owner does not hold enough ownership to transfer this share.",
      });
    }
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
    db.prepare(
      `INSERT INTO asset_ownership (asset_id,owner_id,share_percentage) VALUES (?,?,?)
      ON CONFLICT(asset_id,owner_id) DO UPDATE SET share_percentage=asset_ownership.share_percentage+excluded.share_percentage`,
    ).run(r.asset_id, r.beneficiary_id, amount);
    db.prepare(
      "INSERT INTO asset_transfers (request_id,asset_id,from_owner_id,to_owner_id,share_percentage,executed_by) VALUES (?,?,?,?,?,?)",
    ).run(id, r.asset_id, user.id, r.beneficiary_id, amount, user.id);
    db.prepare(
      "UPDATE asset_beneficiaries SET transferred_percentage=MIN(share_percentage,transferred_percentage+?) WHERE asset_id=? AND beneficiary_id=?",
    ).run(amount, r.asset_id, r.beneficiary_id);
    const certificateNumber = `LEG-${new Date().getFullYear()}-${String(id).padStart(6, "0")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    const issuedAt = new Date().toISOString();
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
    const contentHash = crypto
      .createHash("sha256")
      .update(JSON.stringify(certificatePayload))
      .digest("hex");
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
    db.prepare(
      "UPDATE requests SET status='Executed',executed_by=?,certificate_number=?,updated_at=CURRENT_TIMESTAMP WHERE id=?",
    ).run(user.id, certificateNumber, id);
    audit(
      user,
      "OWNERSHIP_TRANSFER_EXECUTED",
      `Transferred ${amount}% of asset ${r.asset_id} to beneficiary ${r.beneficiary_id}; certificate ${certificateNumber}; SHA-256 ${contentHash}`,
      r.asset_id,
    );
    db.exec("COMMIT");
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
    try {
      db.exec("ROLLBACK");
    } catch (_) {}
    console.error("Ownership transfer error:", error);
    res.status(500).json({ message: "Could not complete ownership transfer." });
  }
});

// Certificate data is visible only to participants in the transfer and administrators.
router.get("/:requestId/certificate", requireAuth, (req, res) => {
  const id = Number(req.params.requestId),
    user = req.session.user;
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid request ID." });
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
  const allowed =
    user.role === "admin" ||
    user.id === certificate.from_owner_id ||
    user.id === certificate.to_owner_id ||
    (user.role === "lawyer" &&
      !!db
        .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
        .get(certificate.asset_id, user.id));
  if (!allowed)
    return res.status(404).json({ message: "Certificate not found." });
  res.json({ certificate });
});

module.exports = router;
