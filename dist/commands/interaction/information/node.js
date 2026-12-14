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
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
function getNodes(client) {
    return Array.from(client.riffy.nodes.values());
}
function describeNode(node, index) {
    const memory = node.stats?.memory;
    const cpu = node.stats?.cpu;
    const isConnected = node.connected ?? node.isConnected ?? false;
    const ping = typeof node.ping === "number" && node.ping >= 0 ? `${node.ping}ms` : "Unavailable";
    const lastStatsAgeMs = typeof node.lastStats === "number" ? Date.now() - node.lastStats : undefined;
    const statsFreshness = typeof lastStatsAgeMs === "number" ? `${Math.max(0, Math.floor(lastStatsAgeMs / 1000))}s ago` : "Unavailable";
    const endpoint = node.restUrl ?? (node.host ? `${node.secure ? "https" : "http"}://${node.host}:${node.port ?? 2333}` : "Unavailable");
    return [
        `Node: ${node.name ?? node.info?.identifier ?? `Node ${index + 1}`}`,
        `Status: ${isConnected ? "Connected" : "Disconnected"}`,
        `Session: ${node.sessionId ?? "Unavailable"}`,
        `Endpoint: ${endpoint}`,
        `Ping: ${ping}`,
        `Players: ${node.stats?.players ?? 0}`,
        `Playing players: ${node.stats?.playingPlayers ?? 0}`,
        `Uptime: ${node.stats?.uptime ? `${Math.floor(node.stats.uptime / 1000)}s` : "Unavailable"}`,
        `Stats updated: ${statsFreshness}`,
        `CPU cores: ${cpu?.cores ?? "Unavailable"}`,
        `System load: ${((cpu?.systemLoad ?? 0) * 100).toFixed(2)}%`,
        `Lavalink load: ${((cpu?.lavalinkLoad ?? 0) * 100).toFixed(2)}%`,
        `Memory used: ${((memory?.used ?? 0) / 1024 / 1024).toFixed(2)} MB`,
        `Memory free: ${((memory?.free ?? 0) / 1024 / 1024).toFixed(2)} MB`,
    ];
}
function navigation(page, pages) {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("node_prev").setLabel("Previous").setStyle(discord_js_1.ButtonStyle.Secondary).setDisabled(page === 0), new discord_js_1.ButtonBuilder().setCustomId("node_next").setLabel("Next").setStyle(discord_js_1.ButtonStyle.Secondary).setDisabled(page === pages - 1), new discord_js_1.ButtonBuilder().setCustomId("node_refresh").setLabel("Refresh").setStyle(discord_js_1.ButtonStyle.Primary));
}
function disabledNavigation() {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("node_prev").setLabel("Previous").setStyle(discord_js_1.ButtonStyle.Secondary).setDisabled(true), new discord_js_1.ButtonBuilder().setCustomId("node_next").setLabel("Next").setStyle(discord_js_1.ButtonStyle.Secondary).setDisabled(true), new discord_js_1.ButtonBuilder().setCustomId("node_refresh").setLabel("Refresh").setStyle(discord_js_1.ButtonStyle.Primary).setDisabled(true));
}
const command = {
    name: "node",
    description: "Inspect Lavalink node health and load.",
    async run(client, interaction) {
        let nodes = getNodes(client);
        if (nodes.length === 0) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Era Manager",
                    title: "No nodes available",
                    description: "There are no Lavalink nodes connected right now.",
                },
            }));
            return;
        }
        let page = 0;
        const render = (locked = false) => (0, discord_1.panelEdit)({
            panel: {
                eyebrow: "Era Manager",
                title: `Node diagnostics ${page + 1}/${nodes.length}`,
                lines: nodes[page] ? describeNode(nodes[page], page) : ["Node data is unavailable. Press refresh."],
            },
            components: [locked ? disabledNavigation() : navigation(page, nodes.length)],
        });
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Era Manager",
                title: `Node diagnostics ${page + 1}/${nodes.length}`,
                lines: nodes[page] ? describeNode(nodes[page], page) : ["Node data is unavailable. Press refresh."],
            },
            components: [navigation(page, nodes.length)],
        }));
        const response = await interaction.fetchReply();
        const collector = response.createMessageComponentCollector({ time: 120_000 });
        collector.on("collect", async (buttonInteraction) => {
            if (!buttonInteraction.isButton()) {
                return;
            }
            if (buttonInteraction.user.id !== interaction.user.id) {
                await buttonInteraction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Restricted",
                        title: "This control is locked",
                        description: "Only the user who opened this panel can use it.",
                    },
                }));
                return;
            }
            if (buttonInteraction.customId === "node_prev") {
                page = Math.max(0, page - 1);
            }
            if (buttonInteraction.customId === "node_next") {
                page = Math.min(nodes.length - 1, page + 1);
            }
            if (buttonInteraction.customId === "node_refresh") {
                nodes = getNodes(client);
                if (nodes.length === 0) {
                    await buttonInteraction.update((0, discord_1.panelEdit)({
                        panel: {
                            eyebrow: "Era Manager",
                            title: "No nodes available",
                            description: "There are no Lavalink nodes connected right now.",
                        },
                        components: [disabledNavigation()],
                    }));
                    collector.stop("no_nodes");
                    return;
                }
                page = Math.min(page, Math.max(nodes.length - 1, 0));
            }
            await buttonInteraction.update(render(false));
        });
        collector.on("end", async () => {
            await response.edit(render(true)).catch(() => undefined);
        });
    },
};
exports.default = command;
//# sourceMappingURL=node.js.map