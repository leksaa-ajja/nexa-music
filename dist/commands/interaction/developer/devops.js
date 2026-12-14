"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! developer operations.
 * Maintenance state and controlled developer announcements for the development server.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const command = {
    name: "devops",
    description: "Manage Era ! development-server operations.",
    category: "developer",
    guildOnly: true,
    options: [
        {
            name: "action",
            description: "Choose an operations action",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "View operational status", value: "status" },
                { name: "Enable maintenance mode", value: "maintenance-on" },
                { name: "Disable maintenance mode", value: "maintenance-off" },
                { name: "Publish developer announcement", value: "announce" },
            ],
        },
        {
            name: "reason",
            description: "Maintenance reason or announcement text",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: false,
            max_length: 1500,
        },
        {
            name: "channel",
            description: "Destination channel for an announcement",
            type: discord_js_1.ApplicationCommandOptionType.Channel,
            required: false,
            channel_types: [discord_js_1.ChannelType.GuildText, discord_js_1.ChannelType.GuildAnnouncement],
        },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        if (!guild ||
            interaction.guildId !== DEVELOPMENT_GUILD_ID ||
            !client.config.developers.includes(interaction.user.id)) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Developer access required",
                    description: "Developer operations are restricted to configured bot developers in the Era ! development server.",
                },
            }));
            return;
        }
        const action = interaction.options.getString("action", true);
        const reason = interaction.options.getString("reason")?.trim() ?? "";
        const now = Date.now();
        db_1.db.run("INSERT OR IGNORE INTO era_ops_state (guild_id, maintenance_enabled, maintenance_reason, updated_by, updated_at) VALUES (?, 0, NULL, NULL, ?)", [guild.id, now]);
        if (action === "maintenance-on" || action === "maintenance-off") {
            if (action === "maintenance-on" && !reason) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        title: "Maintenance reason required",
                        description: "Provide a short reason so the operations record explains why maintenance was enabled.",
                    },
                }));
                return;
            }
            const enabled = action === "maintenance-on" ? 1 : 0;
            db_1.db.run("UPDATE era_ops_state SET maintenance_enabled = ?, maintenance_reason = ?, updated_by = ?, updated_at = ? WHERE guild_id = ?", [enabled, enabled ? reason : null, interaction.user.id, now, guild.id]);
            db_1.db.run("INSERT INTO era_ops_events (guild_id, actor_id, event_type, details, created_at) VALUES (?, ?, ?, ?, ?)", [guild.id, interaction.user.id, action, enabled ? reason : "Maintenance mode disabled", now]);
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "ERA ! / DEVELOPER OPERATIONS",
                    title: enabled ? "Maintenance state enabled" : "Maintenance state disabled",
                    description: enabled
                        ? "The maintenance state is now recorded for the development server."
                        : "The maintenance state has been cleared.",
                    lines: enabled
                        ? ["Reason: " + reason, "Changed by: <@" + interaction.user.id + ">", "Recorded persistently in SQLite."]
                        : ["Changed by: <@" + interaction.user.id + ">", "The previous maintenance reason has been cleared."],
                },
            }));
            return;
        }
        if (action === "announce") {
            const selectedChannel = interaction.options.getChannel("channel");
            const channel = selectedChannel ? await guild.channels.fetch(selectedChannel.id) : null;
            if (!reason || !channel || channel.type !== discord_js_1.ChannelType.GuildText) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        title: "Announcement details required",
                        description: "Provide announcement text and select a server text channel.",
                    },
                }));
                return;
            }
            const sent = await channel.send({
                ...(0, discord_1.panelMessage)({
                    panel: {
                        eyebrow: "ERA ! / DEVELOPER NOTICE",
                        title: "Developer Announcement",
                        description: reason,
                        lines: ["Published by <@" + interaction.user.id + ">"],
                    },
                }),
                allowedMentions: { parse: [], users: [] },
            });
            db_1.db.run("INSERT INTO era_ops_events (guild_id, actor_id, event_type, details, created_at) VALUES (?, ?, 'announcement', ?, ?)", [guild.id, interaction.user.id, "Published to #" + channel.name + " (" + sent.id + ")", now]);
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Announcement published",
                    description: "The developer notice was sent to <#" + channel.id + "> and recorded in the operations history.",
                },
            }));
            return;
        }
        const state = db_1.db.get("SELECT maintenance_enabled, maintenance_reason, updated_by, updated_at FROM era_ops_state WHERE guild_id = ?", [guild.id]);
        const recent = db_1.db.all("SELECT event_type, details, created_at FROM era_ops_events WHERE guild_id = ? ORDER BY created_at DESC LIMIT 5", [guild.id]);
        await interaction.reply((0, discord_1.panelReply)({
            ephemeral: true,
            panel: {
                eyebrow: "ERA ! / DEVELOPER OPERATIONS",
                title: "Operations Status",
                lines: [
                    "Maintenance state: " + (state?.maintenance_enabled ? "**Enabled**" : "**Disabled**"),
                    "Reason: " + (state?.maintenance_reason ?? "None"),
                    "Last changed: " + (state?.updated_at ? "<t:" + Math.floor(state.updated_at / 1000) + ":R>" : "Not recorded"),
                    "Last changed by: " + (state?.updated_by ? "<@" + state.updated_by + ">" : "Not recorded"),
                    "",
                    "**Recent operations**",
                    ...(recent.length
                        ? recent.map((event) => "**" + event.event_type + "** • <t:" + Math.floor(event.created_at / 1000) + ":R>\n" + event.details)
                        : ["No operations have been recorded yet."]),
                    "",
                    "Note: this records the development-server maintenance state; it does not automatically put the music bot into global maintenance mode.",
                ],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=devops.js.map