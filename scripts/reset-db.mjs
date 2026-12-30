import fs from "node:fs";
import path from "node:path";

const dbFile = path.join(process.cwd(), ".data", "lms.db");
for (const suffix of ["", "-wal", "-shm"]) {
  const file = dbFile + suffix;
  if (fs.existsSync(file)) fs.rmSync(file);
}
console.log("Database removed. It will be recreated and seeded on the next request.");
