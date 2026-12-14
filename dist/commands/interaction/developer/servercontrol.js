"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! development-server intelligence and configuration inspection.
 * Read-only server and invite tools; no vanity or tag changes are attempted.
 */
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const STAFF_ROLE_ID = process.env.DEVELOPER_STAFF_ROLE_ID ?? process.env.MODERATOR_ROLE_ID ?? "";
const command = {
    name: "servercontrol",
    description: "Inspect development-server settings, invites and vanity information.",
    category: "developer",
    guildOnly: true,
    options: [
        {
            name: "action",
            description: "Choose server information to inspect",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "Server overview", value: "overview" },
                { name: "Invite intelligence", value: "invites" },
                { name: "Vanity status", value: "vanity" },
            ],
        },
    ],
    async run(client, interaction) {
        const guild = interaction.guild;
        const member = interaction.member;
        const authorized = client.config.developers.includes(interaction.user.id) ||
            Boolean(STAFF_ROLE_ID && member.roles.cache.has(STAFF_ROLE_ID));
        if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID || !authorized) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Access denied",
                    description: "Server intelligence is restricted to authorized Era ! development-server operators.",
                },
            }));
            return;
        }
        const action = interaction.options.getString("action", true);
        if (action === "overview") {
            const owner = await guild.fetchOwner().catch(() => null);
            const features = guild.features.length ? guild.features.slice(0, 12).map((feature) => "`" + feature + "`") : ["No special features reported"];
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "ERA ! / SERVER INTELLIGENCE",
                    title: "Development Server Overview",
                    lines: [
                        "**Identity**",
                        "Name: **" + guild.name + "**",
                        "Server ID: `" + guild.id + "`",
                        "Owner: " + (owner ? owner.user.tag + " (<@" + owner.id + ">)" : "Unavailable"),
                        "Created: <t:" + Math.floor(guild.createdTimestamp / 1000) + ":F>",
                        "",
                        "**Community**",
                        "Members: **" + guild.memberCount.toLocaleString() + "**",
                        "Boost level: **" + guild.premiumTier + "**",
                        "Boosts: **" + guild.premiumSubscriptionCount + "**",
                        "Verification: **" + String(guild.verificationLevel) + "**",
                        "",
                        "**Enabled server features**",
                        ...features,
                    ],
                },
            }));
            return;
        }
        if (action === "vanity") {
            const code = guild.vanityURLCode;
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "ERA ! / SERVER INTELLIGENCE",
                    title: "Vanity Status",
                    lines: [
                        "Vanity code: " + (code ? "**discord.gg/" + code + "**" : "**No vanity code is currently available**"),
                        "Vanity URL changes are controlled by Discord server eligibility and permissions.",
                        "This module reports the current state only; it does not claim to change or reserve vanity URLs.",
                    ],
                },
            }));
            return;
        }
        if (action === "invites") {
            if (!guild.members.me?.permissions.has("ManageGuild")) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        title: "Manage Server permission required",
                        description: "Grant Era ! the Manage Server permission to inspect invite usage.",
                    },
                }));
                return;
            }
            const invites = await guild.invites.fetch().catch(() => null);
            if (!invites) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        title: "Invite data unavailable",
                        description: "Discord did not return invite data. Check the bot's Manage Server permission and try again.",
                    },
                }));
                return;
            }
            const sorted = [...invites.values()]
                .sort((a, b) => (b.uses ?? 0) - (a.uses ?? 0))
                .slice(0, 12);
            const lines = sorted.length
                ? sorted.map((invite) => {
                    const creator = invite.inviter ? invite.inviter.username + " (" + invite.inviter.id + ")" : "Unknown";
                    return "`" + invite.code + "` — uses **" + (invite.uses ?? 0) + "** — creator: " + creator + " — expires: " + (invite.expiresTimestamp ? "<t:" + Math.floor(invite.expiresTimestamp / 1000) + ":R>" : "Never");
                })
                : ["No active invites were returned by Discord."];
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "ERA ! / SERVER INTELLIGENCE",
                    title: "Invite Usage",
                    description: "Showing up to 12 active invites, sorted by use count.",
                    lines,
                },
            }));
        }
    },
};
exports.default = command;
//# sourceMappingURL=servercontrol.js.map