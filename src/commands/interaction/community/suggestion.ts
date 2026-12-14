/**
 * Era ! feature suggestion command with persistent staff triage.
 */
import { ApplicationCommandOptionType, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } from "discord.js";
import { db } from "@/storage/db";
import { panelMessage, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const SUGGESTION_CHANNEL_ID = "1575993080820142181";

function triageButtons(id: number) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`era_triage:suggestion:${id}:reviewing`).setLabel("Under review").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`era_triage:suggestion:${id}:resolved`).setLabel("Accept").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`era_triage:suggestion:${id}:declined`).setLabel("Decline").setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId(`era_triage:suggestion:${id}:open`).setLabel("Reopen").setStyle(ButtonStyle.Secondary),
  );
}

const command: SlashCommand = {
  name: "suggestion",
  description: "Send a feature suggestion to the Era ! team.",
  category: "community",
  guildOnly: true,
  options: [
    { name: "idea", description: "What would you like to see added?", type: ApplicationCommandOptionType.String, required: true, maxLength: 100 },
    { name: "details", description: "Explain how your idea should work", type: ApplicationCommandOptionType.String, required: true, maxLength: 1800 },
  ],
  async run(client, interaction) {
    const idea = interaction.options.getString("idea", true).trim();
    const details = interaction.options.getString("details", true).trim();
    const channel = await client.channels.fetch(SUGGESTION_CHANNEL_ID).catch(() => null);
    if (!channel || channel.type !== ChannelType.GuildText || !channel.isTextBased()) {
      await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Suggestion channel unavailable", description: "The suggestion channel is not configured or the bot cannot access it." } }));
      return;
    }

    const now = Date.now();
    db.run(
      "INSERT INTO era_community_triage (guild_id, record_type, title, details, submitter_id, status, created_at, updated_at) VALUES (?, 'suggestion', ?, ?, ?, 'open', ?, ?)",
      [interaction.guildId!, idea, details, interaction.user.id, now, now],
    );
    const record = db.get<{ id: number }>("SELECT last_insert_rowid() AS id");
    const id = record?.id ?? 0;
    try {
      const message = await channel.send({
        ...panelMessage({ panel: { eyebrow: "ERA ! / COMMUNITY INTAKE", title: "Feature Suggestion #" + id, description: "**Status:** OPEN", lines: [
          "**Idea:** " + idea,
          "**Submitted by:** <@" + interaction.user.id + ">",
          "**Server:** " + (interaction.guild?.name ?? "Unknown"),
          "",
          "**Details**",
          details,
        ] }, components: [triageButtons(id)] }),
        allowedMentions: { parse: [], users: [] },
      });
      db.run("UPDATE era_community_triage SET message_id = ? WHERE id = ?", [message.id, id]);
    } catch (error) {
      db.run("DELETE FROM era_community_triage WHERE id = ?", [id]);
      throw error;
    }
    await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Suggestion submitted", description: "Your idea was delivered and saved for staff review as **#" + id + "**." } }));
  },
};
export default command;
