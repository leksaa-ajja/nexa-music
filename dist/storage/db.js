"use strict";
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.db = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const storageDir = node_path_1.default.join(process.cwd(), "storage");
const storageFile = node_path_1.default.join(storageDir, "nexa.sqlite");
if (!(0, node_fs_1.existsSync)(storageDir)) {
    (0, node_fs_1.mkdirSync)(storageDir, { recursive: true });
}
function createAdapter() {
    const runtimeRequire = eval("require");
    const isBunRuntime = typeof globalThis.Bun !== "undefined";
    if (isBunRuntime) {
        const { Database } = runtimeRequire("bun:sqlite");
        const sqlite = new Database(storageFile, { create: true });
        return {
            exec(sql) {
                sqlite.exec(sql);
            },
            get(sql, params = []) {
                return sqlite.query(sql).get(...params);
            },
            all(sql, params = []) {
                return sqlite.query(sql).all(...params);
            },
            run(sql, params = []) {
                sqlite.query(sql).run(...params);
            },
        };
    }
    const Database = runtimeRequire("better-sqlite3");
    const sqlite = new Database(storageFile);
    return {
        exec(sql) {
            sqlite.exec(sql);
        },
        get(sql, params = []) {
            return sqlite.prepare(sql).get(...params);
        },
        all(sql, params = []) {
            return sqlite.prepare(sql).all(...params);
        },
        run(sql, params = []) {
            sqlite.prepare(sql).run(...params);
        },
    };
}
const sqlite = createAdapter();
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


`);
// Keep only one active ticket per creator and server. Older duplicate records are
// retained for history but marked inactive before the constraint is installed.
sqlite.exec(`
  UPDATE tickets
  SET status = 'duplicate'
  WHERE status = 'open'
    AND rowid NOT IN (
      SELECT MIN(rowid)
      FROM tickets
      WHERE status = 'open'
      GROUP BY guild_id, creator_id
    );

  CREATE UNIQUE INDEX IF NOT EXISTS tickets_one_open_per_creator
  ON tickets (guild_id, creator_id)
  WHERE status = 'open';
`);
const guildSettingsColumns = sqlite.all("PRAGMA table_info(guild_settings)");
const guildSettingsColumnNames = new Set(guildSettingsColumns.map((column) => column.name));
if (!guildSettingsColumnNames.has("voice_channel_id")) {
    sqlite.exec("ALTER TABLE guild_settings ADD COLUMN voice_channel_id TEXT");
}
if (!guildSettingsColumnNames.has("text_channel_id")) {
    sqlite.exec("ALTER TABLE guild_settings ADD COLUMN text_channel_id TEXT");
}
exports.db = sqlite;
//# sourceMappingURL=db.js.map