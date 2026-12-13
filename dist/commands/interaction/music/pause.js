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
    name: "pause",
    description: "Pause the current track.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        if (player.paused) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "Already paused",
                    description: "The current track is already paused.",
                },
            }));
            return;
        }
        await player.pause(true);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Playback paused",
                description: "The current track has been paused.",
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=pause.js.map