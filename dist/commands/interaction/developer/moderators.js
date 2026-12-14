"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era Manager development-server moderator management.
 * Only configured bot developers can manage the configured development server.
 */
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const MODERATOR_ROLE_ID = process.env.MODERATOR_ROLE_ID ?? "";
const command = {
    name: "moderators",
    description: "List or manage Era Manager development-server moderators.",
    category: "developer",
    developerOnly: true,
    guildOnly: true,
    options: [
        {
            name: "action",
            description: "Choose what to do",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "List moderators", value: "list" },
                { name: "Add moderator", value: "add" },
                { name: "Remove moderator", value: "remove" },
            ],
        },
        {
            name: "user",
            description: "Member to add or remove",
            type: discord_js_1.ApplicationCommandOptionType.User,
            required: false,
        },
    ],
    async run(client, interaction) {
        if (!interaction.inGuild() || !interaction.guild) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Server only", description: "Use this command inside the Era Manager development server." },
            }));
            return;
        }
        if (interaction.guildId !== DEVELOPMENT_GUILD_ID) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Development server only", description: "Moderator management is restricted to the configured Era Manager development server." },
            }));
            return;
        }
        const action = interaction.options.getString("action", true);
        const target = interaction.options.getUser("user");
        const guild = interaction.guild;
        if (action === "list") {
            if (!MODERATOR_ROLE_ID) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: { title: "Moderator role not configured", description: "Set MODERATOR_ROLE_ID in the bot environment before using the moderator list." },
                }));
                return;
            }
            const role = await guild.roles.fetch(MODERATOR_ROLE_ID).catch(() => null);
            if (!role) {
                await interaction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: { title: "Moderator role unavailable", description: "The configured moderator role could not be found in this server." },
                }));
                return;
            }
            await guild.members.fetch();
            const members = [...role.members.values()]
                .sort((a, b) => a.displayName.localeCompare(b.displayName))
                .slice(0, 40);
            const listing = members.length
                ? members.map((member, index) => `${index + 1}. <@${member.id}>`).join("\n")
                : "No moderators are currently assigned.";
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Development moderators",
                    description: `Role: <@&${role.id}>\nTotal: **${role.members.size}**\n\n${listing}`,
                },
            }));
            return;
        }
        if (action !== "add" && action !== "remove")
            return;
        if (!target) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Member required", description: "Provide a member to add or remove. Prefix usage: `-moderators add @member`." },
            }));
            return;
        }
        if (!MODERATOR_ROLE_ID) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Moderator role not configured", description: "Set MODERATOR_ROLE_ID in the bot environment first." },
            }));
            return;
        }
        const role = await guild.roles.fetch(MODERATOR_ROLE_ID).catch(() => null);
        if (!role) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Moderator role unavailable", description: "The configured moderator role could not be found." },
            }));
            return;
        }
        const botMember = guild.members.me ?? await guild.members.fetch(client.user.id);
        if (!botMember.permissions.has(discord_js_1.PermissionFlagsBits.ManageRoles) || role.position >= botMember.roles.highest.position || role.managed) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Cannot manage moderator role", description: "Give Era Manager Manage Roles permission and place its highest role above the configured moderator role." },
            }));
            return;
        }
        const member = await guild.members.fetch(target.id).catch(() => null);
        if (!member) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { title: "Member not found", description: "That user is not a member of the development server." },
            }));
            return;
        }
        if (action === "add") {
            if (member.roles.cache.has(role.id)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Already a moderator", description: `<@${target.id}> already has <@&${role.id}>.` } }));
                return;
            }
            await member.roles.add(role, `Era Manager developer moderator management by ${interaction.user.tag}`);
        }
        else {
            if (!member.roles.cache.has(role.id)) {
                await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Not a moderator", description: `<@${target.id}> does not have <@&${role.id}>.` } }));
                return;
            }
            await member.roles.remove(role, `Era Manager developer moderator management by ${interaction.user.tag}`);
        }
        await interaction.reply((0, discord_1.panelReply)({
            ephemeral: true,
            panel: {
                title: action === "add" ? "Moderator added" : "Moderator removed",
                description: action === "add"
                    ? `<@${target.id}> has been given the development moderator role <@&${role.id}>.`
                    : `The development moderator role has been removed from <@${target.id}>.`,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=moderators.js.map