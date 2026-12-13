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
    name: "loop",
    description: "Change the loop mode for the player.",
    inVoice: true,
    sameVoice: true,
    player: true,
    options: [
        {
            name: "mode",
            description: "Loop mode to apply",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "Off", value: "none" },
                { name: "Track", value: "track" },
                { name: "Queue", value: "queue" },
            ],
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const mode = interaction.options.getString("mode", true);
        await player.setLoop(mode);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Loop mode updated",
                description: `Loop mode is now set to ${mode}.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=loop.js.map