"use strict";
/**
 * Project: Era Manager
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
const discord_1 = require("../../utils/discord.js");
const command = {
    name: "era",
    description: "Show Era Manager bot information.",
    slashcmd: true,
    prefixcmd: true,
    aliases: ["em"],
    async run(_client, interaction) {
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Era Manager",
                title: "Era Manager",
                lines: [
                    "Era Manager music and server controls.",
                    "Slash: /era",
                    "Prefix: use your server prefix followed by era.",
                    "Powered by Riffy + Lavalink v4.",
                ],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=nexa.js.map