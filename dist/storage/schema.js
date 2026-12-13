"use strict";
/**
 * Project: Nexa Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.guildSettings = exports.playlistTracks = exports.playlists = void 0;
const sqlite_core_1 = require("drizzle-orm/sqlite-core");
exports.playlists = (0, sqlite_core_1.sqliteTable)("playlists", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    ownerId: (0, sqlite_core_1.text)("owner_id").notNull(),
    nameKey: (0, sqlite_core_1.text)("name_key").notNull(),
    displayName: (0, sqlite_core_1.text)("display_name").notNull(),
    createdAt: (0, sqlite_core_1.text)("created_at").notNull(),
}, (table) => ({
    ownerNameUnique: (0, sqlite_core_1.uniqueIndex)("playlists_owner_name_unique").on(table.ownerId, table.nameKey),
}));
exports.playlistTracks = (0, sqlite_core_1.sqliteTable)("playlist_tracks", {
    id: (0, sqlite_core_1.integer)("id").primaryKey({ autoIncrement: true }),
    playlistId: (0, sqlite_core_1.integer)("playlist_id").notNull(),
    title: (0, sqlite_core_1.text)("title").notNull(),
    uri: (0, sqlite_core_1.text)("uri").notNull(),
    author: (0, sqlite_core_1.text)("author").notNull(),
    orderIndex: (0, sqlite_core_1.integer)("order_index").notNull(),
});
exports.guildSettings = (0, sqlite_core_1.sqliteTable)("guild_settings", {
    guildId: (0, sqlite_core_1.text)("guild_id").primaryKey(),
    stay247: (0, sqlite_core_1.integer)("stay_247").notNull().default(0),
    updatedAt: (0, sqlite_core_1.text)("updated_at").notNull(),
});
//# sourceMappingURL=schema.js.map