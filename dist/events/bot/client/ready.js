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
exports.default = registerReady;
const discord_js_1 = require("discord.js");
const logger_1 = require("../../../utils/logger.js");
const topgg_1 = require("../../../utils/topgg.js");
function registerReady(client) {
    client.on(discord_js_1.Events.ClientReady, async (readyClient) => {
        client.riffy.init(readyClient.user.id);
        readyClient.user.setPresence({
            activities: [{ name: "Nexa Music v3 | /help", type: discord_js_1.ActivityType.Listening }],
            status: "online",
        });
        await (0, topgg_1.postTopggStats)(client);
        (0, logger_1.log)("success", "client", `Logged in as ${readyClient.user.tag} (v3)`);
    });
}
//# sourceMappingURL=ready.js.map