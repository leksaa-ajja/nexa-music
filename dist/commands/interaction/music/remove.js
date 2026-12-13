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
    name: "remove",
    description: "Remove a track from the queue by its position.",
    inVoice: true,
    sameVoice: true,
    player: true,
    options: [
        {
            name: "position",
            description: "The queue position to remove",
            type: discord_js_1.ApplicationCommandOptionType.Integer,
            required: true,
            min_value: 1,
        },
    ],
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const position = interaction.options.getInteger("position", true);
        if (position > player.queue.length) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Queue",
                    title: "Position out of range",
                    description: `The queue only has ${player.queue.length} track${player.queue.length === 1 ? "" : "s"}.`,
                },
            }));
            return;
        }
        const removed = player.queue.remove(position - 1);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Queue",
                title: "Track removed",
                description: `Removed ${removed.info.title} from the queue.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=remove.js.map