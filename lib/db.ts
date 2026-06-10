import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import type { ProductRow, Settings } from './types';

const dbPath = process.env.MERCARI_RESEARCH_DB ?? path.join(process.cwd(), 'data', 'mercari-research.sqlite');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'active',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL,
      title TEXT NOT NULL,
      price INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      sold_at TEXT,
      listed_at TEXT,
      shipping_method TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('sold', 'active')),
      source_url TEXT NOT NULL,
      collected_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS search_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL,
      result_count INTEGER NOT NULL DEFAULT 0,
      searched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS purchase_candidates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_key TEXT NOT NULL,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL,
      target_price INTEGER NOT NULL,
      memo TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_keyword ON products(keyword);
    CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
    CREATE INDEX IF NOT EXISTS idx_products_sold_at ON products(sold_at);
    CREATE INDEX IF NOT EXISTS idx_products_title ON products(title);
  `);

  const defaults: Settings = {
    collectionHour: '22:00',
    collectionKeywords: 'iPhoneケース,イヤホンケース,ペットブラシ,モバイルバッテリー,USB Type-C ケーブル',
    minProfitRate: 25,
    minSalesRate: 1.2,
    notificationsEnabled: false
  };
  const insert = db.prepare('INSERT OR IGNORE INTO settings(key, value) VALUES(?, ?)');
  for (const [key, value] of Object.entries(defaults)) insert.run(key, String(value));
}

migrate();

export function getDb() { return db; }

export function insertProducts(rows: Omit<ProductRow, 'id'>[]) {
  const stmt = db.prepare(`INSERT INTO products(keyword, title, price, image_url, sold_at, listed_at, shipping_method, category, status, source_url, collected_at)
    VALUES(@keyword, @title, @price, @imageUrl, @soldAt, @listedAt, @shippingMethod, @category, @status, @sourceUrl, @collectedAt)`);
  const tx = db.transaction((items: Omit<ProductRow, 'id'>[]) => items.forEach((item) => stmt.run(item)));
  tx(rows);
}

export function getProducts(keyword?: string): ProductRow[] {
  if (keyword) {
    return db.prepare('SELECT id, keyword, title, price, image_url as imageUrl, sold_at as soldAt, listed_at as listedAt, shipping_method as shippingMethod, category, status, source_url as sourceUrl, collected_at as collectedAt FROM products WHERE title LIKE ? OR keyword LIKE ? ORDER BY collected_at DESC LIMIT 500')
      .all(`%${keyword}%`, `%${keyword}%`) as ProductRow[];
  }
  return db.prepare('SELECT id, keyword, title, price, image_url as imageUrl, sold_at as soldAt, listed_at as listedAt, shipping_method as shippingMethod, category, status, source_url as sourceUrl, collected_at as collectedAt FROM products ORDER BY collected_at DESC LIMIT 1000').all() as ProductRow[];
}

export function recordSearch(keyword: string, resultCount: number) {
  db.prepare('INSERT INTO search_history(keyword, result_count) VALUES(?, ?)').run(keyword, resultCount);
  db.prepare('INSERT OR IGNORE INTO keywords(keyword) VALUES(?)').run(keyword);
}

export function getSearchHistory() {
  return db.prepare('SELECT keyword, result_count as resultCount, searched_at as searchedAt FROM search_history ORDER BY searched_at DESC LIMIT 10').all();
}

export function getSettings(): Settings {
  const rows = db.prepare('SELECT key, value FROM settings').all() as { key: string; value: string }[];
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    collectionHour: map.collectionHour ?? '22:00',
    collectionKeywords: map.collectionKeywords ?? '',
    minProfitRate: Number(map.minProfitRate ?? 25),
    minSalesRate: Number(map.minSalesRate ?? 1.2),
    notificationsEnabled: map.notificationsEnabled === 'true'
  };
}

export function saveSettings(settings: Settings) {
  const stmt = db.prepare('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  const tx = db.transaction(() => Object.entries(settings).forEach(([key, value]) => stmt.run(key, String(value))));
  tx();
}
