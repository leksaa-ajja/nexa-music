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
exports.is247Enabled = is247Enabled;
exports.getEnabled247Guilds = getEnabled247Guilds;
exports.set247Enabled = set247Enabled;
const db_1 = require("./db.js");
function is247Enabled(guildId) {
    const row = db_1.db.get("SELECT stay_247 FROM guild_settings WHERE guild_id = ?", [guildId]);
    return Boolean(row?.stay_247);
}
function getEnabled247Guilds() {
    return db_1.db.all(`
      SELECT guild_id, stay_247, voice_channel_id, text_channel_id
      FROM guild_settings
      WHERE stay_247 = 1
    `).map((row) => ({
        guildId: row.guild_id,
        enabled: Boolean(row.stay_247),
        voiceChannelId: row.voice_channel_id ?? undefined,
        textChannelId: row.text_channel_id ?? undefined,
    }));
}
function set247Enabled(guildId, enabled, voiceChannelId, textChannelId) {
    const now = new Date().toISOString();
    db_1.db.run(`
      INSERT INTO guild_settings (guild_id, stay_247, voice_channel_id, text_channel_id, updated_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(guild_id) DO UPDATE SET
        stay_247 = excluded.stay_247,
        voice_channel_id = excluded.voice_channel_id,
        text_channel_id = excluded.text_channel_id,
        updated_at = excluded.updated_at
    `, [
        guildId,
        enabled ? 1 : 0,
        enabled ? (voiceChannelId ?? null) : null,
        enabled ? (textChannelId ?? null) : null,
        now,
    ]);
}
//# sourceMappingURL=guildSettings.js.map