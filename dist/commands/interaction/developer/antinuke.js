"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! anti-nuke configuration for the development server.
 * This first-stage module monitors and alerts; it does not auto-punish users.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const STAFF_ROLE_ID = process.env.DEVELOPER_STAFF_ROLE_ID ?? process.env.MODERATOR_ROLE_ID ?? "";
const command = {
    name: "antinuke",
    description: "Configure anti-nuke monitoring for the Era ! development server.",
    category: "developer",
    guildOnly: true,
    options: [
        { name: "action", description: "Anti-nuke setting", type: discord_js_1.ApplicationCommandOptionType.String, required: true, choices: [
                { name: "View status", value: "status" },
                { name: "Enable monitoring", value: "enable" },
                { name: "Disable monitoring", value: "disable" },
                { name: "Set alert channel", value: "set-log" },
                { name: "Set action threshold", value: "set-threshold" },
            ] },
        { name: "channel", description: "Channel for security alerts", type: discord_js_1.ApplicationCommandOptionType.Channel, required: false, channel_types: [discord_js_1.ChannelType.GuildText, discord_js_1.ChannelType.GuildAnnouncement] },
        { name: "threshold", description: "Alert after this many risky actions (2–10)", type: discord_js_1.ApplicationCommandOptionType.Integer, required: false, min_value: 2, max_value: 10 },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        const member = interaction.member;
        const operator = client.config.developers.includes(interaction.user.id) ||
            Boolean(STAFF_ROLE_ID && member.roles.cache.has(STAFF_ROLE_ID));
        if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID || !operator) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Access denied", description: "Anti-nuke settings are restricted to authorized operators in the configured development server." } }));
            return;
        }
        db_1.db.run("INSERT OR IGNORE INTO era_security_config (guild_id, enabled, threshold, log_channel_id, updated_at) VALUES (?, 0, 3, NULL, ?)", [guild.id, Date.now()]);
        const action = interaction.options.getString("action", true);
        const channel = interaction.options.getChannel("channel");
        const threshold = interaction.options.getInteger("threshold");
        if (action === "enable") {
            const botMember = guild.members.me;
            if (!botMember?.permissions.has("ViewAuditLog")) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "View Audit Log permission required", description: "Grant Era ! the View Audit Log permission before enabling anti-nuke monitoring." } }));
                return;
            }
            const currentConfig = db_1.db.get("SELECT log_channel_id FROM era_security_config WHERE guild_id = ?", [guild.id]);
            if (!currentConfig?.log_channel_id) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Alert channel required", description: "Set an alert channel with the set-log action before enabling anti-nuke monitoring." } }));
                return;
            }
            const alertChannel = await client.channels.fetch(currentConfig.log_channel_id).catch(() => null);
            const alertPermissions = alertChannel && "permissionsFor" in alertChannel
                ? alertChannel.permissionsFor(botMember)
                : null;
            if (!alertPermissions?.has(["ViewChannel", "SendMessages", "EmbedLinks"])) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Alert channel permissions missing", description: "Era ! needs View Channel, Send Messages and Embed Links in the configured alert channel." } }));
                return;
            }
            db_1.db.run("UPDATE era_security_config SET enabled = 1, updated_at = ? WHERE guild_id = ?", [Date.now(), guild.id]);
        }
        else if (action === "disable") {
            db_1.db.run("UPDATE era_security_config SET enabled = 0, updated_at = ? WHERE guild_id = ?", [Date.now(), guild.id]);
        }
        else if (action === "set-log") {
            if (!channel) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Text channel required", description: "Select a server text channel for security alerts." } }));
                return;
            }
            db_1.db.run("UPDATE era_security_config SET log_channel_id = ?, updated_at = ? WHERE guild_id = ?", [channel.id, Date.now(), guild.id]);
        }
        else if (action === "set-threshold") {
            if (threshold === null) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Threshold required", description: "Choose a threshold between 2 and 10 risky actions." } }));
                return;
            }
            db_1.db.run("UPDATE era_security_config SET threshold = ?, updated_at = ? WHERE guild_id = ?", [threshold, Date.now(), guild.id]);
        }
        const config = db_1.db.get("SELECT enabled, threshold, log_channel_id FROM era_security_config WHERE guild_id = ?", [guild.id]);
        await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                eyebrow: "ERA ! / SECURITY",
                title: action === "status" ? "Anti-Nuke Status" : "Security settings updated",
                lines: [
                    "Monitoring: " + (config.enabled ? "**Enabled**" : "**Disabled**"),
                    "Alert threshold: **" + config.threshold + " actions / 15 seconds**",
                    "Alert channel: " + (config.log_channel_id ? "<#" + config.log_channel_id + ">" : "**Not configured**"),
                    "",
                    "This module currently detects and reports suspicious audit-log bursts. It does not automatically punish members.",
                ],
            } }));
    },
};
exports.default = command;
//# sourceMappingURL=antinuke.js.map