"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerCommunityPanels;
/**
 * Persistent bug-report and suggestion panels.
 * Button submissions open Discord modals and route to the configured staff channels.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const logger_1 = require("../../../utils/logger.js");
const REPORT_PANEL_CHANNEL = "1575993081407344761";
const SUGGESTION_PANEL_CHANNEL = "1575993080820142181";
function actionRow(id, label, emoji) {
    return [new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId(id).setLabel(label).setEmoji(emoji).setStyle(discord_js_1.ButtonStyle.Primary))];
}
async function publishPanel(client, key, channelId, title, description, buttonId, buttonLabel, emoji) {
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel || channel.type !== discord_js_1.ChannelType.GuildText) {
        (0, logger_1.log)("warn", "community", key + " panel channel is unavailable");
        return;
    }
    const textChannel = channel;
    const components = actionRow(buttonId, buttonLabel, emoji);
    const panel = {
        panel: { title, description, lines: ["Press the button below and complete the short form. Your submission will be forwarded to the team."] },
        components,
    };
    const saved = db_1.db.get("SELECT channel_id, message_id FROM community_panels WHERE panel_key = ?", [key]);
    const savedMessage = saved?.channel_id === channelId
        ? await textChannel.messages.fetch(saved.message_id).catch(() => null)
        : null;
    const recent = await textChannel.messages.fetch({ limit: 100 });
    const matching = [...recent.values()]
        .filter((message) => message.author.id === client.user?.id
        && message.components.some((row) => "components" in row && row.components.some((component) => "customId" in component && component.customId === buttonId)))
        .sort((a, b) => b.createdTimestamp - a.createdTimestamp);
    const existing = savedMessage ?? matching[0] ?? null;
    // Keep one canonical panel for this feature and clean up older duplicates.
    await Promise.all(matching.filter((message) => message.id !== existing?.id)
        .map((message) => message.delete().catch(() => null)));
    if (existing) {
        await existing.edit((0, discord_1.panelEdit)(panel));
        db_1.db.run("UPDATE community_panels SET channel_id = ?, message_id = ? WHERE panel_key = ?", [channelId, existing.id, key]);
    }
    else {
        const sent = await textChannel.send((0, discord_1.panelMessage)(panel));
        db_1.db.run("INSERT INTO community_panels (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", [key, channelId, sent.id]);
    }
}
function registerCommunityPanels(client) {
    client.on(discord_js_1.Events.ClientReady, async () => {
        if (client.shard && !client.shard.ids.includes(0))
            return;
        await Promise.all([
            publishPanel(client, "report", REPORT_PANEL_CHANNEL, "Bug Reports", "Found a bug or something not working correctly? Let the ERA MANAGER team know.", "era_community:report", "Submit Bug Report", "🐛"),
            publishPanel(client, "suggestion", SUGGESTION_PANEL_CHANNEL, "Suggestions", "Have an idea that could make ERA MANAGER better? Share it with the team.", "era_community:suggestion", "Submit Suggestion", "💡"),
        ]).catch((error) => (0, logger_1.log)("error", "community", "Could not publish community panels", error));
    });
    client.on(discord_js_1.Events.InteractionCreate, async (interaction) => {
        if (interaction.isButton() && (interaction.customId === "era_community:report" || interaction.customId === "era_community:suggestion")) {
            const isReport = interaction.customId.endsWith("report");
            const modal = new discord_js_1.ModalBuilder()
                .setCustomId(isReport ? "era_community_modal:report" : "era_community_modal:suggestion")
                .setTitle(isReport ? "Submit a Bug Report" : "Submit a Suggestion");
            const title = new discord_js_1.TextInputBuilder()
                .setCustomId("title")
                .setLabel(isReport ? "Bug summary" : "Suggestion title")
                .setStyle(discord_js_1.TextInputStyle.Short)
                .setRequired(true)
                .setMaxLength(100);
            const details = new discord_js_1.TextInputBuilder()
                .setCustomId("details")
                .setLabel(isReport ? "What happened? Include steps if possible." : "Explain your idea and how it should work.")
                .setStyle(discord_js_1.TextInputStyle.Paragraph)
                .setRequired(true)
                .setMaxLength(1800);
            modal.addComponents(new discord_js_1.ActionRowBuilder().addComponents(title), new discord_js_1.ActionRowBuilder().addComponents(details));
            await interaction.showModal(modal);
            return;
        }
        if (interaction.isModalSubmit() && (interaction.customId === "era_community_modal:report" || interaction.customId === "era_community_modal:suggestion")) {
            const isReport = interaction.customId.endsWith("report");
            const destination = isReport ? REPORT_PANEL_CHANNEL : SUGGESTION_PANEL_CHANNEL;
            const title = interaction.fields.getTextInputValue("title").trim();
            const details = interaction.fields.getTextInputValue("details").trim();
            const channel = await client.channels.fetch(destination).catch(() => null);
            if (!channel || channel.type !== discord_js_1.ChannelType.GuildText) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Submission unavailable", description: "The team channel is unavailable right now. Please try again later." } }));
                return;
            }
            await channel.send({
                ...(0, discord_1.panelMessage)({ panel: { title: isReport ? "New Bug Report" : "New Suggestion", lines: [
                            "**Title:** " + title,
                            "**Submitted by:** <@" + interaction.user.id + "> (`" + interaction.user.id + "`)",
                            "**Server:** " + (interaction.guild?.name ?? "Unknown"),
                            "",
                            "**Details**",
                            details,
                        ] } }),
                allowedMentions: { parse: [], users: [] },
            });
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: isReport ? "Report submitted" : "Suggestion submitted", description: "Thank you. Your submission has been delivered to the ERA MANAGER team." } }));
        }
    });
}
//# sourceMappingURL=communityPanels.js.map