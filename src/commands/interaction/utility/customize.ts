/**
 * Project: Era Manager
 * Server-only profile customization for every member.
 */

import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import { db } from "@/storage/db";
import { panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "customize",
  description: "Customize your nickname and server bio.",
  aliases: ["profile", "customise"],
  category: "utility",
  async run(_client, interaction) {
    const guildId = interaction.guildId;
    if (!guildId) {
      await interaction.reply(panelReply({
        ephemeral: true,
        panel: {
          eyebrow: "Customize Me",
          title: "Server only",
          description: "Use this feature inside a server.",
        },
      }));
      return;
    }

    const profile = db.get<{ bio: string | null; base_nickname: string | null }>(
      "SELECT bio, base_nickname FROM customize_profiles WHERE guild_id = ? AND user_id = ?",
      [guildId, interaction.user.id],
    );

    const buttons = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(`era_customize:${interaction.user.id}:nickname`)
        .setLabel("Nickname")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`era_customize:${interaction.user.id}:style`)
        .setLabel("Style My Name")
        .setStyle(ButtonStyle.Success),
      new ButtonBuilder()
        .setCustomId(`era_customize:${interaction.user.id}:bio`)
        .setLabel("About Me")
        .setStyle(ButtonStyle.Secondary),
      new ButtonBuilder()
        .setCustomId(`era_customize:${interaction.user.id}:reset`)
        .setLabel("Reset")
        .setStyle(ButtonStyle.Danger),
    );

    await interaction.reply(panelReply({
      ephemeral: true,
      panel: {
        eyebrow: "Customize Me",
        title: "Your server profile",
        description: "Personalize how you appear in this server. These settings do not change your global Discord profile.",
        lines: [
          `Current nickname: ${interaction.member && "displayName" in interaction.member ? interaction.member.displayName : interaction.user.username}`,
          `Server bio: ${profile?.bio || "Not set"}`,
          "Nickname changes require the bot to have Manage Nicknames and a role higher than yours.",
          "Name styles apply Unicode text to your server nickname.",
        ],
      },
      components: [buttons as any],
    }));
  },
};

export default command;
