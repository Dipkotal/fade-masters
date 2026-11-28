"use strict";

const fs = require("node:fs");
const path = require("node:path");

async function pullBackup() {
  const backupUrl = String(process.env.CLOUD_BACKUP_URL || "").trim();
  if (!backupUrl) return;

  const dbPath =
    process.env.DB_PATH || path.join(path.dirname(__dirname), "data", "fade-masters.sqlite");
  if (fs.existsSync(dbPath) && fs.statSync(dbPath).size > 0) {
    console.log("[cloud-sync] Local DB already present, skipping restore.");
    return;
  }

  const headers = {};
  const token = String(process.env.CLOUD_BACKUP_TOKEN || "").trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
    headers.apikey = token;
  }

  try {
    const res = await fetch(backupUrl, {
      headers,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 404 || res.status === 400) {
      console.log("[cloud-sync] No existing remote snapshot yet; starting fresh DB.");
      return;
    }
    if (!res.ok) {
      console.warn(`[cloud-sync] Restore skipped (HTTP ${res.status}).`);
      return;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100 || buf.subarray(0, 15).toString("ascii") !== "SQLite format 3") {
      console.warn("[cloud-sync] Remote object is not a valid SQLite file; starting fresh.");
      return;
    }
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    const tmp = `${dbPath}.download`;
    fs.writeFileSync(tmp, buf);
    fs.renameSync(tmp, dbPath);
    console.log(`[cloud-sync] Restored SQLite snapshot (${buf.length} bytes) to ${dbPath}`);
  } catch (err) {
    console.warn(`[cloud-sync] Restore skipped: ${err.message}`);
  }
}

if (require.main === module) {
  const cmd = process.argv[2] || "pull";
  if (cmd === "pull") pullBackup();
}

module.exports = { pullBackup };
