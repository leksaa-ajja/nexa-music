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
const convert_1 = require("../../../utils/convert.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "seek",
    description: "Jump to a specific position in the current track.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    options: [
        {
            name: "position",
            description: "A timestamp such as 1:30 or 00:02:10",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const rawPosition = interaction.options.getString("position", true);
        const position = (0, convert_1.convertHmsToMs)(rawPosition);
        const max = player.current.info.length;
        if (Number.isNaN(position) || position < 0 || position > max) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "Invalid seek position",
                    description: `Use a timestamp between 0:00 and ${(0, discord_1.formatDuration)(max)}.`,
                },
            }));
            return;
        }
        player.seek(position);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Position updated",
                description: `Moved playback to ${(0, discord_1.formatDuration)(position)}.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=seek.js.map