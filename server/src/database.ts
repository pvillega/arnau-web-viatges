import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dbDir, 'travels.db');

// Ensure data directory exists
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initialize database
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables immediately on module load
db.exec(`
  CREATE TABLE IF NOT EXISTS travels (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    location_name TEXT NOT NULL,
    country TEXT,
    region TEXT,
    city TEXT,
    latitude REAL,
    longitude REAL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    category TEXT NOT NULL,
    notes TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_travels_dates ON travels(start_date, end_date);
  CREATE INDEX IF NOT EXISTS idx_travels_category ON travels(category);
`);

console.log('Database initialized successfully');

// Exported for backwards compatibility (no longer needed but keeping API consistent)
export function initDatabase() {
  // Database is already initialized above
  console.log('Database already initialized');
}

export interface Travel {
  id?: number;
  location_name: string;
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  start_date: string;
  end_date: string;
  category: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

// CRUD operations
export const travelQueries = {
  getAll: db.prepare('SELECT * FROM travels ORDER BY start_date DESC'),

  getById: db.prepare('SELECT * FROM travels WHERE id = ?'),

  create: db.prepare(`
    INSERT INTO travels (
      location_name, country, region, city, latitude, longitude,
      start_date, end_date, category, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `),

  update: db.prepare(`
    UPDATE travels SET
      location_name = ?,
      country = ?,
      region = ?,
      city = ?,
      latitude = ?,
      longitude = ?,
      start_date = ?,
      end_date = ?,
      category = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `),

  delete: db.prepare('DELETE FROM travels WHERE id = ?')
};

export default db;
