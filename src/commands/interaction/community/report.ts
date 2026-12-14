/**
 * ERA MANAGER bug report command.
 */
import { ApplicationCommandOptionType, ChannelType } from "discord.js";
import { panelMessage, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const REPORT_CHANNEL_ID = "1575993081407344761";

const command: SlashCommand = {
  name: "report",
  description: "Submit a bug report to the Era Manager team.",
  category: "community",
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
    await channel.send({
      ...panelMessage({ panel: { title: "New Bug Report", lines: [
        "**Report:** " + title,
        "**Submitted by:** <@" + interaction.user.id + "> (`" + interaction.user.id + "`)",
        "**Server:** " + (interaction.guild?.name ?? "Unknown"),
        "",
        "**Details**",
        details,
      ] } }),
      allowedMentions: { parse: [], users: [] },
    });
    await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Report submitted", description: "Thanks for helping improve ERA MANAGER. Your bug report has been delivered to the team." } }));
  },
};
export default command;
