// Creates a fresh SQLite test database from the migrations before the tests run.
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

export default function setup() {
  rmSync("test.db", { force: true });
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
  return () => rmSync("test.db", { force: true });
}
