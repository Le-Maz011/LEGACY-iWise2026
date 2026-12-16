// Local maintenance script: delete three old test accounts and their related rows.
// It checks the exact emails and roles first. If any check fails, nothing is deleted.
const db = require("./database/database"); // The shared SQLite database connection.

// The exact test accounts that this script is allowed to delete.
const testUsers = [
  { id: 1, email: "you@example.ccom" }, // Note: this email has the spelling "ccom".
  { id: 2, email: "you@example.com" },
  { id: 3, email: "me@example.com" },
];

// The administrator account that must stay in the database.
const admin = {
  id: 4,
  email: "godazgar.t011@gmail.com",
};

// این تابع مقدارهای جای‌نگهدار را آماده می‌کند؛ قبل از تغییرش، ورودی‌ها و اعتبارسنجی مربوط به آن را هم بررسی کنید.

// Make a text list of SQL placeholders, for example 3 -> "?, ?, ?".
function placeholders(count) {
  return Array(count).fill("?").join(", ");
}

try {
  // Confirm the exact accounts before deleting anything.
  // Each test account must have the same id, email and the owner role.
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

  // Check the administrator account in the same way.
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

  // Ids of the three test users.
  const userIds = testUsers.map((user) => user.id);

  // Find the ids of all assets owned by the test users.
  const assetIds = db
    .prepare(
      `SELECT id FROM assets WHERE owner_id IN (${placeholders(userIds.length)})`,
    )
    .all(...userIds)
    .map((asset) => asset.id); // Keep only the id values.

  db.exec("BEGIN IMMEDIATE"); // Start one transaction: all deletes succeed or none do.

  // List every real table in this database file. System tables (sqlite_*) are skipped.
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

  // Column names that can point to a user.
  const userColumns = [
    "user_id",
    "owner_id",
    "beneficiary_id",
    "lawyer_id",
    "created_by",
    "invited_by",
  ];

  let deletedRecords = 0; // Count rows removed from linked tables.

  // Remove records linked to these users or their assets.
  for (const table of tables) {
    // Users and assets are removed later, in a controlled order.
    if (table.name === "users" || table.name === "assets") {
      continue;
    }

    // Put double quotes around the table name and escape inner quotes.
    // This keeps the name safe to place inside the SQL text.
    const safeName = '"' + table.name.replace(/"/g, '""') + '"';

    // Read the column names of this table.
    const columns = db
      .prepare(`PRAGMA table_info(${safeName})`)
      .all()
      .map((column) => column.name);

    const conditions = []; // SQL conditions joined with OR.
    const values = []; // Values for the ? placeholders in the conditions.

    // Add a condition for each user column that this table has.
    for (const column of userColumns) {
      if (columns.includes(column)) {
        conditions.push(`"${column}" IN (${placeholders(userIds.length)})`);
        values.push(...userIds);
      }
    }

    // Add a condition for rows that point to an asset of a test user.
    if (assetIds.length && columns.includes("asset_id")) {
      conditions.push(`"asset_id" IN (${placeholders(assetIds.length)})`);
      values.push(...assetIds);
    }

    // Delete only when this table has at least one matching condition.
    if (conditions.length) {
      const result = db
        .prepare(`DELETE FROM ${safeName} WHERE ${conditions.join(" OR ")}`)
        .run(...values);

      deletedRecords += result.changes; // Add the number of removed rows.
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

  // Delete the three test users. The next check expects exactly 3 rows.
  const result = db
    .prepare(`DELETE FROM users WHERE id IN (${placeholders(userIds.length)})`)
    .run(...userIds);

  if (result.changes !== 3) {
    // Something is different from what was checked. Undo everything.
    throw new Error("Unexpected number of users deleted. Rolling back.");
  }

  db.exec("COMMIT"); // Save all deletes together.

  // Print a short summary.
  console.log("\nCleanup completed successfully!");
  console.log("Test users removed:", result.changes);
  console.log("Linked records removed:", deletedRecords);
  console.log("Admin account preserved:", admin.email);
} catch (error) {
  // On any error, undo the transaction. Nothing stays deleted.
  try {
    db.exec("ROLLBACK");
  } catch {}

  console.error("\nCleanup failed. Changes were rolled back.");
  console.error(error.message);
} finally {
  db.close(); // Always close the database file before the script ends.
}
