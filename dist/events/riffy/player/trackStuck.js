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
exports.default = registerTrackStuck;
const discord_1 = require("../../../utils/discord.js");
function registerTrackStuck(client) {
    client.riffy.on("trackStuck", async (rawPlayer, rawTrack, thresholdMs) => {
        const player = rawPlayer;
        const track = rawTrack;
        const channel = client.channels.cache.get(player.textChannel);
        if (!channel || !("send" in channel) || typeof channel.send !== "function") {
            return;
        }
        await channel.send((0, discord_1.panelMessage)({
            panel: {
                eyebrow: "Nexa Music",
                title: "Track Stuck",
                lines: [
                    `Track: ${track?.info.title ?? "Unknown track"}`,
                    `Threshold: ${typeof thresholdMs === "number" ? `${thresholdMs}ms` : "Unavailable"}`,
                ],
            },
        })).catch(() => undefined);
    });
}
//# sourceMappingURL=trackStuck.js.map