import 'server-only';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { seedDatabase } from './seed';
import { applyEnglishSeed } from './seed-en';
import { migrate, SCHEMA_VERSION, importPublicImages, seedUiTexts, seedRefs, backupWith, maybeDailyBackup } from './db-migrate';

// Node'un yerleşik SQLite'ı: ek veritabanı sunucusu gerekmez. Dosya DATA_DIR altında tutulur.
export const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || './data');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads'); // teklif ekleri (herkese açık değil)
export const MEDIA_DIR = path.join(DATA_DIR, 'media');    // panelden yüklenen site görselleri

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS services (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0, published INTEGER NOT NULL DEFAULT 1);
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft', published_at TEXT, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS legal_pages (slug TEXT PRIMARY KEY, title TEXT NOT NULL, body TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, data TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new', created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, data TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', payment_mode TEXT NOT NULL DEFAULT 'test',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL, kind TEXT NOT NULL, detail TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, expires_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS rate_limits (key TEXT PRIMARY KEY, window_start INTEGER NOT NULL, count INTEGER NOT NULL);
`;

const g = globalThis as unknown as { __lizartDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (g.__lizartDb) return g.__lizartDb;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.mkdirSync(MEDIA_DIR, { recursive: true });
  const d = new DatabaseSync(path.join(DATA_DIR, 'lizart.db'));
  d.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  d.exec(SCHEMA);
  const count = d.prepare('SELECT COUNT(*) AS n FROM settings').get() as { n: number };
  // Var olan bir veritabanının yapısı değişecekse önce yedeği alınır.
  const version = (d.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;
  if (count.n && version < SCHEMA_VERSION) backupWith(d, DATA_DIR, 'gocu-oncesi');
  migrate(d);
  if (!count.n) seedDatabase(d);
  applyEnglishSeed(d);
  importPublicImages(d); // görseller veritabanına (yalnızca eksik olanlar)
  seedUiTexts(d);        // sabit site yazıları (yalnızca eksik olanlar)
  seedRefs(d);           // referanslar (tablo boşsa)
  maybeDailyBackup(d, DATA_DIR);
  g.__lizartDb = d;
  return d;
}

/** Yedekten geri yükleme gibi dosya değişimlerinden önce bağlantıyı kapatır; sonraki db() çağrısı yeniden açar. */
export function closeDb() {
  g.__lizartDb?.close();
  g.__lizartDb = undefined;
}

export const now = () => new Date().toISOString();

/** Tek bir işlem içinde çalıştırır; hata olursa geri alır. */
export function tx<T>(fn: () => T): T {
  const d = db();
  d.exec('BEGIN');
  try { const r = fn(); d.exec('COMMIT'); return r; } catch (e) { d.exec('ROLLBACK'); throw e; }
}
