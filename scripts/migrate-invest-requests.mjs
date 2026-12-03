import { readFile } from "node:fs/promises";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
  console.error("Set DATABASE_URL before running the Invest Desk migration.");
  process.exitCode = 1;
} else {
  const pool = new Pool({ connectionString, max: 1 });
  try {
    const migrations = [
      "001_create_invest_requests.sql",
      "002_create_backoffice.sql",
      "003_add_business_registration_nature.sql",
      "004_publish_gallery_submissions.sql",
    ];
    for (const migrationName of migrations) {
      const migration = await readFile(
        new URL(`../database/migrations/${migrationName}`, import.meta.url),
        "utf8",
      );
      await pool.query(migration);
    }
    console.info("VisitLundaSul database migrations completed.");
  } catch (error) {
    console.error("Invest Desk database migration failed.", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}
