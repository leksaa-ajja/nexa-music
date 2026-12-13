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
const discord_js_1 = require("discord.js");
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "volume",
    description: "Set the playback volume.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    options: [
        {
            name: "volume",
            description: "A value between 0 and 100",
            type: discord_js_1.ApplicationCommandOptionType.Number,
            required: true,
            min_value: 0,
            max_value: 100,
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const volume = interaction.options.getNumber("volume", true);
        await player.setVolume(volume);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Volume updated",
                description: `Volume is now set to ${volume} percent.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=volume.js.map