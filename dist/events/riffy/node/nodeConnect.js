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
exports.default = registerNodeConnect;
const guildSettings_1 = require("../../../storage/guildSettings.js");
const logger_1 = require("../../../utils/logger.js");
const restoringGuilds = new Set();
function registerNodeConnect(client) {
    client.riffy.on("nodeConnect", async (node) => {
        (0, logger_1.log)("success", "riffy", `Node connected: ${node.name ?? "unknown"}`);
        for (const settings of (0, guildSettings_1.getEnabled247Guilds)()) {
            if (restoringGuilds.has(settings.guildId) || client.riffy.players.has(settings.guildId)) {
                continue;
            }
            if (!settings.voiceChannelId || !settings.textChannelId) {
                (0, logger_1.log)("warn", "riffy", `Skipping 24/7 restore for ${settings.guildId}: missing saved channel ids`);
                continue;
            }
            const guild = client.guilds.cache.get(settings.guildId);
            const voiceChannel = guild?.channels.cache.get(settings.voiceChannelId);
            const textChannel = guild?.channels.cache.get(settings.textChannelId);
            if (!guild || !voiceChannel || !textChannel) {
                (0, guildSettings_1.set247Enabled)(settings.guildId, false);
                (0, logger_1.log)("warn", "riffy", `Disabled 24/7 restore for ${settings.guildId}: saved channels are no longer available`);
                continue;
            }
            restoringGuilds.add(settings.guildId);
            try {
                await client.riffy.createConnection({
                    guildId: settings.guildId,
                    voiceChannel: settings.voiceChannelId,
                    textChannel: settings.textChannelId,
                    deaf: true,
                });
                (0, logger_1.log)("info", "riffy", `Restored 24/7 voice connection for guild ${settings.guildId}`);
            }
            catch (error) {
                (0, logger_1.log)("warn", "riffy", `Failed to restore 24/7 voice connection for guild ${settings.guildId}`, error);
            }
            finally {
                restoringGuilds.delete(settings.guildId);
            }
        }
    });
}
//# sourceMappingURL=nodeConnect.js.map