
import Database from 'better-sqlite3';
import path from 'path';
import { mkdirSync } from 'fs';

// Get database location from environment variable
// Use notes.db for local development
const dbPath = path.resolve(
    process.env.DATABASE_PATH || 'notes.db'
);

// Create the database directory if it does not exist
mkdirSync(path.dirname(dbPath), { recursive: true });

// Connect to SQLite database
const db = new Database(dbPath);

// Create notes table if it does not exist
db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

export default db;
