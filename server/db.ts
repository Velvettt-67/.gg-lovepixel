import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

const dataDir = path.resolve(process.cwd(), 'server', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'lovepixels.sqlite');
export const db = new DatabaseSync(dbPath);

// Enable WAL mode for high performance concurrent reading and writing
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    user_tag TEXT,
    user_avatar TEXT,
    guest_name TEXT,
    guest_email TEXT,
    guest_token TEXT,
    category TEXT NOT NULL,
    subject TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_messages (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL,
    sender_type TEXT NOT NULL,
    sender_id TEXT,
    sender_name TEXT NOT NULL,
    sender_avatar TEXT,
    content TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sessions (
    session_token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    global_name TEXT,
    avatar TEXT,
    is_member INTEGER NOT NULL DEFAULT 0,
    roles TEXT,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT PRIMARY KEY,
    timestamp INTEGER NOT NULL,
    count INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS member_activity_24h (
    user_id TEXT PRIMARY KEY,
    username TEXT,
    avatar TEXT,
    last_active_at INTEGER NOT NULL,
    activity_type TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_member_activity_last_active ON member_activity_24h(last_active_at);
`);

const PRUNE_INTERVAL_MS = 5 * 60 * 1000;
let lastPruneAt = 0;

function maybePruneActivity(now: number): void {
  if (now - lastPruneAt < PRUNE_INTERVAL_MS) return;
  lastPruneAt = now;
  const cutoff24h = now - 24 * 60 * 60 * 1000;
  try {
    db.prepare(`DELETE FROM member_activity_24h WHERE last_active_at < ?`).run(cutoff24h);
    db.prepare(`DELETE FROM sessions WHERE expires_at < ?`).run(now);
    db.prepare(`DELETE FROM rate_limits WHERE timestamp < ?`).run(now - 60 * 60 * 1000);
  } catch (err) {
    console.error('[DB] Failed to prune expired records:', err);
  }
}

/**
 * Simple persistent fixed-window rate limiter backed by SQLite.
 * Returns remaining retry seconds if blocked, or 0 if allowed.
 */
export function checkRateLimit(key: string, maxRequests: number, windowMs: number): number {
  const now = Date.now();
  try {
    const existing = db.prepare('SELECT timestamp, count FROM rate_limits WHERE key = ?').get(key) as
      | { timestamp: number; count: number }
      | undefined;

    if (!existing || now - existing.timestamp >= windowMs) {
      db.prepare(`
        INSERT INTO rate_limits (key, timestamp, count)
        VALUES (?, ?, 1)
        ON CONFLICT(key) DO UPDATE SET timestamp = excluded.timestamp, count = 1
      `).run(key, now);
      return 0;
    }

    if (existing.count >= maxRequests) {
      return Math.max(1, Math.ceil((windowMs - (now - existing.timestamp)) / 1000));
    }

    db.prepare('UPDATE rate_limits SET count = count + 1 WHERE key = ?').run(key);
    return 0;
  } catch (err) {
    console.error('[DB] Rate limit check failed:', err);
    return 0;
  }
}

/**
 * Record real observed member activity in SQLite.
 * Periodically prunes events older than 24 hours to maintain an accurate rolling 24h window.
 * Excludes bots and webhooks. Does not store message content.
 */
export function recordMemberActivity(
  userId: string,
  username: string,
  avatar: string | null,
  activityType: 'presence' | 'message' | 'voice',
  isBot = false
): void {
  if (!userId || isBot) return;

  const now = Date.now();

  try {
    db.prepare(`
      INSERT INTO member_activity_24h (user_id, username, avatar, last_active_at, activity_type)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(user_id) DO UPDATE SET
        username = excluded.username,
        avatar = COALESCE(excluded.avatar, member_activity_24h.avatar),
        last_active_at = excluded.last_active_at,
        activity_type = excluded.activity_type
    `).run(userId, username || 'Anonymous Member', avatar, now, activityType);

    maybePruneActivity(now);
  } catch (err) {
    console.error('[DB] Failed to record member activity:', err);
  }
}

/**
 * Returns the count of distinct human members active within the rolling 24-hour window.
 */
export function getActive24hCount(): number {
  const cutoff24h = Date.now() - 24 * 60 * 60 * 1000;
  try {
    const row = db.prepare(`
      SELECT COUNT(DISTINCT user_id) as count
      FROM member_activity_24h
      WHERE last_active_at >= ?
    `).get(cutoff24h) as { count: number } | undefined;

    return row ? Number(row.count) : 0;
  } catch (err) {
    console.error('[DB] Failed to query 24h active count:', err);
    return 0;
  }
}

/**
 * Seed initial real online members from widget into 24h activity log in one transaction.
 */
export function seed24hActivityFromMembers(
  members: Array<{ id: string; username: string; avatar_url?: string }>
): void {
  if (!members.length) return;
  const now = Date.now();
  const upsertStmt = db.prepare(`
    INSERT INTO member_activity_24h (user_id, username, avatar, last_active_at, activity_type)
    VALUES (?, ?, ?, ?, 'presence')
    ON CONFLICT(user_id) DO UPDATE SET
      username = excluded.username,
      avatar = COALESCE(excluded.avatar, member_activity_24h.avatar),
      last_active_at = excluded.last_active_at,
      activity_type = excluded.activity_type
  `);

  try {
    db.exec('BEGIN');
    for (const m of members) {
      if (!m.id || m.id === '0' || m.username.toLowerCase().includes('bot')) continue;
      upsertStmt.run(m.id, m.username || 'Anonymous Member', m.avatar_url || null, now);
    }
    db.exec('COMMIT');
    maybePruneActivity(now);
  } catch (err) {
    try {
      db.exec('ROLLBACK');
    } catch {
      // Ignore rollback error
    }
    console.error('[DB] Failed to batch-seed 24h member activity:', err);
  }
}

export function closeDb(): void {
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    db.close();
  } catch (err) {
    console.error('[DB] Error closing database:', err);
  }
}

export interface SupportTicketRecord {
  id: string;
  user_id: string | null;
  user_tag: string | null;
  user_avatar: string | null;
  guest_name: string | null;
  guest_email: string | null;
  guest_token: string | null;
  category: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved';
  created_at: number;
  updated_at: number;
}

export interface SupportMessageRecord {
  id: string;
  ticket_id: string;
  sender_type: 'visitor' | 'admin';
  sender_id: string | null;
  sender_name: string;
  sender_avatar: string | null;
  content: string;
  created_at: number;
}

export interface SessionRecord {
  session_token: string;
  user_id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  is_member: number;
  roles: string | null;
  expires_at: number;
}
