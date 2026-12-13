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
exports.createPlaylist = createPlaylist;
exports.getPlaylist = getPlaylist;
exports.listPlaylists = listPlaylists;
exports.addTrackToPlaylist = addTrackToPlaylist;
exports.removeTrackFromPlaylist = removeTrackFromPlaylist;
exports.deletePlaylist = deletePlaylist;
const db_1 = require("./db.js");
function key(name) {
    return name.trim().toLowerCase();
}
function getPlaylistRow(ownerId, name) {
    const nameKey = key(name);
    return db_1.db.get(`
      SELECT id, owner_id, created_at
      FROM playlists
      WHERE owner_id = ? AND name_key = ?
    `, [ownerId, nameKey]);
}
function getPlaylistTracks(playlistId) {
    return db_1.db.all(`
      SELECT title, uri, author
      FROM playlist_tracks
      WHERE playlist_id = ?
      ORDER BY order_index ASC
    `, [playlistId]);
}
function createPlaylist(ownerId, name) {
    const nameKey = key(name);
    const exists = getPlaylistRow(ownerId, name);
    if (exists) {
        throw new Error("A playlist with that name already exists.");
    }
    const createdAt = new Date().toISOString();
    db_1.db.run(`
      INSERT INTO playlists (owner_id, name_key, display_name, created_at)
      VALUES (?, ?, ?, ?)
    `, [ownerId, nameKey, name.trim(), createdAt]);
    return { ownerId, createdAt, tracks: [] };
}
function getPlaylist(ownerId, name) {
    const row = getPlaylistRow(ownerId, name);
    if (!row) {
        return undefined;
    }
    return {
        ownerId: row.owner_id,
        createdAt: row.created_at,
        tracks: getPlaylistTracks(row.id),
    };
}
function listPlaylists(ownerId) {
    return db_1.db
        .all(`
        SELECT display_name
        FROM playlists
        WHERE owner_id = ?
        ORDER BY display_name ASC
      `, [ownerId])
        .map((row) => row.display_name);
}
function addTrackToPlaylist(ownerId, name, track) {
    const row = getPlaylistRow(ownerId, name);
    if (!row) {
        throw new Error("Playlist not found.");
    }
    const maxOrder = db_1.db.get("SELECT MAX(order_index) AS value FROM playlist_tracks WHERE playlist_id = ?", [row.id])?.value;
    const nextOrder = typeof maxOrder === "number" ? maxOrder + 1 : 0;
    db_1.db.run(`
      INSERT INTO playlist_tracks (playlist_id, title, uri, author, order_index)
      VALUES (?, ?, ?, ?, ?)
    `, [row.id, track.title, track.uri, track.author, nextOrder]);
    return {
        ownerId: row.owner_id,
        createdAt: row.created_at,
        tracks: getPlaylistTracks(row.id),
    };
}
function removeTrackFromPlaylist(ownerId, name, position) {
    const row = getPlaylistRow(ownerId, name);
    if (!row) {
        throw new Error("Playlist not found.");
    }
    const tracks = db_1.db.all(`
      SELECT id, order_index
      FROM playlist_tracks
      WHERE playlist_id = ?
      ORDER BY order_index ASC
    `, [row.id]);
    if (position < 1 || position > tracks.length) {
        throw new Error("Track position is out of range.");
    }
    const target = tracks[position - 1];
    db_1.db.run("DELETE FROM playlist_tracks WHERE id = ?", [target.id]);
    const remaining = tracks.filter((track) => track.id !== target.id);
    for (let index = 0; index < remaining.length; index += 1) {
        const entry = remaining[index];
        db_1.db.run("UPDATE playlist_tracks SET order_index = ? WHERE id = ?", [index, entry.id]);
    }
    return {
        ownerId: row.owner_id,
        createdAt: row.created_at,
        tracks: getPlaylistTracks(row.id),
    };
}
function deletePlaylist(ownerId, name) {
    const row = getPlaylistRow(ownerId, name);
    if (!row) {
        throw new Error("Playlist not found.");
    }
    db_1.db.run("DELETE FROM playlist_tracks WHERE playlist_id = ?", [row.id]);
    db_1.db.run("DELETE FROM playlists WHERE id = ?", [row.id]);
}
//# sourceMappingURL=playlists.js.map