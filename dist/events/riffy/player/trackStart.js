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
exports.default = registerTrackStart;
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
function controlsRow(paused = false) {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("player_toggle_pause").setLabel(paused ? "Resume" : "Pause").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("player_skip").setLabel("Skip").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId("player_stop").setLabel("Stop").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId("player_queue").setLabel("Queue").setStyle(discord_js_1.ButtonStyle.Secondary));
}
function registerTrackStart(client) {
    client.riffy.on("trackStart", async (rawPlayer, rawTrack) => {
        const player = rawPlayer;
        const track = rawTrack;
        const channel = client.channels.cache.get(player.textChannel);
        if (!channel || !("send" in channel) || typeof channel.send !== "function") {
            return;
        }
        const panel = (0, discord_1.buildPanel)({
            eyebrow: "Nexa Music",
            title: "Now Playing",
            imageUrl: track.info.thumbnail,
            lines: [
                `[${(0, discord_1.truncate)(track.info.title || "Unknown title", 70)}](${track.info.uri})`,
                `Artist: ${(0, discord_1.truncate)(track.info.author || "Unknown artist", 48)}`,
                `Duration: ${(0, discord_1.formatTrackDuration)(track)}`,
                `Requested by: ${track.info.requester?.user.username ?? "Unknown user"}`,
            ],
        });
        panel.addActionRowComponents(controlsRow(player.paused));
        const message = await channel.send({
            flags: discord_js_1.MessageFlags.IsComponentsV2,
            components: [panel],
        });
        player.message = message;
    });
}
//# sourceMappingURL=trackStart.js.map