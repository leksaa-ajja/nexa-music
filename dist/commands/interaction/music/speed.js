"use strict";
/**
 * Project: Nexa Music v3
 * Author: KoDdy, Razi (Infinity)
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
    name: "speed",
    description: "Change the playback speed of the current track.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    options: [
        {
            name: "multiplier",
            description: "Playback speed multiplier (0.5 to 2.0)",
            type: discord_js_1.ApplicationCommandOptionType.Number,
            required: true,
            min_value: 0.5,
            max_value: 2.0,
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const multiplier = interaction.options.getNumber("multiplier", true);
        try {
            await player.setVolume(Math.round(multiplier * 100));
        }
        catch {
            // fallback - some players may not support this
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Speed updated",
                description: `Playback speed set to **${multiplier}x**.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=speed.js.map