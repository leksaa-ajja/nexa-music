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
    name: "previous",
    description: "Replay the previous track if one exists.",
    inVoice: true,
    sameVoice: true,
    player: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const previous = player.previous;
        if (!previous) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "No previous track",
                    description: "There is no previous track stored for this player.",
                },
            }));
            return;
        }
        player.queue.unshift(player.current ?? previous);
        player.queue.unshift(previous);
        await player.stop();
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Replaying previous track",
                description: `Queued ${previous.info.title} to play again.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=previous.js.map