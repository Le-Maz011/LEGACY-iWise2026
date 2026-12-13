const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const db = require("../database/database");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();
const privateDocumentDirectory =
  process.env.LEGACY_PRIVATE_DOCUMENTS_PATH ||
  path.join(__dirname, "../private-documents");
fs.mkdirSync(privateDocumentDirectory, { recursive: true });
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["application/pdf", "image/jpeg", "image/png"]);
const DOCUMENT_TYPES = new Set([
  "Supporting",
  "Death Certificate",
  "Identity",
  "Property",
  "Financial",
  "Legal",
  "Insurance",
  "Other",
]);

// این تابع بررسی می‌کند کاربر اجازه دیدن این مدرک را دارد یا نه؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function canSeeDocument(doc, user) {
  if (user.role === "admin") return true;
  if (doc.owner_id === user.id || doc.uploaded_by === user.id) return true;
  if (!doc.asset_id) return false;
  if (user.role === "owner")
    return !!db
      .prepare("SELECT 1 FROM assets WHERE id=? AND owner_id=?")
      .get(doc.asset_id, user.id);
  if (user.role === "beneficiary")
    return !!db
      .prepare(
        "SELECT 1 FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?",
      )
      .get(doc.asset_id, user.id);
  if (user.role === "lawyer")
    return !!db
      .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
      .get(doc.asset_id, user.id);
  return false;
}
// این تابع بخش مربوط به «audit» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function audit(user, action, details, assetId = null) {
  db.prepare(
    "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
  ).run(user.id, action, details || "", assetId);
}
// این تابع نام فایل را برای استفاده امن آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
function safeName(name) {
  return (
    path
      .basename(String(name || "document"))
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120) || "document"
  );
}

router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user;
    let docs;
    if (user.role === "admin")
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by ORDER BY d.created_at DESC`,
        )
        .all();
    else if (user.role === "owner")
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.owner_id=? OR d.asset_id IN(SELECT id FROM assets WHERE owner_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id);
    else if (user.role === "beneficiary")
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.uploaded_by=? OR d.asset_id IN(SELECT asset_id FROM asset_beneficiaries WHERE beneficiary_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id);
    else
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.uploaded_by=? OR d.asset_id IN(SELECT asset_id FROM asset_lawyers WHERE lawyer_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id);
    res.json({ success: true, documents: docs });
  } catch (error) {
    console.error("Documents load error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not load documents." });
  }
});

// Actual private file upload. Binary content is sent as base64 JSON; files never enter /public.
router.post("/upload", requireAuth, (req, res) => {
  const user = req.session.user;
  const title = String(req.body.title || "").trim();
  const documentType = String(req.body.documentType || "Supporting").trim();
  if (!DOCUMENT_TYPES.has(documentType))
    return res
      .status(400)
      .json({ success: false, message: "Choose a supported document type." });
  const description = String(req.body.description || "").trim();
  const assetId = req.body.assetId ? Number(req.body.assetId) : null;
  const requestId = req.body.requestId ? Number(req.body.requestId) : null;
  const mimeType = String(req.body.mimeType || "");
  const originalFilename = safeName(req.body.filename);
  const encoded = String(req.body.dataBase64 || "");
  if (!title || title.length > 120)
    return res.status(400).json({
      success: false,
      message: "Enter a document title (max 120 characters).",
    });
  if (!ALLOWED.has(mimeType))
    return res.status(415).json({
      success: false,
      message: "Only PDF, JPEG and PNG files are accepted.",
    });
  if (!encoded || encoded.length > Math.ceil((MAX_FILE_BYTES * 4) / 3) + 8)
    return res.status(413).json({
      success: false,
      message: "File is empty or exceeds the 5 MB limit.",
    });
  const buffer = Buffer.from(encoded, "base64");
  if (!buffer.length || buffer.length > MAX_FILE_BYTES)
    return res.status(413).json({
      success: false,
      message: "File is empty or exceeds the 5 MB limit.",
    });
  const signatureOk =
    (mimeType === "application/pdf" &&
      buffer.subarray(0, 5).toString() === "%PDF-") ||
    (mimeType === "image/jpeg" && buffer[0] === 0xff && buffer[1] === 0xd8) ||
    (mimeType === "image/png" &&
      buffer
        .subarray(0, 8)
        .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  if (!signatureOk)
    return res.status(400).json({
      success: false,
      message: "The file content does not match its declared type.",
    });
  let asset = null;
  if (requestId) {
    const reqRow = db
      .prepare(
        "SELECT r.asset_id,r.beneficiary_id,a.owner_id FROM requests r JOIN assets a ON a.id=r.asset_id WHERE r.id=?",
      )
      .get(requestId);
    if (!reqRow)
      return res
        .status(404)
        .json({ success: false, message: "Request not found." });
    const permitted =
      (user.role === "owner" && reqRow.owner_id === user.id) ||
      (user.role === "beneficiary" &&
        (reqRow.beneficiary_id === user.id ||
          !!db
            .prepare(
              "SELECT 1 FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?",
            )
            .get(reqRow.asset_id, user.id)));
    if (!permitted)
      return res.status(403).json({
        success: false,
        message: "You cannot upload documents for this request.",
      });
    assetId && Number(assetId) !== Number(reqRow.asset_id) && (asset = null);
    if (assetId && Number(assetId) !== Number(reqRow.asset_id))
      return res.status(400).json({
        success: false,
        message: "Document asset does not match the request.",
      });
    asset = { id: reqRow.asset_id };
  } else if (assetId) {
    if (
      user.role !== "owner" ||
      !db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, user.id)
    )
      return res
        .status(404)
        .json({ success: false, message: "Asset not found." });
    asset = { id: assetId };
  } else if (user.role !== "owner")
    return res.status(400).json({
      success: false,
      message: "Choose an asset or attach this document to a request.",
    });

  const storedFilename =
    crypto.randomUUID() + path.extname(originalFilename).toLowerCase();
  try {
    fs.writeFileSync(
      path.join(privateDocumentDirectory, storedFilename),
      buffer,
      { flag: "wx", mode: 0o600 },
    );
    const result = db
      .prepare(
        `INSERT INTO documents(owner_id,asset_id,request_id,uploaded_by,title,document_type,description,original_filename,stored_filename,mime_type,file_size)
      VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
      )
      .run(
        user.role === "owner"
          ? user.id
          : asset
            ? db.prepare("SELECT owner_id FROM assets WHERE id=?").get(asset.id)
                .owner_id
            : user.id,
        asset ? asset.id : null,
        requestId,
        user.id,
        title,
        documentType,
        description || null,
        originalFilename,
        storedFilename,
        mimeType,
        buffer.length,
      );
    audit(
      user,
      "DOCUMENT_UPLOADED",
      `Uploaded ${title} (${originalFilename})`,
      asset ? asset.id : null,
    );
    res.status(201).json({
      success: true,
      message: "Document uploaded privately.",
      documentId: Number(result.lastInsertRowid),
    });
  } catch (error) {
    try {
      fs.unlinkSync(path.join(privateDocumentDirectory, storedFilename));
    } catch (_) {}
    console.error("Document upload error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not save the document." });
  }
});

// Legacy metadata-only records remain supported.
router.post("/", requireRole("owner"), (req, res) => {
  const title = String(req.body.title || "").trim(),
    assetId = req.body.assetId ? Number(req.body.assetId) : null;
  const documentType = String(req.body.documentType || "Other").trim();
  if (!DOCUMENT_TYPES.has(documentType))
    return res
      .status(400)
      .json({ success: false, message: "Choose a supported document type." });
  const description = String(req.body.description || "").trim();
  const referenceUrl = String(req.body.referenceUrl || "").trim();
  if (!title || title.length > 120)
    return res.status(400).json({
      success: false,
      message: "Enter a title of up to 120 characters.",
    });
  if (
    assetId &&
    (!Number.isSafeInteger(assetId) ||
      !db
        .prepare("SELECT id FROM assets WHERE id=? AND owner_id=?")
        .get(assetId, req.session.user.id))
  )
    return res
      .status(404)
      .json({ success: false, message: "Asset not found." });
  if (referenceUrl) {
    try {
      const u = new URL(referenceUrl);
      if (!["http:", "https:"].includes(u.protocol)) throw new Error();
    } catch {
      return res.status(400).json({
        success: false,
        message: "Enter a valid HTTP or HTTPS document link.",
      });
    }
  }
  try {
    const result = db
      .prepare(
        "INSERT INTO documents(owner_id,asset_id,uploaded_by,title,document_type,description,reference_url) VALUES(?,?,?,?,?,?,?)",
      )
      .run(
        req.session.user.id,
        assetId,
        req.session.user.id,
        title,
        documentType,
        description || null,
        referenceUrl || null,
      );
    audit(
      req.session.user,
      "DOCUMENT_ADDED",
      `Added document record: ${title}`,
    );
    res.status(201).json({
      success: true,
      message: "Document record added.",
      documentId: Number(result.lastInsertRowid),
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Could not add the document." });
  }
});

// Only an assigned lawyer or the asset owner may mark a document as reviewed.
router.patch("/:documentId/review", requireAuth, (req, res) => {
  const id = Number(req.params.documentId),
    note = String(req.body.note || "").trim(),
    user = req.session.user;
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res
      .status(400)
      .json({ success: false, message: "Invalid document or review note." });
  const doc = db
    .prepare(
      "SELECT d.*,a.owner_id FROM documents d LEFT JOIN assets a ON a.id=d.asset_id WHERE d.id=?",
    )
    .get(id);
  if (!doc || !doc.asset_id)
    return res
      .status(404)
      .json({ success: false, message: "Document not found." });
  const requestRule = doc.request_id
    ? db
        .prepare(
          `SELECT r.rule_snapshot, COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required
        FROM requests r LEFT JOIN transfer_rules tr ON tr.asset_id=r.asset_id WHERE r.id=?`,
        )
        .get(doc.request_id)
    : null;
  let lawyerRequired = !!(
    requestRule && requestRule.lawyer_verification_required
  );
  if (requestRule && requestRule.rule_snapshot) {
    try {
      const snapshot = JSON.parse(requestRule.rule_snapshot);
      if (typeof snapshot.lawyer_verification_required === "number")
        lawyerRequired = !!snapshot.lawyer_verification_required;
    } catch (error) {
      console.error(
        "Invalid document request rule snapshot:",
        doc.request_id,
        error,
      );
    }
  }
  const assignedLawyer =
    user.role === "lawyer" &&
    !!db
      .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
      .get(doc.asset_id, user.id);
  const allowed =
    assignedLawyer ||
    (user.role === "owner" && doc.owner_id === user.id && !lawyerRequired);
  if (!allowed)
    return res.status(403).json({
      success: false,
      message:
        "Only the asset owner or assigned lawyer may review this document.",
    });
  db.prepare(
    "UPDATE documents SET verified_by=?,verified_at=CURRENT_TIMESTAMP,verification_note=? WHERE id=?",
  ).run(user.id, note || null, id);
  audit(
    user,
    "DOCUMENT_REVIEWED",
    `Reviewed document ${id}: ${doc.title}`,
    doc.asset_id,
  );
  res.json({ success: true, message: "Document marked as reviewed." });
});

router.get("/:documentId/download", requireAuth, (req, res) => {
  const id = Number(req.params.documentId),
    user = req.session.user;
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid document ID." });
  const doc = db.prepare("SELECT * FROM documents WHERE id=?").get(id);
  if (!doc || !canSeeDocument(doc, user))
    return res.status(404).json({ message: "Document not found." });
  if (!doc.stored_filename)
    return res
      .status(404)
      .json({ message: "This record has no uploaded file." });
  const filePath = path.join(
    privateDocumentDirectory,
    path.basename(doc.stored_filename),
  );
  if (!fs.existsSync(filePath))
    return res.status(404).json({ message: "Stored file is missing." });
  res.setHeader("Content-Type", doc.mime_type || "application/octet-stream");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeName(doc.original_filename)}"`,
  );
  res.setHeader("X-Content-Type-Options", "nosniff");
  fs.createReadStream(filePath).pipe(res);
});

router.delete("/:documentId", requireRole("owner"), (req, res) => {
  const id = Number(req.params.documentId),
    user = req.session.user;
  const doc = db
    .prepare("SELECT * FROM documents WHERE id=? AND owner_id=?")
    .get(id, user.id);
  if (!doc)
    return res
      .status(404)
      .json({ success: false, message: "Document not found." });
  try {
    db.prepare("DELETE FROM documents WHERE id=?").run(id);
    if (doc.stored_filename) {
      try {
        fs.unlinkSync(
          path.join(
            privateDocumentDirectory,
            path.basename(doc.stored_filename),
          ),
        );
      } catch (_) {}
    }
    audit(user, "DOCUMENT_DELETED", `Deleted document record: ${doc.title}`);
    res.json({ success: true, message: "Document deleted." });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Could not delete document." });
  }
});

module.exports = router;
