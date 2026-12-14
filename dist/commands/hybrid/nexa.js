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
    description: "Open the Era Manager information or developer panel.",
    slashcmd: true,
    prefixcmd: true,
    aliases: ["em"],
    async run(client, interaction) {
        const isDeveloper = client.config.developers.includes(interaction.user.id);
        if (isDeveloper) {
            const shardIds = client.shard?.ids.join(", ") ?? "0";
            const shardCount = client.shard?.count ?? 1;
            const uptimeSeconds = Math.floor((client.uptime ?? 0) / 1000);
            const uptime = [
                Math.floor(uptimeSeconds / 86400),
                Math.floor((uptimeSeconds % 86400) / 3600),
                Math.floor((uptimeSeconds % 3600) / 60),
                uptimeSeconds % 60,
            ];
            const uptimeText = uptime[0] > 0
                ? `${uptime[0]}d ${uptime[1]}h ${uptime[2]}m`
                : uptime[1] > 0
                    ? `${uptime[1]}h ${uptime[2]}m ${uptime[3]}s`
                    : `${uptime[2]}m ${uptime[3]}s`;
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Era Manager / Developer",
                    title: "Developer Control Panel",
                    description: "Private bot-owner dashboard. Only configured developers can see this panel.",
                    lines: [
                        "**Runtime**",
                        `Status: ${client.isReady() ? "Online" : "Starting"}`,
                        `Uptime: ${uptimeText}`,
                        `Ping: ${Math.round(client.ws.ping)} ms`,
                        "",
                        "**Bot overview**",
                        `Servers: ${client.guilds.cache.size}`,
                        `Cached users: ${client.users.cache.size}`,
                        `Shard: ${shardIds} / ${shardCount}`,
                        "",
                        "**Developer commands**",
                        `/shards — shard and cache details`,
                        `/eval — runtime evaluation (developer restricted)`,
                        "",
                        "**Access configuration**",
                        "Set DEVELOPER_IDS in the hosting environment to a comma-separated list of Discord user IDs.",
                    ],
                },
            }));
            return;
        }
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