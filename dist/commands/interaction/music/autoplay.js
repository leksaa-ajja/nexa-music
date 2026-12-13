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
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "autoplay",
    description: "Turn autoplay on or off for the current player.",
    inVoice: true,
    sameVoice: true,
    player: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        if (!player) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "No active player",
                    description: "Start playback before changing autoplay.",
                },
            }));
            return;
        }
        player.isAutoplay = !player.isAutoplay;
        if (player.isAutoplay &&
            !player.playing &&
            !player.paused &&
            player.queue.length === 0 &&
            player.previous &&
            typeof player.autoplay === "function") {
            player.current = undefined;
            await player.autoplay(player);
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Autoplay updated",
                description: `Autoplay is now ${player.isAutoplay ? "enabled" : "disabled"}.`,
            },
            ephemeral: true,
        }));
    },
};
exports.default = command;
//# sourceMappingURL=autoplay.js.map