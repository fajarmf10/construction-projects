import Database from 'better-sqlite3';
import path from 'path';

const dbPath = process.env.DB_PATH
  ?? path.join(__dirname, 'database', 'glenigan_takehome FS.db');

let db: Database.Database;

try {
  db = new Database(dbPath, { readonly: true, fileMustExist: true });
} catch (err) {
  console.error(`Failed to open SQLite database at ${dbPath}:`, err);
  process.exit(1);
}

export default db;
