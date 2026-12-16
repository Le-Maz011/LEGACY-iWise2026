/* راهنما: تابع‌ها و مسیرهای این فایل را با توجه به اسم و روند اجرای کد دنبال کنید؛ کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
// npm test step 1: a quick project health check.
// It tests the syntax of every server and browser JavaScript file, checks that links in HTML pages point to real files,
// and runs SQLite's integrity check when a local database exists.
// Node built-in modules: fs reads files, path joins folder names.
const fs = require("node:fs");
const path = require("node:path");
// spawnSync runs another program ("node --check <file>") and waits for it to finish.
const { spawnSync } = require("node:child_process");
// DatabaseSync opens a SQLite file with Node's built-in SQLite module.
const { DatabaseSync } = require("node:sqlite");

// Project root folder (one level above this scripts folder) and the public folder.
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
// Every problem found is added here. The script fails when this list is not empty.
const errors = [];

// walk: list every file in a folder and in all its subfolders.
function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

// All JavaScript files to test: everything under server and public/js.
const sourceFiles = [
  ...walk(path.join(root, "server")),
  ...walk(path.join(publicDir, "js")),
].filter((file) => file.endsWith(".js"));

// Test each JavaScript file, one by one.
for (const file of sourceFiles) {
  const code = fs.readFileSync(file, "utf8");
  if (
    // Extra check for route files: a file that calls express.Router() must first import express.
    file.includes(`${path.sep}server${path.sep}routes${path.sep}`) &&
    /express\.Router\(/.test(code) &&
    !/require\(["']express["']\)/.test(code)
  ) {
    errors.push(
      `${path.relative(root, file)}: uses express.Router() without importing express`,
    );
  }
  // Ask Node to check the file syntax. Status 0 means the file has no syntax errors.
  const result = spawnSync(process.execPath, ["--check", file], {
    encoding: "utf8",
  });
  if (result.status !== 0)
    errors.push(`${path.relative(root, file)}: ${result.stderr}`);
}

// Check every HTML page in public: each local src="..." and href="..." must point to a file that exists.
for (const file of fs
  .readdirSync(publicDir)
  .filter((name) => name.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(publicDir, file), "utf8");
  // Collect all src and href values with a regular expression.
  const references = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(
    (match) => match[1],
  );
  // Skip links to other websites, mailto links, # anchors and javascript: links.
  for (const reference of references) {
    if (/^(https?:|mailto:|#|javascript:)/i.test(reference)) continue;
    // Remove ?query and #hash parts from the link, then check that the file exists in public.
    const target = path.join(publicDir, reference.split("?")[0].split("#")[0]);
    if (!fs.existsSync(target)) errors.push(`${file}: missing ${reference}`);
  }
}

// If a local database file exists, run SQLite's own integrity check on it.
const databasePath = path.join(root, "server", "database", "legacy.db");
if (fs.existsSync(databasePath)) {
  const db = new DatabaseSync(databasePath);
  const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
  if (integrity !== "ok")
    errors.push(`Database integrity check failed: ${integrity}`);
  db.close();
} else {
// No database yet: that is fine. The server creates it on first start.
  // On a fresh install, the database is created automatically when the server starts.
  // AND the source ZIP intentionally omits local databases so extracting it cannot overwrite user data !
  // Keep this check focused on the project files, not local machine data.
}

// Any error: print the list and exit with code 1, so npm test reports a failure.
if (errors.length) {
  console.error("LEGACY project checks failed:\n" + errors.join("\n"));
  process.exit(1);
}

// All good: print how many files were checked.
console.log(
  `LEGACY checks passed: ${sourceFiles.length} JavaScript files and local HTML references${fs.existsSync(databasePath) ? ", plus SQLite integrity" : " (database integrity will be checked when a local database exists)"}.`,
);
