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
exports.default = registerTrackEnd;
const discord_1 = require("../../../utils/discord.js");
function registerTrackEnd(client) {
    client.riffy.on("trackEnd", async (rawPlayer, rawTrack, rawReason) => {
        const player = rawPlayer;
        const track = rawTrack;
        const reason = typeof rawReason === "string" ? rawReason : "finished";
        const channel = client.channels.cache.get(player.textChannel);
        if (!channel || !("send" in channel) || typeof channel.send !== "function") {
            return;
        }
        await channel.send((0, discord_1.panelMessage)({
            panel: {
                eyebrow: "Nexa Music",
                title: "Track Ended",
                lines: [
                    `Track: ${track?.info.title ?? "Unknown track"}`,
                    `Reason: ${reason}`,
                    `Remaining queue: ${player.queue.length}`,
                ],
                subtle: true,
            },
        })).catch(() => undefined);
    });
}
//# sourceMappingURL=trackEnd.js.map