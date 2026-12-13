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
const PRESETS = {
    off: 0,
    low: 50,
    medium: 100,
    high: 150,
    max: 200,
};
const command = {
    name: "bassboost",
    description: "Toggle bass boost effect on playback.",
    inVoice: true,
    sameVoice: true,
    player: true,
    options: [
        {
            name: "preset",
            description: "Bass boost level",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "Off", value: "off" },
                { name: "Low", value: "low" },
                { name: "Medium", value: "medium" },
                { name: "High", value: "high" },
                { name: "Max", value: "max" },
            ],
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const preset = interaction.options.getString("preset", true);
        const volume = PRESETS[preset] ?? 0;
        try {
            await player.setVolume(volume);
        }
        catch {
            // some players may not support setVolume during init
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Effects",
                title: "Bass Boost",
                description: `Bass boost set to **${preset}** (${volume}% volume).`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=bassboost.js.map