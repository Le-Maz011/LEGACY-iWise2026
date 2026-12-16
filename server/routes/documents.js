// This router handles documents: list them, upload private files, add metadata records, review, download and delete.
const express = require("express"); // Web server framework. It gives us Router().
const fs = require("node:fs"); // Read and write files on the server disk.
const path = require("node:path"); // Build file paths that work on every operating system.
const crypto = require("node:crypto"); // Makes random file names (randomUUID).
const db = require("../database/database"); // The shared SQLite database connection.
const { requireAuth, requireRole } = require("../middleware/auth"); // Guards for login and role checks.

const router = express.Router(); // A small Express app that holds only the /api/documents routes.
// Folder for private uploaded files. It is outside /public, so the web server never serves it directly.
const privateDocumentDirectory =
  process.env.LEGACY_PRIVATE_DOCUMENTS_PATH || // Use the path from the environment when it is set.
  path.join(__dirname, "../private-documents"); // Default: a folder next to the server folder.
fs.mkdirSync(privateDocumentDirectory, { recursive: true }); // Create the folder if it does not exist yet.
const MAX_FILE_BYTES = 5 * 1024 * 1024; // Largest allowed file: 5 MB.
const ALLOWED = new Set(["application/pdf", "image/jpeg", "image/png"]); // Allowed file types.
// Allowed document labels. They are checked against the fixed list.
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

// canSeeDocument: returns true when this user is allowed to see this document.
function canSeeDocument(doc, user) {
  if (user.role === "admin") return true; // Admin sees every document.
  // The uploader and the owner of the document row can always see it.
  if (doc.owner_id === user.id || doc.uploaded_by === user.id) return true;
  if (!doc.asset_id) return false; // No asset link and not owner/uploader: no access.
  if (user.role === "owner")
    // Owner can see documents linked to one of his own assets.
    return !!db
      .prepare("SELECT 1 FROM assets WHERE id=? AND owner_id=?")
      .get(doc.asset_id, user.id);
  if (user.role === "beneficiary")
    // Beneficiary can see documents of assets that give him a share.
    return !!db
      .prepare(
        "SELECT 1 FROM asset_beneficiaries WHERE asset_id=? AND beneficiary_id=?",
      )
      .get(doc.asset_id, user.id);
  if (user.role === "lawyer")
    // Lawyer can see documents of assets assigned to him.
    return !!db
      .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
      .get(doc.asset_id, user.id);
  return false; // Any other role: no access.
}
// این تابع بخش مربوط به «audit» را مدیریت می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// audit: write one row to the audit log. assetId is optional.
function audit(user, action, details, assetId = null) {
  db.prepare(
    "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
  ).run(user.id, action, details || "", assetId); // Empty text when details is missing.
}
// این تابع نام فایل را برای استفاده امن آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.
// safeName: keep only the last part of a path and replace unsafe characters with "_".
function safeName(name) {
  return (
    path
      .basename(String(name || "document")) // Remove any folder part like "../".
      .replace(/[^a-zA-Z0-9._-]/g, "_") // Keep letters, digits, dot, underscore and dash.
      .slice(0, 120) || "document" // Limit the length. Use "document" when the result is empty.
  );
}

// GET /api/documents -> documents that the logged-in user is allowed to see.
router.get("/", requireAuth, (req, res) => {
  try {
    const user = req.session.user; // The logged-in user from the session.
    let docs;
    if (user.role === "admin")
      // Admin sees every document.
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by ORDER BY d.created_at DESC`,
        )
        .all();
    else if (user.role === "owner")
      // Owner sees his own uploads and documents of his own assets.
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.owner_id=? OR d.asset_id IN(SELECT id FROM assets WHERE owner_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id); // Both ? placeholders get the owner id.
    else if (user.role === "beneficiary")
      // Beneficiary sees his own uploads and documents of shared assets.
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.uploaded_by=? OR d.asset_id IN(SELECT asset_id FROM asset_beneficiaries WHERE beneficiary_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id); // Both ? placeholders get the beneficiary id.
    else
      // Lawyer sees his own uploads and documents of assigned assets.
      docs = db
        .prepare(
          `SELECT d.*,a.name AS asset_name,u.full_name AS verifier_name FROM documents d LEFT JOIN assets a ON a.id=d.asset_id LEFT JOIN users u ON u.id=d.verified_by WHERE d.uploaded_by=? OR d.asset_id IN(SELECT asset_id FROM asset_lawyers WHERE lawyer_id=?) ORDER BY d.created_at DESC`,
        )
        .all(user.id, user.id); // Both ? placeholders get the lawyer id.
    res.json({ success: true, documents: docs }); // Send the list to the page.
  } catch (error) {
    // Any database error is written to the server log and sent as HTTP 500.
    console.error("Documents load error:", error);
    res
      .status(500)
      .json({ success: false, message: "Could not load documents." });
  }
});

// Actual private file upload. Binary content is sent as base64 JSON; files never enter /public.
// Only logged-in users reach this handler. The role and the link to an asset or request are checked below.
router.post("/upload", requireAuth, (req, res) => {
  const user = req.session.user; // The logged-in user from the session.
  const title = String(req.body.title || "").trim(); // Clean title text.
  const documentType = String(req.body.documentType || "Supporting").trim(); // Label, default "Supporting".
  // Reject labels that are not in the fixed list.
  if (!DOCUMENT_TYPES.has(documentType))
    return res
      .status(400)
      .json({ success: false, message: "Choose a supported document type." });
  const description = String(req.body.description || "").trim(); // Optional description.
  const assetId = req.body.assetId ? Number(req.body.assetId) : null; // Optional asset id.
  const requestId = req.body.requestId ? Number(req.body.requestId) : null; // Optional request id.
  const mimeType = String(req.body.mimeType || ""); // Declared file type.
  const originalFilename = safeName(req.body.filename); // Safe file name for display and download.
  const encoded = String(req.body.dataBase64 || ""); // File content as base64 text.
  // The title must exist and be at most 120 characters.
  if (!title || title.length > 120)
    return res.status(400).json({
      success: false,
      message: "Enter a document title (max 120 characters).",
    });
  // The declared type must be one of the allowed types.
  if (!ALLOWED.has(mimeType))
    return res.status(415).json({
      success: false,
      message: "Only PDF, JPEG and PNG files are accepted.",
    });
  // Base64 needs about 4 characters for every 3 bytes. Reject empty or too long text early.
  if (!encoded || encoded.length > Math.ceil((MAX_FILE_BYTES * 4) / 3) + 8)
    return res.status(413).json({
      success: false,
      message: "File is empty or exceeds the 5 MB limit.",
    });
  const buffer = Buffer.from(encoded, "base64"); // Decode the base64 text into bytes.
  // Check the real size of the decoded bytes.
  if (!buffer.length || buffer.length > MAX_FILE_BYTES)
    return res.status(413).json({
      success: false,
      message: "File is empty or exceeds the 5 MB limit.",
    });
  // Check the first bytes of the file. This stops a .exe or text file with a fake type name.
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
  let asset = null; // Set below when the document belongs to an asset.
  // Case 1: the document belongs to a transfer request.
  if (requestId) {
    // Read the request with its asset and owner. JOIN adds the asset row.
    const reqRow = db
      .prepare(
        "SELECT r.asset_id,r.beneficiary_id,a.owner_id FROM requests r JOIN assets a ON a.id=r.asset_id WHERE r.id=?",
      )
      .get(requestId);
    if (!reqRow)
      // Unknown request id.
      return res
        .status(404)
        .json({ success: false, message: "Request not found." });
    // The owner of the asset, the requester, or a co-beneficiary of the asset may upload.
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
    // A given asset id must match the asset of the request.
    assetId && Number(assetId) !== Number(reqRow.asset_id) && (asset = null);
    if (assetId && Number(assetId) !== Number(reqRow.asset_id))
      return res.status(400).json({
        success: false,
        message: "Document asset does not match the request.",
      });
    asset = { id: reqRow.asset_id }; // Use the asset of the request.
  } else if (assetId) {
    // Case 2: the document belongs to an asset. Only the owner of that asset may upload.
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
    // Case 3: no asset and no request. Only an owner may add a general document.
    return res.status(400).json({
      success: false,
      message: "Choose an asset or attach this document to a request.",
    });

  // Random stored name plus the same file extension. The user never controls this name.
  const storedFilename =
    crypto.randomUUID() + path.extname(originalFilename).toLowerCase();
  try {
    // Save the file to the private folder. "wx" fails if the file exists. Mode 600 = only the server user can read it.
    fs.writeFileSync(
      path.join(privateDocumentDirectory, storedFilename),
      buffer,
      { flag: "wx", mode: 0o600 },
    );
    // Save the document record. owner_id is the asset owner, or the uploader when there is no asset.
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
    // Write the action to the audit log.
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
    // If the database save failed, remove the file that was just written.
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
// This route stores only a link or a description; it does not store a file. Only an owner can use it.
router.post("/", requireRole("owner"), (req, res) => {
  const title = String(req.body.title || "").trim(), // Clean title text.
    assetId = req.body.assetId ? Number(req.body.assetId) : null; // Optional asset id.
  const documentType = String(req.body.documentType || "Other").trim(); // Label, default "Other".
  // Reject labels that are not in the fixed list.
  if (!DOCUMENT_TYPES.has(documentType))
    return res
      .status(400)
      .json({ success: false, message: "Choose a supported document type." });
  const description = String(req.body.description || "").trim(); // Optional description.
  const referenceUrl = String(req.body.referenceUrl || "").trim(); // Optional outside link.
  // The title must exist and be at most 120 characters.
  if (!title || title.length > 120)
    return res.status(400).json({
      success: false,
      message: "Enter a title of up to 120 characters.",
    });
  // When an asset is given, it must be a valid id and belong to the logged-in owner.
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
  // The link, when given, must be a valid http or https URL.
  if (referenceUrl) {
    try {
      const u = new URL(referenceUrl); // Throws when the text is not a valid URL.
      if (!["http:", "https:"].includes(u.protocol)) throw new Error(); // Other protocols are not allowed.
    } catch {
      return res.status(400).json({
        success: false,
        message: "Enter a valid HTTP or HTTPS document link.",
      });
    }
  }
  try {
    // Insert the metadata row. reference_url is text, not a file.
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
    // Write the action to the audit log.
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
// The owner cannot review when the request rule requires lawyer verification.
router.patch("/:documentId/review", requireAuth, (req, res) => {
  const id = Number(req.params.documentId), // Document id from the URL.
    note = String(req.body.note || "").trim(), // Optional review note.
    user = req.session.user; // The logged-in user from the session.
  // Bad id or a note longer than 1000 characters.
  if (!Number.isSafeInteger(id) || id <= 0 || note.length > 1000)
    return res
      .status(400)
      .json({ success: false, message: "Invalid document or review note." });
  // Read the document and the owner of its asset. LEFT JOIN keeps documents with no asset.
  const doc = db
    .prepare(
      "SELECT d.*,a.owner_id FROM documents d LEFT JOIN assets a ON a.id=d.asset_id WHERE d.id=?",
    )
    .get(id);
  // The document must exist and must be linked to an asset.
  if (!doc || !doc.asset_id)
    return res
      .status(404)
      .json({ success: false, message: "Document not found." });
  // If the document belongs to a request, read the rule that applied when the request was made.
  const requestRule = doc.request_id
    ? db
        .prepare(
          `SELECT r.rule_snapshot, COALESCE(tr.lawyer_verification_required,1) AS lawyer_verification_required
        FROM requests r LEFT JOIN transfer_rules tr ON tr.asset_id=r.asset_id WHERE r.id=?`,
        )
        .get(doc.request_id)
    : null;
  // Start with the current rule value, or true when there is no request rule.
  let lawyerRequired = !!(
    requestRule && requestRule.lawyer_verification_required
  );
  // The saved snapshot wins when it has the field, so later rule edits do not change old requests.
  if (requestRule && requestRule.rule_snapshot) {
    try {
      const snapshot = JSON.parse(requestRule.rule_snapshot); // Read the saved JSON text.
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
  // True when the user is a lawyer assigned to the asset of this document.
  const assignedLawyer =
    user.role === "lawyer" &&
    !!db
      .prepare("SELECT 1 FROM asset_lawyers WHERE asset_id=? AND lawyer_id=?")
      .get(doc.asset_id, user.id);
  // Allowed: the assigned lawyer, or the asset owner when lawyer verification is not required.
  const allowed =
    assignedLawyer ||
    (user.role === "owner" && doc.owner_id === user.id && !lawyerRequired);
  if (!allowed)
    return res.status(403).json({
      success: false,
      message:
        "Only the asset owner or assigned lawyer may review this document.",
    });
  // Save who reviewed the document, when, and the note.
  db.prepare(
    "UPDATE documents SET verified_by=?,verified_at=CURRENT_TIMESTAMP,verification_note=? WHERE id=?",
  ).run(user.id, note || null, id);
  // Write the action to the audit log. asset_id lets the owner see this event.
  audit(
    user,
    "DOCUMENT_REVIEWED",
    `Reviewed document ${id}: ${doc.title}`,
    doc.asset_id,
  );
  res.json({ success: true, message: "Document marked as reviewed." });
});

// GET /api/documents/:documentId/download -> send the stored private file to an allowed user.
router.get("/:documentId/download", requireAuth, (req, res) => {
  const id = Number(req.params.documentId), // Document id from the URL.
    user = req.session.user; // The logged-in user from the session.
  // Bad id: answer HTTP 400.
  if (!Number.isSafeInteger(id) || id <= 0)
    return res.status(400).json({ message: "Invalid document ID." });
  const doc = db.prepare("SELECT * FROM documents WHERE id=?").get(id);
  // Missing document or no access: answer 404 so the page does not reveal the document.
  if (!doc || !canSeeDocument(doc, user))
    return res.status(404).json({ message: "Document not found." });
  // Metadata-only records have no file on disk.
  if (!doc.stored_filename)
    return res
      .status(404)
      .json({ message: "This record has no uploaded file." });
  // basename() stops any ".." path trick from the stored name.
  const filePath = path.join(
    privateDocumentDirectory,
    path.basename(doc.stored_filename),
  );
  // The record exists but the file is gone from the folder.
  if (!fs.existsSync(filePath))
    return res.status(404).json({ message: "Stored file is missing." });
  res.setHeader("Content-Type", doc.mime_type || "application/octet-stream"); // Browser file type.
  // Always download as an attachment. The safe name is used in the download dialog.
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${safeName(doc.original_filename)}"`,
  );
  res.setHeader("X-Content-Type-Options", "nosniff"); // Stop the browser from guessing another type.
  fs.createReadStream(filePath).pipe(res); // Stream the file to the response.
});

// DELETE /api/documents/:documentId -> owner deletes his own document record and file.
router.delete("/:documentId", requireRole("owner"), (req, res) => {
  const id = Number(req.params.documentId), // Document id from the URL.
    user = req.session.user; // The logged-in user from the session.
  // Read only a document that belongs to this owner.
  const doc = db
    .prepare("SELECT * FROM documents WHERE id=? AND owner_id=?")
    .get(id, user.id);
  if (!doc)
    return res
      .status(404)
      .json({ success: false, message: "Document not found." });
  try {
    db.prepare("DELETE FROM documents WHERE id=?").run(id); // Remove the record.
    // Remove the stored file too, when this record has one.
    if (doc.stored_filename) {
      try {
        fs.unlinkSync(
          path.join(
            privateDocumentDirectory,
            path.basename(doc.stored_filename),
          ),
        );
      } catch (_) {} // A missing file is not an error here.
    }
    // Write the action to the audit log.
    audit(user, "DOCUMENT_DELETED", `Deleted document record: ${doc.title}`);
    res.json({ success: true, message: "Document deleted." });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ success: false, message: "Could not delete document." });
  }
});

module.exports = router; // Export the router so server.js can mount it.
