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
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "about",
    description: "Show an overview of the bot and its current reach.",
    async run(client, interaction) {
        const guilds = client.guilds.cache.size;
        const users = client.guilds.cache.reduce((total, guild) => total + guild.memberCount, 0);
        const players = client.riffy.players.size;
        const connectedNodes = client.riffy.nodes.filter((node) => node.isConnected).size;
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Era Manager",
                title: "About Era Manager",
                lines: [
                    "Era Manager v3 is a Discord playback bot powered by Lavalink v4 and Riffy.",
                    `Servers connected: ${guilds}`,
                    `Users reached: ${users}`,
                    `Active players: ${players}`,
                    `Connected nodes: ${connectedNodes}`,
                    `Uptime: ${days}d ${hours}h ${minutes}m`,
                    `Gateway latency: ${client.ws.ping}ms`,
                    `Runtime: ${process.version}`,
                ],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=about.js.map