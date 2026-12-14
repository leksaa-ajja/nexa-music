"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerTicketInteractions;
/**
 * Persistent ticket panel and ticket lifecycle interactions.
 * All ticket ownership and state is stored in SQLite so it survives restarts.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const logger_1 = require("../../../utils/logger.js");
const SUPPORT_CHANNEL_ID = "1575993079855579257";
const SUPPORT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID || "1575257969854119936";
const ARCHIVE_CHANNEL_ID = process.env.TICKET_ARCHIVE_CHANNEL_ID || "";
const STAFF_ROLE_ID = process.env.MODERATOR_ROLE_ID || "";
function panelButtons() {
    return [new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_ticket:create").setLabel("Create Ticket").setEmoji("🎫").setStyle(discord_js_1.ButtonStyle.Primary))];
}
function ticketControls() {
    return [
        new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_ticket:close").setLabel("Close").setEmoji("🔒").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_ticket:reopen").setLabel("Reopen").setEmoji("🔓").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId("era_ticket:add").setLabel("Add Member").setEmoji("➕").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId("era_ticket:remove").setLabel("Remove Member").setEmoji("➖").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_ticket:delete").setLabel("Delete Ticket").setEmoji("🗑️").setStyle(discord_js_1.ButtonStyle.Danger)),
    ];
}
function isStaff(interaction) {
    return Boolean(interaction.memberPermissions?.has(discord_js_1.PermissionFlagsBits.ManageChannels)
        || (STAFF_ROLE_ID && interaction.member?.roles?.cache?.has(STAFF_ROLE_ID)));
}
function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
async function buildTranscript(channel) {
    const fetched = await channel.messages.fetch({ limit: 100 }).catch(() => null);
    const messages = fetched ? [...fetched.values()].sort((a, b) => a.createdTimestamp - b.createdTimestamp) : [];
    const rows = messages.map((message) => {
        const author = escapeHtml(message.author.tag);
        const body = escapeHtml(message.content || (message.attachments.size ? "[Attachment]" : "[No text content]")).replace(/\n/g, "<br>");
        const files = [...message.attachments.values()].map((file) => '<div><a href="' + escapeHtml(file.url) + '">' + escapeHtml(file.name || "Attachment") + "</a></div>").join("");
        return '<article><small>' + new Date(message.createdTimestamp).toISOString() + " · " + author + "</small><p>" + body + "</p>" + files + "</article>";
    }).join("\n");
    const html = '<!doctype html><html><head><meta charset="utf-8"><title>Ticket transcript</title><style>body{font:14px system-ui;background:#111;color:#eee;padding:24px}article{padding:12px;border-bottom:1px solid #444}small{color:#aaa}a{color:#8ab4ff}</style></head><body><h1>ERA MANAGER — Ticket Transcript</h1><p>Channel: ' + escapeHtml(channel.name) + '</p>' + rows + "</body></html>";
    return new discord_js_1.AttachmentBuilder(Buffer.from(html, "utf8"), { name: "ticket-transcript.html" });
}
async function archiveAndDm(client, channel, ticket, reason) {
    const transcript = await buildTranscript(channel);
    const archive = await client.channels.fetch(ARCHIVE_CHANNEL_ID).catch(() => null);
    if (archive?.isTextBased() && "send" in archive) {
        await archive.send({
            ...(0, discord_1.panelMessage)({ panel: { title: "Ticket Transcript", lines: [
                        "Ticket: #" + channel.name,
                        "Creator: <@" + ticket.creator_id + ">",
                        "Status: " + reason,
                        "Created: <t:" + Math.floor(ticket.created_at / 1000) + ":F>",
                    ] } }),
            files: [transcript],
            allowedMentions: { parse: [] },
        }).catch((error) => (0, logger_1.log)("warn", "tickets", "Could not archive ticket transcript", error));
    }
    const dmTranscript = await buildTranscript(channel);
    const creator = await client.users.fetch(ticket.creator_id).catch(() => null);
    if (creator) {
        await creator.send({
            ...(0, discord_1.panelMessage)({ panel: { title: "Your Ticket Transcript", description: "A copy of your ticket conversation is attached. Status: " + reason } }),
            files: [dmTranscript],
        }).catch(() => (0, logger_1.log)("warn", "tickets", "Ticket creator DMs are unavailable"));
    }
}
function registerTicketInteractions(client) {
    client.on(discord_js_1.Events.ClientReady, async () => {
        if (client.shard && !client.shard.ids.includes(0))
            return;
        const channel = await client.channels.fetch(SUPPORT_CHANNEL_ID).catch(() => null);
        if (!channel || channel.type !== discord_js_1.ChannelType.GuildText) {
            (0, logger_1.log)("warn", "tickets", "Ticket panel channel is unavailable");
            return;
        }
        const saved = db_1.db.get("SELECT channel_id, message_id FROM ticket_panel WHERE panel_key = ?", ["main"]);
        const savedMessage = saved?.channel_id === SUPPORT_CHANNEL_ID
            ? await channel.messages.fetch(saved.message_id).catch(() => null)
            : null;
        const recent = await channel.messages.fetch({ limit: 100 });
        const matching = [...recent.values()]
            .filter((message) => message.author.id === client.user?.id
            && message.components.some((row) => "components" in row && row.components.some((component) => "customId" in component && component.customId === "era_ticket:create")))
            .sort((a, b) => b.createdTimestamp - a.createdTimestamp);
        const existing = savedMessage ?? matching[0] ?? null;
        // Remove old copies so the channel has exactly one active ticket panel.
        await Promise.all(matching.filter((message) => message.id !== existing?.id)
            .map((message) => message.delete().catch(() => null)));
        const options = {
            panel: {
                title: "Support Center",
                description: "Need help with ERA MANAGER? Open a private support ticket and our team will assist you.",
                lines: ["• Private conversation with the support team", "• Keep your issue and related details in one place", "• Use the ticket controls to manage your conversation"],
            },
            components: panelButtons(),
        };
        if (existing) {
            await existing.edit((0, discord_1.panelEdit)(options));
            db_1.db.run("UPDATE ticket_panel SET channel_id = ?, message_id = ? WHERE panel_key = ?", [SUPPORT_CHANNEL_ID, existing.id, "main"]);
        }
        else {
            const sent = await channel.send((0, discord_1.panelMessage)(options));
            db_1.db.run("INSERT INTO ticket_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", ["main", SUPPORT_CHANNEL_ID, sent.id]);
        }
        (0, logger_1.log)("success", "tickets", "Persistent ticket panel is ready");
    });
    client.on(discord_js_1.Events.InteractionCreate, async (interaction) => {
        if (interaction.isButton() && interaction.customId === "era_ticket:create") {
            if (!interaction.inGuild() || !interaction.guild)
                return;
            if (interaction.guildId !== SUPPORT_GUILD_ID) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Wrong server", description: "Tickets can only be opened in the official ERA MANAGER support server." } }));
                return;
            }
            // Members may open multiple tickets; each request creates a separate channel.
            await interaction.deferReply({ ephemeral: true });
            // Explicitly type each overwrite. This avoids Discord.js inferring an
            // unintended overwrite type and guarantees access for creator, owner and bot.
            const ticketAccess = [
                discord_js_1.PermissionFlagsBits.ViewChannel,
                discord_js_1.PermissionFlagsBits.SendMessages,
                discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                discord_js_1.PermissionFlagsBits.AttachFiles,
                discord_js_1.PermissionFlagsBits.EmbedLinks,
            ];
            const overwriteMap = new Map();
            overwriteMap.set("role:" + interaction.guild.id, {
                id: interaction.guild.id,
                type: discord_js_1.OverwriteType.Role,
                deny: [discord_js_1.PermissionFlagsBits.ViewChannel],
            });
            const allowMember = (userId, allow) => {
                const key = "member:" + userId;
                const previous = overwriteMap.get(key);
                overwriteMap.set(key, {
                    id: userId,
                    type: discord_js_1.OverwriteType.Member,
                    allow: [...new Set([...(previous?.allow ?? []), ...allow])],
                });
            };
            allowMember(interaction.user.id, ticketAccess);
            allowMember(interaction.guild.ownerId, [
                ...ticketAccess,
                discord_js_1.PermissionFlagsBits.ManageMessages,
                discord_js_1.PermissionFlagsBits.ManageChannels,
            ]);
            allowMember(client.user.id, [
                ...ticketAccess,
                discord_js_1.PermissionFlagsBits.ManageChannels,
            ]);
            if (STAFF_ROLE_ID) {
                overwriteMap.set("role:" + STAFF_ROLE_ID, {
                    id: STAFF_ROLE_ID,
                    type: discord_js_1.OverwriteType.Role,
                    allow: [
                        discord_js_1.PermissionFlagsBits.ViewChannel,
                        discord_js_1.PermissionFlagsBits.SendMessages,
                        discord_js_1.PermissionFlagsBits.ReadMessageHistory,
                        discord_js_1.PermissionFlagsBits.AttachFiles,
                    ],
                });
            }
            const overwrites = [...overwriteMap.values()];
            try {
                const ticketChannel = await interaction.guild.channels.create({
                    name: "ticket-" + interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 18),
                    type: discord_js_1.ChannelType.GuildText,
                    topic: "ERA MANAGER support ticket · Creator " + interaction.user.id,
                    permissionOverwrites: overwrites,
                });
                db_1.db.run("INSERT INTO tickets (channel_id, guild_id, creator_id, status, created_at) VALUES (?, ?, ?, 'open', ?)", [ticketChannel.id, interaction.guildId, interaction.user.id, Date.now()]);
                // The creator, server owner, bot and staff permissions are already
                // included in the channel-create request above. Re-applying overwrites
                // immediately after creation caused Discord to return Unknown Channel
                // on some newly-created channels. Allow the create operation to settle,
                // then fetch the channel again before sending the welcome panel.
                await new Promise((resolve) => setTimeout(resolve, 1200));
                const readyChannel = await interaction.guild.channels.fetch(ticketChannel.id);
                if (!readyChannel || readyChannel.type !== discord_js_1.ChannelType.GuildText) {
                    throw new Error("Discord did not return the newly-created ticket channel on refresh");
                }
                const creatorMember = await interaction.guild.members.fetch(interaction.user.id);
                const ownerMember = await interaction.guild.members.fetch(interaction.guild.ownerId);
                const creatorPermissions = readyChannel.permissionsFor(creatorMember);
                const ownerPermissions = readyChannel.permissionsFor(ownerMember);
                if (!creatorPermissions?.has(discord_js_1.PermissionFlagsBits.ViewChannel) || !creatorPermissions.has(discord_js_1.PermissionFlagsBits.SendMessages)) {
                    throw new Error("Ticket creator is missing effective ViewChannel/SendMessages permissions");
                }
                if (!ownerPermissions?.has(discord_js_1.PermissionFlagsBits.ViewChannel)) {
                    throw new Error("Server owner is missing effective ViewChannel permission");
                }
                // Only the request that successfully inserted the active ticket sends
                // the single welcome/control message.
                await readyChannel.send({
                    ...(0, discord_1.panelMessage)({ panel: { title: "Support Ticket", description: "Welcome <@" + interaction.user.id + ">. Describe your issue and include any useful context.", lines: ["A team member will respond as soon as possible.", "Use the controls below to close, reopen, manage members, or delete this ticket."] } }),
                    components: ticketControls(),
                    allowedMentions: { users: [interaction.user.id] },
                });
                await interaction.editReply((0, discord_1.panelEdit)({ panel: { title: "Ticket created", description: "Your private ticket is ready: <#" + ticketChannel.id + ">." } }));
            }
            catch (error) {
                (0, logger_1.log)("error", "tickets", "Could not create ticket channel", error);
                await interaction.editReply((0, discord_1.panelEdit)({ panel: { title: "Ticket creation failed", description: "I could not create your ticket. Please contact the support team." } }));
            }
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_ticket:") && !interaction.customId.startsWith("era_ticket:delete_confirm:") && interaction.customId !== "era_ticket:delete_cancel") {
            if (!interaction.inGuild() || interaction.guildId !== SUPPORT_GUILD_ID || !interaction.guild || !interaction.channel || interaction.channel.type !== discord_js_1.ChannelType.GuildText)
                return;
            const action = interaction.customId.split(":")[1];
            const ticket = db_1.db.get("SELECT * FROM tickets WHERE channel_id = ?", [interaction.channelId]);
            if (!ticket)
                return;
            const allowed = interaction.user.id === ticket.creator_id || isStaff(interaction);
            if (!allowed) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Not authorised", description: "Only the ticket creator or support staff can use these controls." } }));
                return;
            }
            const channel = interaction.channel;
            if (action === "add" || action === "remove") {
                const modal = new discord_js_1.ModalBuilder().setCustomId("era_ticket:" + action + ":" + channel.id).setTitle(action === "add" ? "Add a Member" : "Remove a Member");
                const userInput = new discord_js_1.TextInputBuilder().setCustomId("user_id").setLabel("User ID or mention").setStyle(discord_js_1.TextInputStyle.Short).setRequired(true).setMaxLength(30);
                modal.addComponents(new discord_js_1.ActionRowBuilder().addComponents(userInput));
                await interaction.showModal(modal);
                return;
            }
            if (action === "close") {
                if (ticket.status === "closed") {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Ticket already closed", description: "This ticket is already closed." } }));
                    return;
                }
                db_1.db.run("UPDATE tickets SET status = 'closed', closed_at = ? WHERE channel_id = ?", [Date.now(), channel.id]);
                await channel.permissionOverwrites.edit(ticket.creator_id, { SendMessages: false }).catch(() => null);
                await interaction.reply((0, discord_1.panelReply)({ panel: { title: "Ticket closed", description: "This ticket has been closed. A transcript will be sent to the creator and archived for staff." } }));
                await archiveAndDm(client, channel, ticket, "closed");
                return;
            }
            if (action === "reopen") {
                if (ticket.status !== "closed") {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Ticket is already open", description: "This ticket is currently open." } }));
                    return;
                }
                db_1.db.run("UPDATE tickets SET status = 'open', closed_at = NULL WHERE channel_id = ?", [channel.id]);
                await channel.permissionOverwrites.edit(ticket.creator_id, { SendMessages: true }).catch(() => null);
                await interaction.reply((0, discord_1.panelReply)({ panel: { title: "Ticket reopened", description: "The ticket creator can send messages again." } }));
                return;
            }
            if (action === "delete") {
                const confirm = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_ticket:delete_confirm:" + channel.id).setLabel("Confirm Delete").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId("era_ticket:delete_cancel").setLabel("Cancel").setStyle(discord_js_1.ButtonStyle.Secondary));
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Delete this ticket?", description: "A transcript will be archived and sent to the creator before the channel is deleted." }, components: [confirm] }));
                return;
            }
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_ticket:delete_confirm:")) {
            if (!interaction.inGuild() || interaction.guildId !== SUPPORT_GUILD_ID || !interaction.channel || interaction.channel.type !== discord_js_1.ChannelType.GuildText)
                return;
            const channelId = interaction.customId.split(":")[2];
            if (interaction.channelId !== channelId)
                return;
            const ticket = db_1.db.get("SELECT * FROM tickets WHERE channel_id = ?", [channelId]);
            if (!ticket || (interaction.user.id !== ticket.creator_id && !isStaff(interaction)))
                return;
            const channel = interaction.channel;
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Deleting ticket", description: "Saving the transcript and removing this channel…" } }));
            await archiveAndDm(client, channel, ticket, "deleted");
            db_1.db.run("UPDATE tickets SET status = 'deleted', closed_at = ? WHERE channel_id = ?", [Date.now(), channelId]);
            await channel.delete("Ticket closed by user or support staff").catch((error) => (0, logger_1.log)("error", "tickets", "Could not delete ticket channel", error));
            return;
        }
        if (interaction.isButton() && interaction.customId === "era_ticket:delete_cancel") {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Deletion cancelled", description: "Your ticket has not been deleted." } }));
            return;
        }
        if (interaction.isModalSubmit() && interaction.customId.startsWith("era_ticket:")) {
            const [, action, channelId] = interaction.customId.split(":");
            if (action !== "add" && action !== "remove")
                return;
            const ticket = db_1.db.get("SELECT * FROM tickets WHERE channel_id = ?", [channelId]);
            if (!ticket || !interaction.guild || interaction.guildId !== SUPPORT_GUILD_ID)
                return;
            if (interaction.user.id !== ticket.creator_id && !isStaff(interaction)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Not authorised", description: "Only the ticket creator or support staff can manage ticket members." } }));
                return;
            }
            const raw = interaction.fields.getTextInputValue("user_id").trim();
            const userId = raw.match(/^<@!?([0-9]{17,20})>$/)?.[1] ?? raw;
            if (!/^[0-9]{17,20}$/.test(userId)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Invalid user", description: "Enter a valid Discord user ID or mention." } }));
                return;
            }
            const channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
            if (!channel || channel.type !== discord_js_1.ChannelType.GuildText) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Ticket unavailable", description: "This ticket channel no longer exists." } }));
                return;
            }
            if (action === "add") {
                await channel.permissionOverwrites.edit(userId, { ViewChannel: true, SendMessages: true, ReadMessageHistory: true, AttachFiles: true });
            }
            else {
                if (userId === ticket.creator_id) {
                    await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Cannot remove creator", description: "The ticket creator cannot be removed from their own ticket." } }));
                    return;
                }
                await channel.permissionOverwrites.delete(userId).catch(() => null);
            }
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: action === "add" ? "Member added" : "Member removed", description: "<@" + userId + "> has been " + (action === "add" ? "given access to" : "removed from") + " this ticket." } }));
        }
    });
}
//# sourceMappingURL=ticketInteractions.js.map