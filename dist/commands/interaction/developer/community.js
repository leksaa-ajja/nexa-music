"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! community operations dashboard.
 * Private queue and status overview for development staff.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const STAFF_ROLE_ID = process.env.DEVELOPER_STAFF_ROLE_ID ?? process.env.MODERATOR_ROLE_ID ?? "";
const command = {
    name: "community",
    description: "Review Era ! community reports and feature suggestions.",
    category: "developer",
    guildOnly: true,
    options: [
        {
            name: "action",
            description: "Community operations view",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "Overview", value: "overview" },
                { name: "Review queue", value: "queue" },
                { name: "Record details", value: "record" },
            ],
        },
        {
            name: "type",
            description: "Filter by report or suggestion",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: false,
            choices: [
                { name: "Bug reports", value: "report" },
                { name: "Suggestions", value: "suggestion" },
            ],
        },
        {
            name: "status",
            description: "Filter queue by status",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: false,
            choices: [
                { name: "Open", value: "open" },
                { name: "Under review", value: "reviewing" },
                { name: "Resolved / accepted", value: "resolved" },
                { name: "Declined", value: "declined" },
            ],
        },
        {
            name: "id",
            description: "Community record number",
            type: discord_js_1.ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
        },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        const member = interaction.member;
        if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Development server only", description: "Community operations are restricted to the configured Era ! development server." } }));
            return;
        }
        const isDeveloper = client.config.developers.includes(interaction.user.id);
        const isStaff = Boolean(STAFF_ROLE_ID && member.roles.cache.has(STAFF_ROLE_ID));
        if (!isDeveloper && !isStaff) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Staff access required", description: "Only authorized developers and development staff can review community submissions." } }));
            return;
        }
        const action = interaction.options.getString("action", true);
        const type = interaction.options.getString("type");
        const status = interaction.options.getString("status");
        const id = interaction.options.getInteger("id");
        if (action === "record") {
            if (!id) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Record number required", description: "Provide the record ID to inspect." } }));
                return;
            }
            const record = db_1.db.get("SELECT id, record_type, title, details, status, submitter_id, created_at, updated_at, message_id, updated_by FROM era_community_triage WHERE id = ?", [id]);
            if (!record) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Record not found", description: "No community submission exists with ID #" + id + "." } }));
                return;
            }
            const labels = { open: "OPEN", reviewing: "UNDER REVIEW", resolved: record.record_type === "suggestion" ? "ACCEPTED" : "RESOLVED", declined: "DECLINED" };
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    eyebrow: "ERA ! / COMMUNITY RECORD",
                    title: (record.record_type === "report" ? "Bug Report #" : "Suggestion #") + record.id,
                    description: "**Status:** " + (labels[record.status] ?? record.status.toUpperCase()),
                    lines: [
                        "**Title:** " + record.title,
                        "**Submitted by:** <@" + record.submitter_id + ">",
                        "**Created:** <t:" + Math.floor(record.created_at / 1000) + ":F>",
                        "**Last updated:** <t:" + Math.floor(record.updated_at / 1000) + ":R>",
                        "**Last reviewed by:** " + (record.updated_by ? "<@" + record.updated_by + ">" : "Not reviewed yet"),
                        "",
                        "**Details**",
                        record.details,
                        "",
                        record.message_id ? "Staff controls are attached to the intake message." : "Intake message ID is not available.",
                    ],
                } }));
            return;
        }
        if (action === "overview") {
            const rows = db_1.db.all("SELECT record_type, status, COUNT(*) AS total FROM era_community_triage GROUP BY record_type, status");
            const count = (kind, state) => rows.find((r) => r.record_type === kind && r.status === state)?.total ?? 0;
            const total = rows.reduce((sum, row) => sum + row.total, 0);
            const open = count("report", "open") + count("suggestion", "open");
            const reviewing = count("report", "reviewing") + count("suggestion", "reviewing");
            const resolved = count("report", "resolved") + count("suggestion", "resolved");
            const declined = count("report", "declined") + count("suggestion", "declined");
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    eyebrow: "ERA ! / COMMUNITY INTELLIGENCE",
                    title: "Community Operations",
                    description: "Persistent submission tracking across the development community.",
                    lines: [
                        "**Total submissions:** " + total,
                        "**Open:** " + open,
                        "**Under review:** " + reviewing,
                        "**Resolved / accepted:** " + resolved,
                        "**Declined:** " + declined,
                        "",
                        "**Bug reports:** " + rows.filter((r) => r.record_type === "report").reduce((sum, row) => sum + row.total, 0),
                        "**Suggestions:** " + rows.filter((r) => r.record_type === "suggestion").reduce((sum, row) => sum + row.total, 0),
                        "",
                        "Use /community action:queue to inspect pending work, or /community action:record to inspect a specific submission.",
                    ],
                } }));
            return;
        }
        const clauses = [];
        const params = [];
        if (type) {
            clauses.push("record_type = ?");
            params.push(type);
        }
        if (status) {
            clauses.push("status = ?");
            params.push(status);
        }
        const where = clauses.length ? "WHERE " + clauses.join(" AND ") : "";
        const records = db_1.db.all("SELECT id, record_type, title, status, submitter_id, created_at, updated_at FROM era_community_triage " + where + " ORDER BY CASE status WHEN 'open' THEN 0 WHEN 'reviewing' THEN 1 ELSE 2 END, created_at DESC LIMIT 12", params);
        const lines = records.length ? records.map((record) => "**#" + record.id + " • " + record.record_type.toUpperCase() + " • " + record.status.toUpperCase() + "**\n"
            + record.title + "\nBy <@" + record.submitter_id + "> • <t:" + Math.floor(record.created_at / 1000) + ":R>") : ["No community submissions match those filters."];
        await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                eyebrow: "ERA ! / COMMUNITY REVIEW QUEUE",
                title: "Submission Queue",
                description: "Showing up to 12 records. Use the record action to inspect full details.",
                lines,
            } }));
    },
};
exports.default = command;
//# sourceMappingURL=community.js.map