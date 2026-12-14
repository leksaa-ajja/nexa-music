/**
 * ERA MANAGER feature suggestion command.
 */
import { ApplicationCommandOptionType, ChannelType } from "discord.js";
import { panelMessage, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const SUGGESTION_CHANNEL_ID = "1575993080820142181";

const command: SlashCommand = {
  name: "suggestion",
  description: "Send a feature suggestion to the Era Manager team.",
  category: "community",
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
    await channel.send({
      ...panelMessage({ panel: { title: "New Feature Suggestion", lines: [
        "**Idea:** " + idea,
        "**Submitted by:** <@" + interaction.user.id + "> (`" + interaction.user.id + "`)",
        "**Server:** " + (interaction.guild?.name ?? "Unknown"),
        "",
        "**Details**",
        details,
      ] } }),
      allowedMentions: { parse: [], users: [] },
    });
    await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Suggestion submitted", description: "Thanks for sharing your idea. The ERA MANAGER team can now review it." } }));
  },
};
export default command;
