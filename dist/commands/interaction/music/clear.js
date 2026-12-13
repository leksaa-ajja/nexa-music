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
    name: "clear",
    description: "Clear every track waiting in the queue.",
    inVoice: true,
    sameVoice: true,
    player: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const removed = player.queue.length;
        player.queue.clear();
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Queue",
                title: "Queue cleared",
                description: removed === 0 ? "The queue was already empty." : `Removed ${removed} queued track${removed === 1 ? "" : "s"}.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=clear.js.map