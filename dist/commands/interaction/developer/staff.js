"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! advanced development-server staff operations.
 * Restricted to configured developers and authorized staff operators.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const STAFF_ROLE_ID = process.env.DEVELOPER_STAFF_ROLE_ID ?? process.env.MODERATOR_ROLE_ID ?? "";
const STAFF_AUDIT_CHANNEL_ID = process.env.STAFF_AUDIT_CHANNEL_ID ?? "";
async function sendStaffAudit(client, action, actorId, targetId, details) {
    if (!STAFF_AUDIT_CHANNEL_ID)
        return;
    try {
        const channel = await client.channels.fetch(STAFF_AUDIT_CHANNEL_ID);
        if (!(0, discord_1.isSendableChannel)(channel))
            return;
        await channel.send({
            ...(0, discord_1.panelMessage)({
                panel: {
                    eyebrow: "ERA ! / STAFF AUDIT",
                    title: "Staff operation recorded",
                    lines: [
                        "Action: **" + action + "**",
                        "Target: <@" + targetId + ">",
                        "Performed by: <@" + actorId + ">",
                        "Details: " + details,
                    ],
                },
            }),
            allowedMentions: { parse: [] },
        });
    }
    catch (error) {
        console.warn("[STAFF] Could not deliver audit entry:", error);
    }
}
const command = {
    name: "staff",
    description: "Manage the Era ! development staff team and staff records.",
    category: "developer",
    guildOnly: true,
    options: [
        { name: "action", description: "Staff operation", type: discord_js_1.ApplicationCommandOptionType.String, required: true, choices: [
                { name: "View staff roster", value: "roster" },
                { name: "Add staff member", value: "add" },
                { name: "Remove staff member", value: "remove" },
                { name: "Issue staff strike", value: "strike" },
                { name: "Add private staff note", value: "note" },
                { name: "Start duty", value: "duty-start" },
                { name: "End duty", value: "duty-end" },
                { name: "View member history", value: "history" },
            ] },
        { name: "user", description: "Staff member (defaults to you for duty)", type: discord_js_1.ApplicationCommandOptionType.User, required: false },
        { name: "reason", description: "Reason or private note", type: discord_js_1.ApplicationCommandOptionType.String, required: false, max_length: 500 },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        const member = interaction.member;
        if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Development server only", description: "Staff operations are restricted to the configured Era ! development server." } }));
            return;
        }
        const isDeveloper = client.config.developers.includes(interaction.user.id);
        const isStaff = Boolean(STAFF_ROLE_ID && member.roles.cache.has(STAFF_ROLE_ID));
        if (!isDeveloper && !isStaff) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Staff access required", description: "Only configured developers and authorized development staff can use this command." } }));
            return;
        }
        const action = interaction.options.getString("action", true);
        const targetUser = interaction.options.getUser("user");
        const targetId = targetUser?.id ?? interaction.user.id;
        const reason = interaction.options.getString("reason")?.trim() ?? "";
        const now = Date.now();
        // Staff operators can view the roster and manage only their own duty
        // sessions. Changes to membership, strikes, private notes and history
        // remain developer-only.
        if (!isDeveloper && ["add", "remove", "strike", "note", "history"].includes(action)) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Developer approval required",
                    description: "Only configured Era ! developers can change staff membership, issue strikes, write private notes or inspect confidential staff history.",
                },
            }));
            return;
        }
        if (!isDeveloper && (action === "duty-start" || action === "duty-end") && targetId !== interaction.user.id) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Own duty session only",
                    description: "Staff operators can start or end only their own duty sessions.",
                },
            }));
            return;
        }
        if (action === "roster") {
            if (!STAFF_ROLE_ID) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Staff role not configured", description: "Set DEVELOPER_STAFF_ROLE_ID in the hosting environment." } }));
                return;
            }
            const role = await guild.roles.fetch(STAFF_ROLE_ID).catch(() => null);
            if (!role) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Staff role unavailable", description: "The configured staff role could not be found." } }));
                return;
            }
            await guild.members.fetch();
            const members = [...role.members.values()].sort((a, b) => a.displayName.localeCompare(b.displayName)).slice(0, 35);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    eyebrow: "ERA ! / STAFF DIRECTORY", title: "Development Staff",
                    description: "Role: <@&" + role.id + "> • Members: **" + role.members.size + "**",
                    lines: members.length ? members.map((m, i) => (i + 1) + ". <@" + m.id + "> — " + m.displayName) : ["No staff members are assigned."],
                } }));
            return;
        }
        if (action === "duty-start" || action === "duty-end") {
            const open = db_1.db.get("SELECT id, started_at FROM era_staff_duty WHERE guild_id = ? AND user_id = ? AND ended_at IS NULL ORDER BY started_at DESC LIMIT 1", [guild.id, targetId]);
            if (action === "duty-start") {
                if (open) {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Already on duty", description: "<@" + targetId + "> already has an active duty session." } }));
                    return;
                }
                db_1.db.run("INSERT INTO era_staff_duty (guild_id, user_id, started_at, ended_at, started_by) VALUES (?, ?, ?, NULL, ?)", [guild.id, targetId, now, interaction.user.id]);
                await sendStaffAudit(client, "duty-start", interaction.user.id, targetId, "Duty session started.");
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Duty started", description: "<@" + targetId + "> is now marked as on duty." } }));
                return;
            }
            if (!open) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "No active duty session", description: "<@" + targetId + "> does not have an active duty session." } }));
                return;
            }
            const minutes = Math.max(0, Math.floor((now - open.started_at) / 60000));
            db_1.db.run("UPDATE era_staff_duty SET ended_at = ? WHERE id = ?", [now, open.id]);
            await sendStaffAudit(client, "duty-end", interaction.user.id, targetId, "Duty session ended after " + minutes + " minutes.");
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Duty ended", description: "<@" + targetId + "> duty session closed. Duration: **" + minutes + " minutes**." } }));
            return;
        }
        if (action === "add" || action === "remove") {
            if (!targetUser) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Member required", description: "Select a member to add or remove from the staff team." } }));
                return;
            }
            if (!STAFF_ROLE_ID) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Staff role not configured", description: "Set DEVELOPER_STAFF_ROLE_ID in the hosting environment." } }));
                return;
            }
            const role = await guild.roles.fetch(STAFF_ROLE_ID).catch(() => null);
            const target = await guild.members.fetch(targetUser.id).catch(() => null);
            const botMember = guild.members.me ?? await guild.members.fetch(client.user.id);
            if (!role || !target) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Role or member unavailable", description: "Check that the staff role and selected member exist." } }));
                return;
            }
            if (!botMember.permissions.has(discord_js_1.PermissionFlagsBits.ManageRoles) || role.managed || role.position >= botMember.roles.highest.position) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Role hierarchy blocked", description: "Era ! needs Manage Roles and its highest role must be above the configured staff role." } }));
                return;
            }
            if (action === "add" && target.roles.cache.has(role.id)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Already staff", description: "<@" + target.id + "> already has the staff role." } }));
                return;
            }
            if (action === "remove" && !target.roles.cache.has(role.id)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Not a staff member", description: "<@" + target.id + "> does not have the staff role." } }));
                return;
            }
            if (action === "add")
                await target.roles.add(role, "Era ! staff assignment by " + interaction.user.id);
            else
                await target.roles.remove(role, "Era ! staff removal by " + interaction.user.id);
            db_1.db.run("INSERT INTO era_staff_records (guild_id, user_id, actor_id, record_type, details, created_at) VALUES (?, ?, ?, ?, ?, ?)", [guild.id, target.id, interaction.user.id, action, reason || (action === "add" ? "Added to staff team" : "Removed from staff team"), now]);
            await sendStaffAudit(client, action, interaction.user.id, target.id, reason || (action === "add" ? "Staff role assigned." : "Staff role removed."));
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: action === "add" ? "Staff member added" : "Staff member removed", description: "<@" + target.id + "> was successfully " + (action === "add" ? "added to" : "removed from") + " the development staff team." } }));
            return;
        }
        if (action === "strike" || action === "note") {
            if (!targetUser || !reason) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Missing details", description: "Select a staff member and provide a reason." } }));
                return;
            }
            db_1.db.run("INSERT INTO era_staff_records (guild_id, user_id, actor_id, record_type, details, created_at) VALUES (?, ?, ?, ?, ?, ?)", [guild.id, targetId, interaction.user.id, action, reason, now]);
            await sendStaffAudit(client, action, interaction.user.id, targetId, action === "note" ? "A confidential staff note was recorded; note content is not copied to this channel." : "A staff strike was recorded.");
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: {
                    title: action === "strike" ? "Staff strike recorded" : "Private staff note saved",
                    description: "A " + action + " was saved for <@" + targetId + ">.",
                    lines: ["Reason: " + reason, "Stored in the persistent Era ! database."],
                } }));
            return;
        }
        if (action === "history") {
            if (!targetUser) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Member required", description: "Select a staff member to view their record history." } }));
                return;
            }
            const records = db_1.db.all("SELECT record_type, details, actor_id, created_at FROM era_staff_records WHERE guild_id = ? AND user_id = ? ORDER BY created_at DESC LIMIT 10", [guild.id, targetId]);
            const lines = records.length ? records.map((r) => "**" + r.record_type.toUpperCase() + "** • <t:" + Math.floor(r.created_at / 1000) + ":R>\n" + r.details + "\nBy <@" + r.actor_id + ">") : ["No staff records found for this member."];
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "ERA ! / CONFIDENTIAL STAFF RECORD", title: "History for " + targetUser.username, lines } }));
        }
    },
};
exports.default = command;
//# sourceMappingURL=staff.js.map