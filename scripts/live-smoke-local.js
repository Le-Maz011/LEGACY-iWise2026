const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");
const bcrypt = require("bcryptjs");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

(async () => {
  const root = path.resolve(__dirname, "..");
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "legacy-live-"));
  const dbPath = path.join(tempDir, "legacy.db");
  const port = 3191;
  const server = spawn(process.execPath, ["server/server.js"], {
    cwd: root,
    env: {
      ...process.env,
      PORT: String(port),
      LEGACY_DB_PATH: dbPath,
      LEGACY_PRIVATE_DOCUMENTS_PATH: path.join(tempDir, "private-documents"),
      SESSION_SECRET: "live-regression-test-secret-0123456789",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let serverOutput = "";
  server.stdout.on("data", (chunk) => (serverOutput += chunk.toString()));
  server.stderr.on("data", (chunk) => (serverOutput += chunk.toString()));
  const base = `http://127.0.0.1:${port}`;
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function waitServer() {
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`${base}/api/status`);
        if (r.ok) return;
      } catch {}
      await sleep(200);
    }
    throw new Error(`Server did not start: ${serverOutput}`);
  }
  function cookieOf(response) {
    const value = response.headers.get("set-cookie") || "";
    const match = value.match(/connect\.sid=[^;]+/);
    assert.ok(match, `Missing session cookie: ${value}`);
    return match[0];
  }
  async function request(url, { method = "GET", cookie, body } = {}) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(`${base}${url}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      redirect: "manual",
    });
    let data = {};
    try {
      data = await response.json();
    } catch {}
    const setCookie = response.headers.get("set-cookie") || "";
    const nextCookie =
      /connect\.sid=[^;]+/.test(setCookie) && !/connect\.sid=;/.test(setCookie)
        ? cookieOf(response)
        : cookie;
    return { response, data, cookie: nextCookie };
  }
  try {
    await waitServer();
    const register = await request("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Smoke Owner",
        email: "owner@smoke.test",
        password: "smoke-password-123",
      },
    });
    assert.equal(register.response.status, 201, JSON.stringify(register.data));
    const ownerCookie = register.cookie;
    const protectedOwnerPage = await request("/create-transfer-rule.html", {
      cookie: ownerCookie,
    });
    assert.equal(
      protectedOwnerPage.response.status,
      200,
      "Owner should be allowed to open the protected transfer-rule page",
    );

    const adminHash = await bcrypt.hash("smoke-admin-password-123", 10);
    const lawyerHash = await bcrypt.hash("smoke-lawyer-password-123", 10);
    const db = new DatabaseSync(dbPath);
    const adminId = Number(
      db
        .prepare(
          "INSERT INTO users(full_name,email,password_hash,role) VALUES(?,?,?,'admin')",
        )
        .run("Smoke Admin", "admin@smoke.test", adminHash).lastInsertRowid,
    );
    const lawyerId = Number(
      db
        .prepare(
          "INSERT INTO users(full_name,email,password_hash,role) VALUES(?,?,?,'lawyer')",
        )
        .run("Smoke Lawyer", "lawyer@smoke.test", lawyerHash).lastInsertRowid,
    );
    db.close();

    async function addBeneficiary(name, email) {
      const made = await request("/api/beneficiaries", {
        method: "POST",
        cookie: ownerCookie,
        body: { fullName: name, email },
      });
      assert.equal(made.response.status, 201, JSON.stringify(made.data));
      const activation = await request("/api/beneficiaries/activate", {
        method: "POST",
        body: {
          token: made.data.activationToken,
          password: "beneficiary-password-123",
        },
      });
      assert.equal(
        activation.response.status,
        200,
        JSON.stringify(activation.data),
      );
      const login = await request("/api/auth/login", {
        method: "POST",
        body: { email, password: "beneficiary-password-123" },
      });
      assert.equal(login.response.status, 200, JSON.stringify(login.data));
      return { id: made.data.beneficiaryId, cookie: login.cookie };
    }
    const beneficiaries = [];
    for (let i = 1; i <= 6; i++)
      beneficiaries.push(
        await addBeneficiary(`Beneficiary ${i}`, `beneficiary${i}@smoke.test`),
      );

    const createAsset = async (name) => {
      const result = await request("/api/assets", {
        method: "POST",
        cookie: ownerCookie,
        body: { name, assetType: "Real Estate", estimatedValue: 1000000 },
      });
      assert.equal(result.response.status, 201, JSON.stringify(result.data));
      return result.data.assetId;
    };
    const shareAsset = await createAsset("Share Precision Asset");
    for (const [i, share] of [0.07, 0.29, 1.1, 1.15].entries()) {
      const result = await request(`/api/assets/${shareAsset}/beneficiaries`, {
        method: "POST",
        cookie: ownerCookie,
        body: { beneficiaryId: beneficiaries[i].id, sharePercentage: share },
      });
      assert.equal(
        result.response.status,
        201,
        `Share ${share} rejected: ${JSON.stringify(result.data)}`,
      );
    }
    const shareUpdate = await request(
      `/api/assets/${shareAsset}/beneficiaries/${beneficiaries[0].id}`,
      {
        method: "PATCH",
        cookie: ownerCookie,
        body: { sharePercentage: "0.29" },
      },
    );
    assert.equal(
      shareUpdate.response.status,
      200,
      `Share update rejected: ${JSON.stringify(shareUpdate.data)}`,
    );
    const nearFullAsset = await createAsset("Exact Share Cap Asset");
    let result = await request(`/api/assets/${nearFullAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[4].id, sharePercentage: "0.07" },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    result = await request(`/api/assets/${nearFullAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[5].id, sharePercentage: "99.93" },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    result = await request(`/api/assets/${nearFullAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[3].id, sharePercentage: "0.01" },
    });
    assert.equal(
      result.response.status,
      400,
      "100% allocation cap was not enforced",
    );

    const gatedAsset = await createAsset("Admin Gate Asset");
    result = await request(`/api/assets/${gatedAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[0].id, sharePercentage: 0.07 },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    result = await request(`/api/transfer-rules/${gatedAsset}`, {
      method: "PUT",
      cookie: ownerCookie,
      body: {
        beneficiaryApprovalRequired: false,
        lawyerVerificationRequired: false,
        allBeneficiariesMustApprove: true,
        requireDeathCertificate: false,
        requireIdDocument: false,
        coolingOffDays: 0,
        requiresAdminExecution: true,
      },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    result = await request("/api/requests", {
      method: "POST",
      cookie: beneficiaries[0].cookie,
      body: {
        assetId: gatedAsset,
        message: "Please process my assigned inheritance share.",
      },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    const requestId = result.data.requestId;
    // Rule edits after submission must not rewrite this request's original conditions.
    result = await request(`/api/transfer-rules/${gatedAsset}`, {
      method: "PUT",
      cookie: ownerCookie,
      body: {
        beneficiaryApprovalRequired: false,
        lawyerVerificationRequired: false,
        allBeneficiariesMustApprove: true,
        requireDeathCertificate: false,
        requireIdDocument: false,
        coolingOffDays: 0,
        requiresAdminExecution: false,
      },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    result = await request(`/api/requests/${requestId}/review`, {
      method: "PATCH",
      cookie: ownerCookie,
      body: { action: "Under Review", note: "Starting review" },
    });
    assert.equal(
      result.response.status,
      200,
      JSON.stringify(result.data) + "\n" + serverOutput,
    );
    result = await request(`/api/requests/${requestId}/review`, {
      method: "PATCH",
      cookie: ownerCookie,
      body: { action: "Approved", note: "Approved" },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    result = await request(`/api/requests/${requestId}/execute`, {
      method: "PATCH",
      cookie: ownerCookie,
      body: {},
    });
    assert.equal(
      result.response.status,
      409,
      "Owner bypassed required administrator approval",
    );
    const adminLogin = await request("/api/auth/login", {
      method: "POST",
      body: { email: "admin@smoke.test", password: "smoke-admin-password-123" },
    });
    assert.equal(
      adminLogin.response.status,
      200,
      JSON.stringify(adminLogin.data),
    );
    result = await request(`/api/requests/${requestId}/admin-approve`, {
      method: "PATCH",
      cookie: adminLogin.cookie,
      body: { note: "Independent admin approval" },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    result = await request(`/api/requests/${requestId}/execute`, {
      method: "PATCH",
      cookie: ownerCookie,
      body: {},
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    assert.equal(
      result.data.transfer.sharePercentage,
      0.07,
      "Executed share amount lost decimal precision",
    );

    const noLawyerAsset = await createAsset("Missing Lawyer Asset");
    result = await request(`/api/assets/${noLawyerAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[1].id, sharePercentage: 100 },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    result = await request("/api/requests", {
      method: "POST",
      cookie: beneficiaries[1].cookie,
      body: {
        assetId: noLawyerAsset,
        message: "Please process this transfer request.",
      },
    });
    assert.equal(
      result.response.status,
      409,
      "Request was accepted without a required assigned lawyer",
    );

    const lawyerAsset = await createAsset("Lawyer Document Review Asset");
    result = await request(`/api/assets/${lawyerAsset}/beneficiaries`, {
      method: "POST",
      cookie: ownerCookie,
      body: { beneficiaryId: beneficiaries[2].id, sharePercentage: 100 },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    const assign = new DatabaseSync(dbPath);
    assign
      .prepare("INSERT INTO asset_lawyers(asset_id,lawyer_id) VALUES(?,?)")
      .run(lawyerAsset, lawyerId);
    assign.close();
    result = await request("/api/requests", {
      method: "POST",
      cookie: beneficiaries[2].cookie,
      body: {
        assetId: lawyerAsset,
        message: "Please process this transfer request.",
      },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    const lawyerRequestId = result.data.requestId;
    result = await request(`/api/transfer-rules/${lawyerAsset}`, {
      method: "PUT",
      cookie: ownerCookie,
      body: {
        beneficiaryApprovalRequired: true,
        lawyerVerificationRequired: false,
        allBeneficiariesMustApprove: true,
        requireDeathCertificate: false,
        requireIdDocument: false,
        coolingOffDays: 0,
        requiresAdminExecution: false,
      },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    const pdf = Buffer.from("%PDF-1.4\n% smoke test\n").toString("base64");
    result = await request("/api/documents/upload", {
      method: "POST",
      cookie: ownerCookie,
      body: {
        title: "Death certificate",
        documentType: "Death Certificate",
        assetId: lawyerAsset,
        requestId: lawyerRequestId,
        mimeType: "application/pdf",
        filename: "death.pdf",
        dataBase64: pdf,
      },
    });
    assert.equal(result.response.status, 201, JSON.stringify(result.data));
    const docId = result.data.documentId;
    const invalidDoc = await request("/api/documents/upload", {
      method: "POST",
      cookie: ownerCookie,
      body: {
        title: "Typo type",
        documentType: "Death Certifcate",
        assetId: lawyerAsset,
        requestId: lawyerRequestId,
        mimeType: "application/pdf",
        filename: "typo.pdf",
        dataBase64: pdf,
      },
    });
    assert.equal(
      invalidDoc.response.status,
      400,
      "Unrecognized document type was accepted",
    );
    result = await request(`/api/documents/${docId}/review`, {
      method: "PATCH",
      cookie: ownerCookie,
      body: { note: "Owner must not verify this" },
    });
    assert.equal(
      result.response.status,
      403,
      "Owner was able to review a document requiring lawyer verification",
    );
    const lawyerLogin = await request("/api/auth/login", {
      method: "POST",
      body: {
        email: "lawyer@smoke.test",
        password: "smoke-lawyer-password-123",
      },
    });
    assert.equal(
      lawyerLogin.response.status,
      200,
      JSON.stringify(lawyerLogin.data),
    );
    result = await request(`/api/documents/${docId}/review`, {
      method: "PATCH",
      cookie: lawyerLogin.cookie,
      body: { note: "Reviewed by assigned lawyer" },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));

    // A lawyer shared by two owners must not leak the second owner's audit events.
    const ownerB = await request("/api/auth/register", {
      method: "POST",
      body: {
        fullName: "Second Owner",
        email: "ownerb@smoke.test",
        password: "second-owner-password-123",
      },
    });
    assert.equal(ownerB.response.status, 201, JSON.stringify(ownerB.data));
    const ownerBAsset = await request("/api/assets", {
      method: "POST",
      cookie: ownerB.cookie,
      body: {
        name: "Private Owner B Asset",
        assetType: "Property",
        estimatedValue: 500000,
      },
    });
    assert.equal(
      ownerBAsset.response.status,
      201,
      JSON.stringify(ownerBAsset.data),
    );
    const auditDb = new DatabaseSync(dbPath);
    auditDb
      .prepare("INSERT INTO asset_lawyers(asset_id,lawyer_id) VALUES(?,?)")
      .run(ownerBAsset.data.assetId, lawyerId);
    auditDb
      .prepare(
        "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
      )
      .run(
        lawyerId,
        "PRIVATE_OTHER_OWNER_EVENT",
        "PRIVATE OTHER OWNER DETAIL",
        ownerBAsset.data.assetId,
      );
    auditDb
      .prepare(
        "INSERT INTO audit_logs(user_id,action,details,asset_id) VALUES(?,?,?,?)",
      )
      .run(lawyerId, "OWN_OWNER_EVENT", "OWN OWNER DETAIL", lawyerAsset);
    auditDb.close();
    const ownerAudit = await request("/api/audit", { cookie: ownerCookie });
    assert.ok(
      ownerAudit.data.logs.some((log) => log.details === "OWN OWNER DETAIL"),
      "Owner did not see audit event for their own asset",
    );
    assert.ok(
      !ownerAudit.data.logs.some(
        (log) => log.details === "PRIVATE OTHER OWNER DETAIL",
      ),
      "Owner saw audit event from another owner asset",
    );

    // Expired invitation is still visible and can be reissued.
    const expiredInvite = await request("/api/beneficiaries", {
      method: "POST",
      cookie: ownerCookie,
      body: { fullName: "Pending Person", email: "pending@smoke.test" },
    });
    assert.equal(
      expiredInvite.response.status,
      201,
      JSON.stringify(expiredInvite.data),
    );
    const expireDb = new DatabaseSync(dbPath);
    expireDb
      .prepare(
        "UPDATE beneficiary_invitations SET expires_at=datetime('now','-1 day') WHERE beneficiary_id=?",
      )
      .run(expiredInvite.data.beneficiaryId);
    expireDb.close();
    const list = await request("/api/beneficiaries", { cookie: ownerCookie });
    assert.ok(
      list.data.beneficiaries.some(
        (b) =>
          b.id === expiredInvite.data.beneficiaryId && b.invitation_expires_at,
      ),
      "Pending invitation missing from owner list",
    );
    result = await request(
      `/api/beneficiaries/${expiredInvite.data.beneficiaryId}/resend-invitation`,
      { method: "POST", cookie: ownerCookie, body: {} },
    );
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    const reactivated = await request("/api/beneficiaries/activate", {
      method: "POST",
      body: {
        token: result.data.activationToken,
        password: "new-beneficiary-password-123",
      },
    });
    assert.equal(
      reactivated.response.status,
      200,
      JSON.stringify(reactivated.data),
    );

    // Password change invalidates another previously authenticated session, but keeps current one alive.
    const loginA = await request("/api/auth/login", {
      method: "POST",
      body: { email: "owner@smoke.test", password: "smoke-password-123" },
    });
    const loginB = await request("/api/auth/login", {
      method: "POST",
      body: { email: "owner@smoke.test", password: "smoke-password-123" },
    });
    assert.equal(loginA.response.status, 200);
    assert.equal(loginB.response.status, 200);
    result = await request("/api/auth/change-password", {
      method: "POST",
      cookie: loginA.cookie,
      body: {
        currentPassword: "smoke-password-123",
        newPassword: "smoke-password-456",
        confirmPassword: "smoke-password-456",
      },
    });
    assert.equal(result.response.status, 200, JSON.stringify(result.data));
    const stale = await request("/api/auth/profile", { cookie: loginB.cookie });
    assert.equal(
      stale.response.status,
      401,
      "Password change did not invalidate the other session",
    );
    const staleRoleAction = await request("/api/assets", {
      method: "POST",
      cookie: loginB.cookie,
      body: {
        name: "Should Not Be Created",
        assetType: "Property",
        estimatedValue: 1,
      },
    });
    assert.equal(
      staleRoleAction.response.status,
      401,
      "Stale session could still call a role-protected route",
    );
    const current = await request("/api/auth/profile", {
      cookie: result.cookie,
    });
    assert.equal(
      current.response.status,
      200,
      `Current session was not retained after password change: ${JSON.stringify(current.data)} cookie=${loginA.cookie} updated=${result.cookie}`,
    );

    console.log(
      "Live LEGACY API smoke tests passed: registration, share decimals/cap, admin execution gate, missing-lawyer prevention, lawyer-only document review, invitation reissue, session revocation, and protected page access.",
    );
  } finally {
    server.kill("SIGTERM");
    await sleep(250);
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
