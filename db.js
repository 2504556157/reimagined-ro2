const Database = require('better-sqlite3');
 const path = require('path');
 
let DB_PATH = path.join(__dirname, 'data', 'stock_analysis.db');
 if (process.env.DATA_DIR) {
   DB_PATH = path.join(process.env.DATA_DIR, 'stock_analysis.db');
 }

// Ensure data directory exists
 const fs = require('fs');
 const dataDir = path.dirname(DB_PATH);
 if (!fs.existsSync(dataDir)) {
   fs.mkdirSync(dataDir, { recursive: true });
 }
 
 const db = new Database(DB_PATH);
 
 // Enable WAL mode for better concurrent access
 db.pragma('journal_mode = WAL');
 db.pragma('foreign_keys = ON');
 
 // Create tables
 db.exec(`
   CREATE TABLE IF NOT EXISTS stocks (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     code TEXT NOT NULL,
     name TEXT NOT NULL,
     type TEXT NOT NULL DEFAULT 'stock' CHECK(type IN ('stock', 'sector')),
     created_at TEXT DEFAULT (datetime('now', 'localtime')),
     UNIQUE(code, type)
   );
 
   CREATE TABLE IF NOT EXISTS analysis (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     stock_id INTEGER NOT NULL REFERENCES stocks(id),
     analysis_date TEXT NOT NULL,
     chan_theory TEXT NOT NULL DEFAULT '',
     volume_price TEXT NOT NULL DEFAULT '',
     created_at TEXT DEFAULT (datetime('now', 'localtime')),
     UNIQUE(stock_id, analysis_date)
   );
 
   CREATE TABLE IF NOT EXISTS predictions (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     analysis_id INTEGER NOT NULL REFERENCES analysis(id),
     direction TEXT NOT NULL CHECK(direction IN ('up', 'down', 'sideways')),
     reason TEXT DEFAULT '',
     actual_result TEXT CHECK(actual_result IN ('up', 'down', 'sideways', NULL)),
     is_correct INTEGER CHECK(is_correct IN (0, 1, NULL)),
     created_at TEXT DEFAULT (datetime('now', 'localtime')),
     verified_at TEXT
   );
 
   CREATE TABLE IF NOT EXISTS daily_checkins (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     checkin_date TEXT UNIQUE NOT NULL,
     notes TEXT DEFAULT '',
     created_at TEXT DEFAULT (datetime('now', 'localtime'))
   );
 `);
// ─── Migration: add price columns to predictions table ────────────
try { db.exec("ALTER TABLE predictions ADD COLUMN reference_price REAL"); } catch(e) {}
try { db.exec("ALTER TABLE predictions ADD COLUMN price_date TEXT"); } catch(e) {}

 
 module.exports = db;
