/**
 * Era ! bug report command with persistent staff triage.
 */
import { ApplicationCommandOptionType, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } from "discord.js";
import { db } from "@/storage/db";
import { panelMessage, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const REPORT_CHANNEL_ID = "1575993081407344761";

function triageButtons(id: number) {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(`era_triage:report:${id}:reviewing`).setLabel("Under review").setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId(`era_triage:report:${id}:resolved`).setLabel("Resolve").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`era_triage:report:${id}:declined`).setLabel("Decline").setStyle(ButtonStyle.Danger),
    new ButtonBuilder().setCustomId(`era_triage:report:${id}:open`).setLabel("Reopen").setStyle(ButtonStyle.Secondary),
  );
}

const command: SlashCommand = {
  name: "report",
  description: "Submit a bug report to the Era ! team.",
  category: "community",
  guildOnly: true,
  options: [
    { name: "title", description: "Short summary of the bug", type: ApplicationCommandOptionType.String, required: true, maxLength: 100 },
    { name: "details", description: "What happened and how can it be reproduced?", type: ApplicationCommandOptionType.String, required: true, maxLength: 1800 },
  ],
  async run(client, interaction) {
    const title = interaction.options.getString("title", true).trim();
    const details = interaction.options.getString("details", true).trim();
    const channel = await client.channels.fetch(REPORT_CHANNEL_ID).catch(() => null);
    if (!channel || channel.type !== ChannelType.GuildText || !channel.isTextBased()) {
      await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Report channel unavailable", description: "The staff report channel is not configured or the bot cannot access it." } }));
      return;
    }

    const now = Date.now();
    const result = db.run(
      "INSERT INTO era_community_triage (guild_id, record_type, title, details, submitter_id, status, created_at, updated_at) VALUES (?, 'report', ?, ?, ?, 'open', ?, ?)",
      [interaction.guildId!, title, details, interaction.user.id, now, now],
    );
    const record = db.get<{ id: number }>("SELECT last_insert_rowid() AS id");
    const id = record?.id ?? result;
    try {
      const message = await channel.send({
        ...panelMessage({ panel: { eyebrow: "ERA ! / COMMUNITY INTAKE", title: "Bug Report #" + id, description: "**Status:** OPEN", lines: [
          "**Report:** " + title,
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
    await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Report submitted", description: "Thanks for helping improve Era !. Your report was delivered and saved for staff review as **#" + id + "**." } }));
  },
};
export default command;
