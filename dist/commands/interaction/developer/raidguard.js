"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! join-burst protection controls.
 * Alerts only: no automatic kicks, bans, or permission changes.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const command = {
    name: "raidguard",
    description: "Configure join-burst monitoring for the Era ! development server.",
    category: "developer",
    developerOnly: true,
    guildOnly: true,
    options: [
        {
            name: "action",
            description: "Choose a join-monitoring action",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "View status", value: "status" },
                { name: "Enable monitoring", value: "enable" },
                { name: "Disable monitoring", value: "disable" },
                { name: "Set alert channel", value: "set-log" },
                { name: "Set join threshold", value: "set-threshold" },
            ],
        },
        {
            name: "channel",
            description: "Text channel for join-burst alerts",
            type: discord_js_1.ApplicationCommandOptionType.Channel,
            required: false,
            channel_types: [discord_js_1.ChannelType.GuildText, discord_js_1.ChannelType.GuildAnnouncement],
        },
        {
            name: "threshold",
            description: "Joins within 30 seconds (3–30)",
            type: discord_js_1.ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 3,
            max_value: 30,
        },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID || !client.config.developers.includes(interaction.user.id)) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: "Developer access required",
                    description: "Join-burst protection is restricted to configured Era ! developers in the development server.",
                } }));
            return;
        }
        const action = interaction.options.getString("action", true);
        const now = Date.now();
        db_1.db.run("INSERT OR IGNORE INTO era_raid_guard (guild_id, enabled, threshold, log_channel_id, updated_at) VALUES (?, 0, 8, NULL, ?)", [guild.id, now]);
        if (action === "set-log") {
            const selected = interaction.options.getChannel("channel");
            const channel = selected ? await guild.channels.fetch(selected.id).catch(() => null) : null;
            if (!(0, discord_1.isSendableChannel)(channel) || !("permissionsFor" in channel)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                        title: "Text channel required",
                        description: "Select a server text or announcement channel that Era ! can access.",
                    } }));
                return;
            }
            const me = guild.members.me ?? await guild.members.fetch(client.user.id);
            const permissions = channel.permissionsFor(me);
            if (!permissions?.has([discord_js_1.PermissionFlagsBits.ViewChannel, discord_js_1.PermissionFlagsBits.SendMessages, discord_js_1.PermissionFlagsBits.EmbedLinks])) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                        title: "Missing channel permissions",
                        description: "Era ! needs View Channel, Send Messages and Embed Links in the selected alert channel.",
                    } }));
                return;
            }
            db_1.db.run("UPDATE era_raid_guard SET log_channel_id = ?, updated_at = ? WHERE guild_id = ?", [channel.id, now, guild.id]);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: "Raid alert channel saved",
                    description: "Join-burst alerts will be sent to <#" + channel.id + ">.",
                } }));
            return;
        }
        if (action === "set-threshold") {
            const threshold = interaction.options.getInteger("threshold");
            if (!threshold || threshold < 3 || threshold > 30) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                        title: "Valid threshold required",
                        description: "Choose between 3 and 30 joins in a rolling 30-second window.",
                    } }));
                return;
            }
            db_1.db.run("UPDATE era_raid_guard SET threshold = ?, updated_at = ? WHERE guild_id = ?", [threshold, now, guild.id]);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: "Join threshold updated",
                    description: "Era ! will alert when **" + threshold + "** members join within 30 seconds.",
                } }));
            return;
        }
        const state = db_1.db.get("SELECT enabled, threshold, log_channel_id FROM era_raid_guard WHERE guild_id = ?", [guild.id]);
        if (action === "enable") {
            if (!state?.log_channel_id) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                        title: "Alert channel not configured",
                        description: "Set an alert channel with /raidguard action:set-log before enabling monitoring.",
                    } }));
                return;
            }
            db_1.db.run("UPDATE era_raid_guard SET enabled = 1, updated_at = ? WHERE guild_id = ?", [now, guild.id]);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: "Join-burst monitoring enabled",
                    description: "Era ! will monitor member joins and alert when the configured threshold is reached. No members will be automatically punished.",
                    lines: ["Threshold: **" + state.threshold + " joins / 30 seconds**", "Alert channel: <#" + state.log_channel_id + ">"],
                } }));
            return;
        }
        if (action === "disable") {
            db_1.db.run("UPDATE era_raid_guard SET enabled = 0, updated_at = ? WHERE guild_id = ?", [now, guild.id]);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: "Join-burst monitoring disabled",
                    description: "New member joins will no longer trigger raid alerts.",
                } }));
            return;
        }
        await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                eyebrow: "ERA ! / SECURITY",
                title: "Join-Burst Monitor",
                lines: [
                    "Status: **" + (state?.enabled ? "Enabled" : "Disabled") + "**",
                    "Threshold: **" + (state?.threshold ?? 8) + " joins / 30 seconds**",
                    "Alert channel: " + (state?.log_channel_id ? "<#" + state.log_channel_id + ">" : "Not configured"),
                    "",
                    "This is alert-only protection. It does not automatically kick, ban, or lock channels.",
                ],
            } }));
    },
};
exports.default = command;
//# sourceMappingURL=raidguard.js.map