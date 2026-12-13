"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Project: Era Manager
 * Server-specific customization for Era Manager's own bot profile.
 */
const discord_js_1 = require("discord.js");
const command = {
    name: "customize",
    description: "Customize Era Manager's profile in this server.",
    aliases: ["customise", "botprofile"],
    category: "utility",
    prefixcmd: false,
    async run(client, interaction) {
        if (!interaction.guild) {
            await interaction.reply({ content: "Use this command inside a server.", ephemeral: true });
            return;
        }
        const guild = interaction.guild;
        const me = guild.members.me ?? await guild.members.fetch(client.user.id);
        const embed = new discord_js_1.EmbedBuilder()
            .setColor(0x8B72C8)
            .setAuthor({ name: "Era Manager • Customize Me", iconURL: client.user?.displayAvatarURL() })
            .setTitle("Personalize Era Manager")
            .setDescription("Customize how **Era Manager** appears in this server. These settings affect the bot's server profile only — member profiles and the bot's global profile are never changed.")
            .addFields({ name: "Server Avatar", value: "Set a unique avatar for Era Manager here.", inline: true }, { name: "Server Banner", value: "Set a banner for Era Manager here.", inline: true }, { name: "Nickname", value: "Change the bot's nickname in this server.", inline: true }, { name: "Style My Name", value: "Choose a typeface, effect and color palette.", inline: true }, { name: "About Me", value: "Set the bot's server-specific bio.", inline: true }, { name: "Reset Profile", value: "Restore the bot's default server profile.", inline: true })
            .setThumbnail(me.displayAvatarURL({ size: 256 }))
            .setFooter({ text: "Era Manager • Server profile customization" });
        const rowOne = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_customize:avatar").setLabel("Set Avatar").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_customize:banner").setLabel("Set Banner").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_customize:nickname").setLabel("Nickname").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_customize:style").setLabel("Style My Name").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId("era_customize:bio").setLabel("About Me").setStyle(discord_js_1.ButtonStyle.Secondary));
        const rowTwo = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_customize:reset").setLabel("Reset Profile").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId("era_customize:view").setLabel("View My Avatar").setStyle(discord_js_1.ButtonStyle.Secondary));
        await interaction.reply({ embeds: [embed], components: [rowOne, rowTwo], ephemeral: true });
    },
};
exports.default = command;
//# sourceMappingURL=customize.js.map