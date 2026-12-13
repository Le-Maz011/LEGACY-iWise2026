const express = require("express");
const db = require("../database/database");
const { requireAuth, requireRole } = require("../middleware/auth");
const router = express.Router();

const RULE_FIELDS = `tr.asset_id,a.name AS asset_name,tr.beneficiary_approval_required,tr.lawyer_verification_required,
  tr.all_beneficiaries_must_approve,tr.require_death_certificate,tr.require_id_document,tr.cooling_off_days,tr.requires_admin_execution`;

router.get("/", requireAuth, (req, res) => {
  const user = req.session.user;
  try {
    let rows;
    if (user.role === "owner")
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id WHERE a.owner_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else if (user.role === "beneficiary")
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id JOIN asset_beneficiaries ab ON ab.asset_id=a.id WHERE ab.beneficiary_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else if (user.role === "lawyer")
      rows = db
        .prepare(
          `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id JOIN asset_lawyers al ON al.asset_id=a.id WHERE al.lawyer_id=? ORDER BY a.name`,
        )
        .all(user.id);
    else return res.status(403).json({ message: "Unsupported account role." });
    res.json({ rules: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load transfer rules." });
  }
});

router.get("/:assetId", requireAuth, (req, res) => {
  const assetId = Number(req.params.assetId),
    user = req.session.user;
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    return res.status(400).json({ message: "Invalid asset ID." });
  try {
    let access;
    if (user.role === "owner")
      access = db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, user.id);
    else if (user.role === "beneficiary")
      access = db
        .prepare(
          "SELECT a.id FROM assets a JOIN asset_beneficiaries ab ON ab.asset_id=a.id WHERE a.id=? AND ab.beneficiary_id=?",
        )
        .get(assetId, user.id);
    else if (user.role === "lawyer")
      access = db
        .prepare(
          "SELECT a.id FROM assets a JOIN asset_lawyers al ON al.asset_id=a.id WHERE a.id=? AND al.lawyer_id=?",
        )
        .get(assetId, user.id);
    if (!access)
      return res.status(404).json({
        message:
          "Transfer rules not found for an asset assigned to your account.",
      });
    const rules = db
      .prepare(
        `SELECT ${RULE_FIELDS} FROM transfer_rules tr JOIN assets a ON a.id=tr.asset_id WHERE tr.asset_id=?`,
      )
      .get(assetId);
    if (!rules)
      return res.status(404).json({ message: "Transfer rules not found." });
    res.json({ rules });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not load transfer rules." });
  }
});

router.put("/:assetId", requireRole("owner"), (req, res) => {
  const assetId = Number(req.params.assetId),
    b = req.body || {};
  if (!Number.isSafeInteger(assetId) || assetId <= 0)
    return res.status(400).json({ message: "Invalid asset ID." });
  const defaults = {
    beneficiaryApprovalRequired: true,
    lawyerVerificationRequired: true,
    allBeneficiariesMustApprove: true,
    requireDeathCertificate: false,
    requireIdDocument: false,
    requiresAdminExecution: false,
  };
  for (const key of Object.keys(defaults))
    if (typeof (b[key] === undefined ? defaults[key] : b[key]) !== "boolean")
      return res.status(400).json({ message: `${key} must be true or false.` });
  const cooling = Number(b.coolingOffDays ?? 0);
  if (!Number.isInteger(cooling) || cooling < 0 || cooling > 365)
    return res
      .status(400)
      .json({ message: "Cooling-off days must be an integer from 0 to 365." });
  try {
    const asset = db
      .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
      .get(assetId, req.session.user.id);
    if (!asset) return res.status(404).json({ message: "Asset not found." });
    const values = Object.fromEntries(
      Object.entries(defaults).map(([k, v]) => [
        k,
        b[k] === undefined ? v : b[k],
      ]),
    );
    db.prepare(
      `INSERT INTO transfer_rules(asset_id,beneficiary_approval_required,lawyer_verification_required,all_beneficiaries_must_approve,require_death_certificate,require_id_document,cooling_off_days,requires_admin_execution)
      VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(asset_id) DO UPDATE SET
      beneficiary_approval_required=excluded.beneficiary_approval_required,
      lawyer_verification_required=excluded.lawyer_verification_required,
      all_beneficiaries_must_approve=excluded.all_beneficiaries_must_approve,
      require_death_certificate=excluded.require_death_certificate,
      require_id_document=excluded.require_id_document,
      cooling_off_days=excluded.cooling_off_days,
      requires_admin_execution=excluded.requires_admin_execution`,
    ).run(
      assetId,
      Number(values.beneficiaryApprovalRequired),
      Number(values.lawyerVerificationRequired),
      Number(values.allBeneficiariesMustApprove),
      Number(values.requireDeathCertificate),
      Number(values.requireIdDocument),
      cooling,
      Number(values.requiresAdminExecution),
    );
    db.prepare(
      "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
    ).run(
      req.session.user.id,
      "TRANSFER_RULES_UPDATED",
      `Updated transfer rules for asset ${assetId}`,
      assetId,
    );
    res.json({ message: "Transfer rules saved successfully." });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Could not save transfer rules." });
  }
});
module.exports = router;
