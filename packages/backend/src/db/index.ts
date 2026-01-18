import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'
import { drizzle, SqlJsDatabase as DrizzleSqlJs } from 'drizzle-orm/sql-js'
import * as schema from './schema.js'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dbPath = join(__dirname, '../../data/bills.db')
const dataDir = join(__dirname, '../../data')

let sqliteDb: SqlJsDatabase
let db: DrizzleSqlJs<typeof schema>

// Save database to file
function saveDatabase() {
  const data = sqliteDb.export()
  const buffer = Buffer.from(data)
  writeFileSync(dbPath, buffer)
}

// Initialize and get database
export async function getDb() {
  if (db) return db

  const SQL = await initSqlJs()

  // Ensure data directory exists
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true })
  }

  // Load existing database or create new one
  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath)
    sqliteDb = new SQL.Database(fileBuffer)
  } else {
    sqliteDb = new SQL.Database()
  }

  db = drizzle(sqliteDb, { schema })

  // Initialize tables
  initializeDatabase()

  return db
}

// For synchronous access after initialization
export { db }

// Initialize tables if they don't exist
function initializeDatabase() {
  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS bills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_number TEXT NOT NULL,
      parliament INTEGER NOT NULL,
      session INTEGER NOT NULL,
      title_en TEXT,
      title_fr TEXT,
      sponsor TEXT,
      bill_type TEXT,
      status TEXT,
      introduced_date TEXT,
      summary TEXT,
      full_text_url TEXT,
      raw_json TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(bill_number, parliament, session)
    )
  `)

  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS criteria (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      weight REAL DEFAULT 1.0,
      sub_categories TEXT
    )
  `)

  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS evaluations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bill_id INTEGER NOT NULL REFERENCES bills(id),
      criterion_id INTEGER NOT NULL REFERENCES criteria(id),
      score INTEGER NOT NULL CHECK(score BETWEEN -2 AND 2),
      rationale TEXT,
      is_ai_generated INTEGER DEFAULT 1,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(bill_id, criterion_id)
    )
  `)

  sqliteDb.run(`
    CREATE TABLE IF NOT EXISTS overall_scores (
      bill_id INTEGER PRIMARY KEY REFERENCES bills(id),
      total_score REAL,
      concern_level TEXT,
      computed_at TEXT
    )
  `)

  sqliteDb.run(`CREATE INDEX IF NOT EXISTS idx_bills_parliament ON bills(parliament, session)`)
  sqliteDb.run(`CREATE INDEX IF NOT EXISTS idx_bills_status ON bills(status)`)
  sqliteDb.run(`CREATE INDEX IF NOT EXISTS idx_evaluations_bill ON evaluations(bill_id)`)

  saveDatabase()
}

// Export save function for use after writes
export { saveDatabase }
