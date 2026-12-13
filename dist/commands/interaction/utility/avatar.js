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
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "avatar",
    description: "Show a user's avatar.",
    options: [{ name: "user", description: "User to inspect", type: discord_js_1.ApplicationCommandOptionType.User, required: false }],
    async run(_client, interaction) {
        const user = interaction.options.getUser?.("user") ?? interaction.user;
        await interaction.reply((0, discord_1.panelReply)({ panel: { eyebrow: "Utility", title: `${user.username}'s avatar`, imageUrl: user.displayAvatarURL({ size: 1024 }), lines: [`User ID: ${user.id}`] } }));
    },
};
exports.default = command;
//# sourceMappingURL=avatar.js.map