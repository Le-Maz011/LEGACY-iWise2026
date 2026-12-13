/* راهنما: تابع‌ها و مسیرهای این فایل را با توجه به اسم و روند اجرای کد دنبال کنید؛ کنترل دسترسی و اعتبارسنجی را حذف نکنید. */
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { DatabaseSync } = require("node:sqlite");

const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const errors = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const sourceFiles = [
  ...walk(path.join(root, "server")),
  ...walk(path.join(publicDir, "js")),
].filter((file) => file.endsWith(".js"));

for (const file of sourceFiles) {
  const code = fs.readFileSync(file, "utf8");
  if (
    file.includes(`${path.sep}server${path.sep}routes${path.sep}`) &&
    /express\.Router\(/.test(code) &&
    !/require\(["']express["']\)/.test(code)
  ) {
    errors.push(
      `${path.relative(root, file)}: uses express.Router() without importing express`,
    );
  }
  const result = spawnSync(process.execPath, ["--check", file], {
    encoding: "utf8",
  });
  if (result.status !== 0)
    errors.push(`${path.relative(root, file)}: ${result.stderr}`);
}

for (const file of fs
  .readdirSync(publicDir)
  .filter((name) => name.endsWith(".html"))) {
  const html = fs.readFileSync(path.join(publicDir, file), "utf8");
  const references = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)].map(
    (match) => match[1],
  );
  for (const reference of references) {
    if (/^(https?:|mailto:|#|javascript:)/i.test(reference)) continue;
    const target = path.join(publicDir, reference.split("?")[0].split("#")[0]);
    if (!fs.existsSync(target)) errors.push(`${file}: missing ${reference}`);
  }
}

const databasePath = path.join(root, "server", "database", "legacy.db");
if (fs.existsSync(databasePath)) {
  const db = new DatabaseSync(databasePath);
  const integrity = db.prepare("PRAGMA integrity_check").get().integrity_check;
  if (integrity !== "ok")
    errors.push(`Database integrity check failed: ${integrity}`);
  db.close();
} else {
  // On a fresh install, the database is created automatically when the server starts.
  // AND the source ZIP intentionally omits local databases so extracting it cannot overwrite user data !
  // Keep this check focused on the project files, not local machine data.
}

if (errors.length) {
  console.error("LEGACY project checks failed:\n" + errors.join("\n"));
  process.exit(1);
}

console.log(
  `LEGACY checks passed: ${sourceFiles.length} JavaScript files and local HTML references${fs.existsSync(databasePath) ? ", plus SQLite integrity" : " (database integrity will be checked when a local database exists)"}.`,
);
