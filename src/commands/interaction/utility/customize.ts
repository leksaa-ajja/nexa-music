/**
 * Project: Era Manager
 * Server-specific customization for Era Manager's own bot profile.
 */
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
} from "discord.js";
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "customize",
  description: "Open Era Manager's server profile studio.",
  aliases: ["customise", "botprofile"],
  category: "utility",
  premiumOnly: true,
  async run(client, interaction) {
    if (!interaction.guild) {
      await interaction.reply({ content: "Open this panel inside a server.", ephemeral: true });
      return;
    }

    const guild = interaction.guild;
    const me = guild.members.me ?? await guild.members.fetch(client.user!.id);
    const avatar = me.displayAvatarURL({ size: 512 });
    const banner = me.bannerURL({ size: 1024 });

    const profile = new EmbedBuilder()
      .setColor(0x8B72C8)
      .setAuthor({
        name: "ERA MANAGER",
        iconURL: client.user?.displayAvatarURL(),
      })
      .setTitle("Profile Studio")
      .setDescription(
        "Make **Era Manager** feel at home in this server. Build a server-specific identity with your own avatar, banner, nickname and bio.\n\n" +
        "\`\`\`ini\n[ PROFILE PREVIEW ]\n" +
        "Name   = " + (me.nickname ?? me.user.username) + "\n" +
        "Server = " + guild.name.slice(0, 48) + "\n" +
        "Status = Ready to customize\n\`\`\`",
      )
      .setThumbnail(avatar)
      .addFields(
        { name: "01  /  Identity", value: "Avatar, banner and server nickname.", inline: true },
        { name: "02  /  Appearance", value: "Typeface, decorative effects and preview colors.", inline: true },
        { name: "03  /  About", value: "A short server-specific bio for the bot.", inline: true },
      )
      .setFooter({ text: "SERVER PROFILE ONLY  •  Your members' profiles are never touched" });

    if (banner) profile.setImage(banner);

    const controls = new EmbedBuilder()
      .setColor(0x252536)
      .setTitle("Customization Controls")
      .setDescription(
        "**Identity**\n" +
        "Set Avatar  ·  Set Banner  ·  Nickname\n\n" +
        "**Appearance**\n" +
        "Style My Name  ·  Typeface  ·  Effects  ·  Palette\n\n" +
        "**Profile**\n" +
        "About Me  ·  View Profile  ·  Reset Profile\n\n" +
        "Changes are saved separately for each server. Discord controls which profile effects are available to bots; unsupported effects are shown as visual previews rather than falsely applied.",
      );

    const identityRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId("era_customize:avatar:" + interaction.user.id).setLabel("Avatar").setEmoji("🖼️").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("era_customize:banner:" + interaction.user.id).setLabel("Banner").setEmoji("🌄").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("era_customize:nickname:" + interaction.user.id).setLabel("Nickname").setEmoji("✏️").setStyle(ButtonStyle.Secondary),
    );
    const styleRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId("era_customize:style:" + interaction.user.id).setLabel("Style My Name").setEmoji("✨").setStyle(ButtonStyle.Primary),
      new ButtonBuilder().setCustomId("era_customize:bio:" + interaction.user.id).setLabel("About Me").setEmoji("💬").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("era_customize:view:" + interaction.user.id).setLabel("Preview Profile").setEmoji("👁️").setStyle(ButtonStyle.Secondary),
    );
    const manageRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId("era_customize:reset:" + interaction.user.id).setLabel("Reset Server Profile").setEmoji("↩️").setStyle(ButtonStyle.Danger),
    );

    await interaction.deferReply({ ephemeral: true });
    await interaction.editReply({
      embeds: [profile, controls],
      components: [identityRow, styleRow, manageRow],
    });
  },
};

export default command;
