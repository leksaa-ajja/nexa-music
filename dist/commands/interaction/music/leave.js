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
    name: "leave",
    description: "Disconnect the bot from the current voice channel.",
    inVoice: true,
    sameVoice: true,
    player: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const channelId = player.voiceChannel;
        player.queue.clear();
        await player.destroy();
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Voice state",
                title: "Disconnected",
                description: `Left ${(0, discord_1.voiceMention)(channelId)} and cleared the queue.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=leave.js.map