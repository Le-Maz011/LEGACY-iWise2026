const db = require("./database/database");

const testUsers = [
  { id: 1, email: "you@example.ccom" },
  { id: 2, email: "you@example.com" },
  { id: 3, email: "me@example.com" },
];

const admin = {
  id: 4,
  email: "godazgar.t011@gmail.com",
};

// این تابع مقدارهای جای‌نگهدار را آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

function placeholders(count) {
  return Array(count).fill("?").join(", ");
}

try {
  // Confirm the exact accounts before deleting anything.
  for (const user of testUsers) {
    const found = db
      .prepare("SELECT id, email, role FROM users WHERE id = ?")
      .get(user.id);

    if (!found || found.email !== user.email || found.role !== "owner") {
      throw new Error(
        `Safety check failed for test account ${user.id}. Nothing was deleted.`,
      );
    }
  }

  const adminFound = db
    .prepare("SELECT id, email, role FROM users WHERE id = ?")
    .get(admin.id);

  if (
    !adminFound ||
    adminFound.email !== admin.email ||
    adminFound.role !== "admin"
  ) {
    throw new Error("Admin safety check failed. Nothing was deleted.");
  }

  const userIds = testUsers.map((user) => user.id);

  const assetIds = db
    .prepare(
      `SELECT id FROM assets WHERE owner_id IN (${placeholders(userIds.length)})`,
    )
    .all(...userIds)
    .map((asset) => asset.id);

  db.exec("BEGIN IMMEDIATE");

  const tables = db
    .prepare(
      `
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
  `,
    )
    .all();

  const userColumns = [
    "user_id",
    "owner_id",
    "beneficiary_id",
    "lawyer_id",
    "created_by",
    "invited_by",
  ];

  let deletedRecords = 0;

  // Remove records linked to these users or their assets.
  for (const table of tables) {
    if (table.name === "users" || table.name === "assets") {
      continue;
    }

    const safeName = '"' + table.name.replace(/"/g, '""') + '"';

    const columns = db
      .prepare(`PRAGMA table_info(${safeName})`)
      .all()
      .map((column) => column.name);

    const conditions = [];
    const values = [];

    for (const column of userColumns) {
      if (columns.includes(column)) {
        conditions.push(`"${column}" IN (${placeholders(userIds.length)})`);
        values.push(...userIds);
      }
    }

    if (assetIds.length && columns.includes("asset_id")) {
      conditions.push(`"asset_id" IN (${placeholders(assetIds.length)})`);
      values.push(...assetIds);
    }

    if (conditions.length) {
      const result = db
        .prepare(`DELETE FROM ${safeName} WHERE ${conditions.join(" OR ")}`)
        .run(...values);

      deletedRecords += result.changes;
      console.log(`${table.name}: ${result.changes} linked records removed`);
    }
  }

  // Remove the test assets and then the three test users.
  if (assetIds.length) {
    const result = db
      .prepare(
        `DELETE FROM assets WHERE id IN (${placeholders(assetIds.length)})`,
      )
      .run(...assetIds);

    console.log(`Assets removed: ${result.changes}`);
  }

  const result = db
    .prepare(`DELETE FROM users WHERE id IN (${placeholders(userIds.length)})`)
    .run(...userIds);

  if (result.changes !== 3) {
    throw new Error("Unexpected number of users deleted. Rolling back.");
  }

  db.exec("COMMIT");

  console.log("\nCleanup completed successfully!");
  console.log("Test users removed:", result.changes);
  console.log("Linked records removed:", deletedRecords);
  console.log("Admin account preserved:", admin.email);
} catch (error) {
  try {
    db.exec("ROLLBACK");
  } catch {}

  console.error("\nCleanup failed. Changes were rolled back.");
  console.error(error.message);
} finally {
  db.close();
}
