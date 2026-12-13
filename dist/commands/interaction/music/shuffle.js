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
    name: "shuffle",
    description: "Shuffle the remaining queue order.",
    inVoice: true,
    sameVoice: true,
    player: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        if (player.queue.length < 2) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Queue",
                    title: "Not enough tracks",
                    description: "Add at least two tracks to the queue before shuffling.",
                },
            }));
            return;
        }
        player.queue.shuffle();
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Queue",
                title: "Queue shuffled",
                description: `Shuffled ${player.queue.length} queued tracks.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=shuffle.js.map