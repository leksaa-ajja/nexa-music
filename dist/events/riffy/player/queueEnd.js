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
exports.default = registerQueueEnd;
const discord_1 = require("../../../utils/discord.js");
const guildSettings_1 = require("../../../storage/guildSettings.js");
function registerQueueEnd(client) {
    client.riffy.on("queueEnd", async (rawPlayer) => {
        const initialPlayer = rawPlayer;
        // Queue/end events can race with pause/resume and next-track transitions.
        // Re-check player state after a short grace period before destructive actions.
        await new Promise((resolve) => setTimeout(resolve, 1200));
        const player = client.riffy.players.get(initialPlayer.guildId) ?? initialPlayer;
        const channel = client.channels.cache.get(player.textChannel);
        if (!channel || !("send" in channel) || typeof channel.send !== "function") {
            return;
        }
        if (player.paused || player.playing || player.queue.length > 0) {
            return;
        }
        if (player.isAutoplay && typeof player.autoplay === "function") {
            // Riffy keeps the last played track on `current`, but autoplay relies on `previous`.
            // Clearing `current` here avoids treating a finished track as active playback.
            player.current = undefined;
            await player.autoplay(player);
            return;
        }
        if ((0, guildSettings_1.is247Enabled)(player.guildId)) {
            await channel.send((0, discord_1.panelMessage)({
                panel: {
                    eyebrow: "Nexa Music",
                    title: "Queue Ended",
                    description: "24/7 mode is enabled, so I will stay connected and wait for new tracks.",
                },
            })).catch(() => undefined);
            return;
        }
        if (player.message) {
            await player.message.delete().catch(() => undefined);
        }
        await player.destroy();
        await channel.send((0, discord_1.panelMessage)({
            panel: {
                eyebrow: "Nexa Music",
                title: "Queue Ended",
                description: "The queue finished and the player disconnected.",
            },
        })).catch(() => undefined);
    });
}
//# sourceMappingURL=queueEnd.js.map