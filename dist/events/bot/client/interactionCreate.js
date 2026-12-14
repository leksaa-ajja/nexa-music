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
exports.default = registerInteractionCreate;
const discord_js_1 = require("discord.js");
const commands_1 = require("../../../utils/commands.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const topgg_1 = require("../../../utils/topgg.js");
const access_1 = require("../../../utils/access.js");
function registerInteractionCreate(client) {
    client.on("interactionCreate", async (interaction) => {
        if (!interaction.inGuild()) {
            return;
        }
        // Private Developer Suite navigation. Re-check authorization on every
        // component interaction; a visible menu is never treated as permission.
        if (interaction.isStringSelectMenu() && interaction.customId === "era_suite:nav") {
            const developmentGuildId = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
            if (interaction.guildId !== developmentGuildId ||
                !client.config.developers.includes(interaction.user.id)) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        title: "Access denied",
                        description: "This private Era ! control centre is restricted to configured developers in the development server.",
                    },
                }));
                return;
            }
            const modules = {
                staff: {
                    title: "Staff Management",
                    description: "Development-team operations and accountability.",
                    lines: [
                        "**AVAILABLE: /staff** — roster, add/remove staff, duty sessions, notes, strikes and history",
                        "**PERSISTENCE** — staff records and duty sessions are stored in SQLite",
                        "",
                        "Staff role assignment requires the configured role and correct Discord role hierarchy.",
                        "**AUDIT LOG** — set `STAFF_AUDIT_CHANNEL_ID` to receive staff action records; private note contents are never copied there.",
                    ],
                },
                security: {
                    title: "Anti-Nuke & Security",
                    description: "Protection controls for the configured development server.",
                    lines: [
                        "**AVAILABLE: /antinuke** — audit-log burst monitoring for channel, role, webhook, ban and bot-add actions",
                        "**AVAILABLE: /raidguard** — join-burst monitoring with configurable alert threshold and log channel",
                        "**AVAILABLE: /lockdown** — preview, confirmed text-channel lockdown, persistent permission snapshot and restore",
                        "**ALERTS ONLY** — anti-nuke and raid monitors notify staff; neither applies automatic punishment",
                        "**LOCKDOWN SCOPE** — only @everyone Send Messages in manageable text/announcement channels; original states are saved for recovery",
                        "**REQUIREMENT** — enable the Server Members Intent in the Discord Developer Portal for join monitoring."
                    ],
                },
                server: {
                    title: "Server Management",
                    description: "Configuration and intelligence for the development community.",
                    lines: [
                        "**AVAILABLE: /servercontrol overview** — server identity, owner, member count and features",
                        "**AVAILABLE: /servercontrol invites** — active invite usage (requires Manage Server)",
                        "**AVAILABLE: /servercontrol vanity** — read-only vanity code status",
                        "",
                        "Discord server-tag changes remain Discord-controlled; this module does not claim to modify them.",
                    ],
                },
                operations: {
                    title: "Developer Operations",
                    description: "Operational controls for Era ! services.",
                    lines: [
                        "**AVAILABLE: /devops status** — inspect maintenance state and recent operations",
                        "**AVAILABLE: /devops maintenance-on/off** — persist a maintenance notice and reason",
                        "**AVAILABLE: /devops announce** — publish a developer notice to a selected text channel",
                        "",
                        "Maintenance state is currently informational; it does not globally disable music or commands.",
                        "**AVAILABLE: /diagnostics runtime** — gateway, uptime, shard, cache and memory metrics.\n**AVAILABLE: /diagnostics history** — persisted operations history. Deployment workflow runs remain in GitHub Actions.",
                    ],
                },
                community: {
                    title: "Community Management",
                    description: "Tools for running the Era ! development community.",
                    lines: [
                        "**AVAILABLE: /report** — submit a bug report to the configured report channel",
                        "**AVAILABLE: /suggestion** — submit a feature idea to the configured suggestion channel",
                        "**AVAILABLE: /communityadmin** — create/list/cancel community events and add/list/remove partner records; data is stored persistently in SQLite",
                        "**AVAILABLE** — persistent report/suggestion triage with Open, Under Review, Resolve/Accept, Decline and Reopen controls; status changes record the staff actor and timestamp.",
                    ],
                },
                owner: {
                    title: "Owner Controls",
                    description: "Highest-trust controls reserved for configured bot developers.",
                    lines: [
                        "**IN DEVELOPMENT** — configuration snapshots, backup export and guarded recovery",
                        "Owner-only controls will appear after backup/restore safety checks are implemented.",
                    ],
                },
            };
            const selected = modules[interaction.values[0]];
            if (!selected) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: { title: "Unknown module", description: "That Developer Suite module is not available." },
                }));
                return;
            }
            await interaction.update((0, discord_1.panelEdit)({
                panel: {
                    eyebrow: "ERA ! / PRIVATE CONSOLE",
                    title: selected.title,
                    description: selected.description,
                    lines: selected.lines,
                },
            }));
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_triage:")) {
            const match = interaction.customId.match(/^era_triage:(report|suggestion):(\d+):(open|reviewing|resolved|declined)$/);
            const developmentGuildId = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
            const staffRoleId = process.env.DEVELOPER_STAFF_ROLE_ID ?? process.env.MODERATOR_ROLE_ID ?? "";
            const member = interaction.member;
            const authorized = interaction.guildId === developmentGuildId
                && (client.config.developers.includes(interaction.user.id) || Boolean(staffRoleId && member.roles.cache.has(staffRoleId)));
            if (!authorized || !match) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Access denied", description: "Community triage controls are restricted to authorized Era ! development staff." } }));
                return;
            }
            const [, recordType, rawId, nextStatus] = match;
            const id = Number(rawId);
            const record = db_1.db.get("SELECT id, guild_id, record_type, title, details, submitter_id, status, message_id FROM era_community_triage WHERE id = ? AND record_type = ?", [id, recordType]);
            if (!record || !interaction.channel || !interaction.message || record.message_id !== interaction.message.id) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Record unavailable", description: "This community record could not be found in the database." } }));
                return;
            }
            const allowedStatus = nextStatus;
            db_1.db.run("UPDATE era_community_triage SET status = ?, updated_at = ?, updated_by = ? WHERE id = ?", [allowedStatus, Date.now(), interaction.user.id, id]);
            const labels = { open: "OPEN", reviewing: "UNDER REVIEW", resolved: recordType === "suggestion" ? "ACCEPTED" : "RESOLVED", declined: "DECLINED" };
            const buttons = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId(`era_triage:${recordType}:${id}:reviewing`).setLabel("Under review").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:${recordType}:${id}:resolved`).setLabel(recordType === "suggestion" ? "Accept" : "Resolve").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:${recordType}:${id}:declined`).setLabel("Decline").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:${recordType}:${id}:open`).setLabel("Reopen").setStyle(discord_js_1.ButtonStyle.Secondary));
            await interaction.update((0, discord_1.panelEdit)({
                panel: {
                    eyebrow: "ERA ! / COMMUNITY INTAKE",
                    title: (recordType === "report" ? "Bug Report #" : "Feature Suggestion #") + id,
                    description: "**Status:** " + labels[allowedStatus] + "\\n**Last updated by:** <@" + interaction.user.id + ">",
                    lines: ["**Title:** " + record.title, "**Submitted by:** <@" + record.submitter_id + ">", "", "**Details**", record.details],
                },
                components: [buttons],
            }));
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_claim:")) {
            const benefit = interaction.customId.split(":")[1];
            if (benefit !== "no_prefix" && benefit !== "special")
                return;
            const accessType = benefit;
            try {
                const supportGuild = await client.guilds.fetch("1575257969854119936");
                await supportGuild.members.fetch(interaction.user.id);
            }
            catch {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Era ! / Access",
                        title: "Support server membership required",
                        description: "Join the official Era ! support server before claiming access: https://discord.com/channels/1575257969854119936",
                    },
                }));
                return;
            }
            const existing = (0, access_1.getAccess)(interaction.user.id, accessType);
            if (existing) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Era ! / Access",
                        title: "Access already active",
                        description: "Your " + (accessType === "no_prefix" ? "No-Prefix Access" : "Special Access") + " is already active until **" + (0, access_1.formatExpiry)(existing.expires_at) + "**.",
                    },
                }));
                return;
            }
            const result = (0, access_1.claimAccess)(interaction.user.id, accessType);
            if (result.status === "active") {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Era Manager / Access",
                        title: "Already claimed",
                        description: "You cannot claim this benefit again until your current access expires: **" + (0, access_1.formatExpiry)(result.record.expires_at) + "**.",
                    },
                }));
                return;
            }
            const benefitName = accessType === "no_prefix" ? "No-Prefix Access" : "Special Access";
            const expiry = (0, access_1.formatExpiry)(result.record.expires_at);
            try {
                const expiryUnix = Math.floor(result.record.expires_at / 1000);
                await interaction.user.send((0, discord_1.panelMessage)({
                    panel: {
                        eyebrow: "Era ! / Access Confirmation",
                        title: accessType === "no_prefix" ? "No-Prefix unlocked" : "Special Access unlocked",
                        lines: [
                            "✅ Your **" + benefitName + "** is active until <t:" + expiryUnix + ":F> (<t:" + expiryUnix + ":R>).",
                            "",
                            accessType === "no_prefix"
                                ? "Try it in any server where Era ! is available — type `play your favourite song` and skip the prefix."
                                : "Premium-only commands and customization are now available on your account for 3 weeks.",
                            "",
                            "---",
                            "When it expires, return to the [Era ! Support Server](https://discord.com/channels/1575257969854119936) and press **" + (accessType === "no_prefix" ? "Claim 3 weeks" : "Claim Special Access") + "** again.",
                        ],
                    },
                }));
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Era ! / Access",
                        title: "Access unlocked",
                        description: benefitName + " is active until **" + expiry + "**. Era ! has sent the confirmation to your DMs.",
                    },
                }));
            }
            catch {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Era ! / Access",
                        title: "Access activated — DM unavailable",
                        description: benefitName + " is active until **" + expiry + "**, but Era ! could not DM you. Enable DMs from server members and check Message Requests.",
                    },
                }));
            }
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("player_")) {
            const member = interaction.member;
            const guild = interaction.guild;
            const player = (0, commands_1.getActivePlayer)(client, interaction.guildId);
            if (!player) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Playback",
                        title: "No active player",
                        description: "There is no active player in this server.",
                    },
                }));
                return;
            }
            const memberChannelId = member.voice.channelId;
            const botChannelId = guild.members.me?.voice.channelId ?? null;
            if (!memberChannelId || (botChannelId && memberChannelId !== botChannelId)) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Voice required",
                        title: "Wrong voice channel",
                        description: "You must be in the same voice channel as the bot to use player controls.",
                    },
                }));
                return;
            }
            if (interaction.customId === "player_toggle_pause") {
                if (!(0, commands_1.hasCurrentTrack)(player)) {
                    await interaction.reply((0, discord_1.panelReply)({
                        ephemeral: true,
                        panel: {
                            eyebrow: "Playback",
                            title: "Nothing is playing",
                            description: "Start playback before using player controls.",
                        },
                    }));
                    return;
                }
                await player.pause(!player.paused);
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Playback",
                        title: player.paused ? "Playback paused" : "Playback resumed",
                        description: player.paused ? "The current track is paused." : "The current track resumed.",
                    },
                }));
                return;
            }
            if (interaction.customId === "player_skip") {
                if (!(0, commands_1.hasCurrentTrack)(player)) {
                    await interaction.reply((0, discord_1.panelReply)({
                        ephemeral: true,
                        panel: {
                            eyebrow: "Playback",
                            title: "Nothing is playing",
                            description: "Start playback before using player controls.",
                        },
                    }));
                    return;
                }
                const skippedTitle = player.current?.info.title ?? "current track";
                await player.stop();
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Playback",
                        title: "Track skipped",
                        description: `Skipped ${skippedTitle}.`,
                    },
                }));
                return;
            }
            if (interaction.customId === "player_stop") {
                player.queue.clear();
                await player.destroy();
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Playback",
                        title: "Playback stopped",
                        description: "Stopped playback, cleared the queue, and disconnected from voice.",
                    },
                }));
                return;
            }
            if (interaction.customId === "player_queue") {
                const lines = player.queue.length > 0
                    ? player.queue.slice(0, 10).map((track, index) => `${index + 1}. ${track.info.title} - ${track.info.author}`)
                    : ["No tracks are waiting in the queue."];
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Queue",
                        title: "Current Queue",
                        lines: [`Now playing: ${player.current?.info.title ?? "Nothing"}`, `Queue size: ${player.queue.length}`, ...lines],
                    },
                }));
            }
            return;
        }
        if (!interaction.isChatInputCommand()) {
            return;
        }
        const command = client.slashCommands.get(interaction.commandName);
        if (!command) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Request rejected", title: "Unknown command", description: `The command ${interaction.commandName} is not available in this build.` } }));
            return;
        }
        try {
            const guild = interaction.guild;
            const member = interaction.member;
            const player = (0, commands_1.getActivePlayer)(client, interaction.guildId);
            const memberChannelId = member.voice.channelId;
            const botChannelId = guild.members.me?.voice.channelId ?? null;
            const permissionChannel = interaction.channel;
            if (command.developerOnly) {
                const developmentGuildId = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
                if (!client.config.developers.includes(interaction.user.id) || interaction.guildId !== developmentGuildId) {
                    await interaction.reply((0, discord_1.panelReply)({
                        ephemeral: true,
                        panel: {
                            eyebrow: "Restricted",
                            title: "Development server only",
                            description: `/${interaction.commandName} is reserved for configured Era ! developers inside the development server.`,
                        },
                    }));
                    return;
                }
            }
            if (command.premiumOnly && !(0, access_1.getAccess)(interaction.user.id, "special")) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Era ! / Special Access", title: "Special Access required", description: "This feature requires active Special Access. Claim it from the official access panel." } }));
                return;
            }
            if (command.voteOnly && !(0, access_1.getAccess)(interaction.user.id, "special")) {
                const voted = await (0, topgg_1.hasTopggVote)(client, interaction.user.id);
                if (!voted) {
                    const voteButton = (0, discord_1.buildTopggVoteButton)(client.config.clientid);
                    await interaction.reply((0, discord_1.panelReply)({
                        ephemeral: true,
                        panel: {
                            eyebrow: "Vote required",
                            title: "Top.gg vote required",
                            description: "Vote for the bot on Top.gg to unlock this command.",
                        },
                        components: voteButton ? [voteButton] : undefined,
                    }));
                    return;
                }
            }
            if (command.userPermissions?.length) {
                const permissions = discord_js_1.PermissionsBitField.resolve(command.userPermissions);
                if (!permissionChannel?.permissionsFor(member)?.has(permissions)) {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Permissions", title: "Missing permissions", description: `You need these permissions: ${command.userPermissions.join(", ")}.` } }));
                    return;
                }
            }
            if (command.clientPermissions?.length) {
                const permissions = discord_js_1.PermissionsBitField.resolve(command.clientPermissions);
                const me = guild.members.me;
                if (!me || !permissionChannel?.permissionsFor(me)?.has(permissions)) {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Permissions", title: "Bot permissions missing", description: `I need these permissions: ${command.clientPermissions.join(", ")}.` } }));
                    return;
                }
            }
            if (command.category === "music") {
                const me = guild.members.me;
                const voicePermissions = member.voice.channel && me ? member.voice.channel.permissionsFor(me) : null;
                const textPermissions = permissionChannel && me ? permissionChannel.permissionsFor(me) : null;
                const missingVoice = !voicePermissions?.has([
                    discord_js_1.PermissionsBitField.Flags.Connect,
                    discord_js_1.PermissionsBitField.Flags.Speak,
                    discord_js_1.PermissionsBitField.Flags.ViewChannel,
                ]);
                const missingText = !textPermissions?.has([
                    discord_js_1.PermissionsBitField.Flags.ViewChannel,
                    discord_js_1.PermissionsBitField.Flags.SendMessages,
                    discord_js_1.PermissionsBitField.Flags.EmbedLinks,
                ]);
                if (missingVoice || missingText) {
                    await interaction.reply((0, discord_1.panelReply)({
                        ephemeral: true,
                        panel: {
                            eyebrow: "Permissions",
                            title: "Missing music permissions",
                            description: "I need ViewChannel, SendMessages, EmbedLinks, Connect, and Speak permissions to run music commands.",
                        },
                    }));
                    return;
                }
            }
            if (command.inVoice && !memberChannelId) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Voice required", title: "Join a voice channel", description: "You must be in a voice channel before using this command." } }));
                return;
            }
            if (command.sameVoice && botChannelId && memberChannelId !== botChannelId) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Voice required", title: "Wrong voice channel", description: "You must join the same voice channel as the bot." } }));
                return;
            }
            if (command.player && !player) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playback", title: "No active player", description: "There is no active player in this server." } }));
                return;
            }
            if (command.current && !(0, commands_1.hasCurrentTrack)(player)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playback", title: "Nothing is playing", description: "Start playback before using this command." } }));
                return;
            }
            await command.run(client, interaction);
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            if (interaction.deferred || interaction.replied) {
                await interaction.followUp((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Runtime error", title: "Command failed", description: message } }));
                return;
            }
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Runtime error", title: "Command failed", description: message } }));
        }
    });
}
//# sourceMappingURL=interactionCreate.js.map