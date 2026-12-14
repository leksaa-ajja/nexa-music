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
const node_util_1 = require("node:util");
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "eval",
    description: "Evaluate JavaScript in the current runtime.",
    developerOnly: true,
    options: [
        {
            name: "code",
            description: "Code to evaluate",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async run(_client, interaction) {
        const code = interaction.options.getString("code", true);
        try {
            const result = await Promise.resolve(eval(code));
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Era ! / Developer", title: "Evaluation complete", lines: [(0, discord_1.truncate)((0, node_util_1.inspect)(result, { depth: 2 }), 1800)] } }));
        }
        catch (error) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Developer", title: "Evaluation failed", description: error instanceof Error ? error.message : String(error) } }));
        }
    },
};
exports.default = command;
//# sourceMappingURL=eval.js.map