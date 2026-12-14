/**
 * Project: Era Manager
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */

import { existsSync, mkdirSync } from "node:fs";
import path from "node:path";

// Resolve storage relative to the project root, not the process working
// directory. Shard managers and hosting panels can launch workers from a
// different cwd after a restart; using cwd here can silently create a fresh DB.
const projectStorageDir = path.resolve(__dirname, "../../storage");
const storageDir = process.env.ERA_DATA_DIR
  ? path.resolve(process.env.ERA_DATA_DIR)
  : projectStorageDir;
const storageFile = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(storageDir, "nexa.sqlite");

const databaseDirectory = path.dirname(storageFile);
if (!existsSync(databaseDirectory)) {
  mkdirSync(databaseDirectory, { recursive: true });
}

console.log(`[DATABASE] Using persistent SQLite file: ${storageFile}`);

type SqlParams = readonly unknown[];
type QueryExecutor = {
  get: (...params: unknown[]) => unknown;
  all: (...params: unknown[]) => unknown[];
  run: (...params: unknown[]) => { changes: number };
};
type BunDatabaseLike = {
  exec: (sql: string) => void;
  query: (sql: string) => QueryExecutor;
};
type BunSqliteModule = {
  Database: new (filename: string, options?: { create?: boolean }) => BunDatabaseLike;
};

interface SqliteAdapter {
  exec(sql: string): void;
  get<T>(sql: string, params?: SqlParams): T | undefined;
  all<T>(sql: string, params?: SqlParams): T[];
  run(sql: string, params?: SqlParams): number;
}

function createAdapter(): SqliteAdapter {
  const runtimeRequire = eval("require") as NodeRequire;
  const isBunRuntime = typeof (globalThis as typeof globalThis & { Bun?: unknown }).Bun !== "undefined";

  if (isBunRuntime) {
    const { Database } = runtimeRequire("bun:sqlite") as BunSqliteModule;
    const sqlite = new Database(storageFile, { create: true });

    return {
      exec(sql: string) {
        sqlite.exec(sql);
      },
      get<T>(sql: string, params: SqlParams = []) {
        return sqlite.query(sql).get(...params) as T | undefined;
      },
      all<T>(sql: string, params: SqlParams = []) {
        return sqlite.query(sql).all(...params) as T[];
      },
      run(sql: string, params: SqlParams = []) {
        return sqlite.query(sql).run(...params).changes;
      },
    };
  }

  const Database = runtimeRequire("better-sqlite3") as typeof import("better-sqlite3");
  const sqlite = new Database(storageFile);

  return {
    exec(sql: string) {
      sqlite.exec(sql);
    },
    get<T>(sql: string, params: SqlParams = []) {
      return sqlite.prepare(sql).get(...params) as T | undefined;
    },
    all<T>(sql: string, params: SqlParams = []) {
      return sqlite.prepare(sql).all(...params) as T[];
    },
    run(sql: string, params: SqlParams = []) {
      return sqlite.prepare(sql).run(...params).changes;
    },
  };
}

const sqlite = createAdapter();

// All shards share this SQLite file. WAL allows concurrent readers while a shard
// writes a claim, and the busy timeout lets other shards wait for short write
// locks instead of failing a command during simultaneous interactions.
// FULL synchronous mode asks SQLite to flush committed transactions before
// reporting success, improving durability across abrupt process restarts.
sqlite.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = FULL;
  PRAGMA busy_timeout = 10000;
  PRAGMA wal_autocheckpoint = 1000;
`);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS guild_prefixes (\n    guild_id TEXT PRIMARY KEY,\n    prefix TEXT NOT NULL\n  );\n\n  CREATE TABLE IF NOT EXISTS playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id TEXT NOT NULL,
    name_key TEXT NOT NULL,
    display_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    UNIQUE(owner_id, name_key)
  );

  CREATE TABLE IF NOT EXISTS playlist_tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    uri TEXT NOT NULL,
    author TEXT NOT NULL,
    order_index INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS guild_settings (
    guild_id TEXT PRIMARY KEY,
    stay_247 INTEGER NOT NULL DEFAULT 0,
    voice_channel_id TEXT,
    text_channel_id TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customize_profiles (
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    bio TEXT,
    base_nickname TEXT,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (guild_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS user_access (
    user_id TEXT NOT NULL,
    access_type TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    granted_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, access_type)
  );

  CREATE TABLE IF NOT EXISTS access_panel (
    panel_key TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL,
    message_id TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customize_bot_profiles (
    guild_id TEXT PRIMARY KEY,
    base_nickname TEXT,
    bio TEXT,
    typeface TEXT NOT NULL DEFAULT 'Sakura',
    effect TEXT NOT NULL DEFAULT 'Solid',
    palette TEXT NOT NULL DEFAULT 'Lavender',
    custom_color TEXT,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS tickets (
    channel_id TEXT PRIMARY KEY,
    guild_id TEXT NOT NULL,
    creator_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    created_at INTEGER NOT NULL,
    closed_at INTEGER
  );

  CREATE TABLE IF NOT EXISTS community_panels (
    panel_key TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL,
    message_id TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ticket_panel (
    panel_key TEXT PRIMARY KEY,
    channel_id TEXT NOT NULL,
    message_id TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS era_staff_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    record_type TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS era_staff_records_lookup
    ON era_staff_records (guild_id, user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS era_staff_duty (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    started_by TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS era_staff_duty_lookup
    ON era_staff_duty (guild_id, user_id, ended_at);

  CREATE TABLE IF NOT EXISTS era_ops_state (
    guild_id TEXT PRIMARY KEY,
    maintenance_enabled INTEGER NOT NULL DEFAULT 0,
    maintenance_reason TEXT,
    updated_by TEXT,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS era_ops_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    event_type TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS era_ops_events_lookup
    ON era_ops_events (guild_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS era_community_triage (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    guild_id TEXT NOT NULL,
    record_type TEXT NOT NULL,
    title TEXT NOT NULL,
    details TEXT NOT NULL,
    submitter_id TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    message_id TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    updated_by TEXT
  );

  CREATE INDEX IF NOT EXISTS era_community_triage_lookup
    ON era_community_triage (guild_id, record_type, status, created_at DESC);

  CREATE TABLE IF NOT EXISTS era_security_config (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL DEFAULT 3,
    log_channel_id TEXT,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS era_raid_guard (
    guild_id TEXT PRIMARY KEY,
    enabled INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL DEFAULT 8,
    log_channel_id TEXT,
    updated_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS era_partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, name TEXT NOT NULL,
    url TEXT NOT NULL, added_by TEXT NOT NULL, created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS era_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, guild_id TEXT NOT NULL, title TEXT NOT NULL,
    details TEXT NOT NULL, starts_at INTEGER NOT NULL, created_by TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'scheduled', created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS era_events_schedule ON era_events (guild_id, status, starts_at);

  CREATE TABLE IF NOT EXISTS era_lockdown_sessions (
    session_id TEXT PRIMARY KEY,
    guild_id TEXT NOT NULL,
    status TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS era_lockdown_sessions_lookup
    ON era_lockdown_sessions (guild_id, status, created_at DESC);

  CREATE TABLE IF NOT EXISTS era_lockdown_overwrites (
    session_id TEXT NOT NULL,
    channel_id TEXT NOT NULL,
    original_send_messages TEXT NOT NULL,
    restored INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (session_id, channel_id)
  );
  CREATE INDEX IF NOT EXISTS era_lockdown_overwrites_lookup
    ON era_lockdown_overwrites (session_id, restored);


`);

// Multiple open tickets per creator are allowed. Remove the legacy restriction
// on existing databases as well as fresh installations.
sqlite.exec("DROP INDEX IF EXISTS tickets_one_open_per_creator");

const guildSettingsColumns = sqlite.all<{ name: string }>("PRAGMA table_info(guild_settings)");
const guildSettingsColumnNames = new Set(guildSettingsColumns.map((column) => column.name));

if (!guildSettingsColumnNames.has("voice_channel_id")) {
  sqlite.exec("ALTER TABLE guild_settings ADD COLUMN voice_channel_id TEXT");
}

if (!guildSettingsColumnNames.has("text_channel_id")) {
  sqlite.exec("ALTER TABLE guild_settings ADD COLUMN text_channel_id TEXT");
}

export const db = sqlite;
