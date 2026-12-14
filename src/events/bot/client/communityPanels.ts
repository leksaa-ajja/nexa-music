/**
 * Persistent bug-report and suggestion panels.
 * Button submissions open Discord modals and route to the configured staff channels.
 */
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  Events,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  type TextChannel,
} from "discord.js";
import type { NexaClient } from "@/types";
import { db } from "@/storage/db";
import { panelEdit, panelMessage, panelReply } from "@/utils/discord";
import { log } from "@/utils/logger";

const REPORT_PANEL_CHANNEL = "1575993081407344761";
const SUGGESTION_PANEL_CHANNEL = "1575993080820142181";

function actionRow(id: string, label: string, emoji: string) {
  return [new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId(id).setLabel(label).setEmoji(emoji).setStyle(ButtonStyle.Primary),
  )];
}

async function publishPanel(client: NexaClient, key: string, channelId: string, title: string, description: string, buttonId: string, buttonLabel: string, emoji: string): Promise<void> {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel || channel.type !== ChannelType.GuildText) {
    log("warn", "community", key + " panel channel is unavailable");
    return;
  }
  const textChannel = channel as TextChannel;
  const components = actionRow(buttonId, buttonLabel, emoji);
  const panel = {
    panel: { title, description, lines: ["Press the button below and complete the short form. Your submission will be forwarded to the team."] },
    components,
  };
  const saved = db.get<{ channel_id: string; message_id: string }>("SELECT channel_id, message_id FROM community_panels WHERE panel_key = ?", [key]);
  const savedMessage = saved?.channel_id === channelId
    ? await textChannel.messages.fetch(saved.message_id).catch(() => null)
    : null;
  const recent = await textChannel.messages.fetch({ limit: 100 });
  const matching = [...recent.values()]
    .filter((message) => message.author.id === client.user?.id
      && message.components.some((row) => "components" in row && row.components.some((component) => "customId" in component && component.customId === buttonId)))
    .sort((a, b) => b.createdTimestamp - a.createdTimestamp);
  const existing = savedMessage ?? matching[0] ?? null;
  // Keep one canonical panel for this feature and clean up older duplicates.
  await Promise.all(matching.filter((message) => message.id !== existing?.id)
    .map((message) => message.delete().catch(() => null)));
  if (existing) {
    await existing.edit(panelEdit(panel));
    db.run("UPDATE community_panels SET channel_id = ?, message_id = ? WHERE panel_key = ?", [channelId, existing.id, key]);
  } else {
    const sent = await textChannel.send(panelMessage(panel));
    db.run("INSERT INTO community_panels (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", [key, channelId, sent.id]);
  }
}

export default function registerCommunityPanels(client: NexaClient): void {
  client.on(Events.ClientReady, async () => {
    if (client.shard && !client.shard.ids.includes(0)) return;
    await Promise.all([
      publishPanel(client, "report", REPORT_PANEL_CHANNEL, "Bug Reports", "Found a bug or something not working correctly? Let the ERA MANAGER team know.", "era_community:report", "Submit Bug Report", "🐛"),
      publishPanel(client, "suggestion", SUGGESTION_PANEL_CHANNEL, "Suggestions", "Have an idea that could make ERA MANAGER better? Share it with the team.", "era_community:suggestion", "Submit Suggestion", "💡"),
    ]).catch((error) => log("error", "community", "Could not publish community panels", error));
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (interaction.isButton() && (interaction.customId === "era_community:report" || interaction.customId === "era_community:suggestion")) {
      const isReport = interaction.customId.endsWith("report");
      const modal = new ModalBuilder()
        .setCustomId(isReport ? "era_community_modal:report" : "era_community_modal:suggestion")
        .setTitle(isReport ? "Submit a Bug Report" : "Submit a Suggestion");
      const title = new TextInputBuilder()
        .setCustomId("title")
        .setLabel(isReport ? "Bug summary" : "Suggestion title")
        .setStyle(TextInputStyle.Short)
        .setRequired(true)
        .setMaxLength(100);
      const details = new TextInputBuilder()
        .setCustomId("details")
        .setLabel(isReport ? "What happened? Include steps if possible." : "Explain your idea and how it should work.")
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true)
        .setMaxLength(1800);
      modal.addComponents(
        new ActionRowBuilder<TextInputBuilder>().addComponents(title),
        new ActionRowBuilder<TextInputBuilder>().addComponents(details),
      );
      await interaction.showModal(modal);
      return;
    }

    if (interaction.isModalSubmit() && (interaction.customId === "era_community_modal:report" || interaction.customId === "era_community_modal:suggestion")) {
      const isReport = interaction.customId.endsWith("report");
      const destination = isReport ? REPORT_PANEL_CHANNEL : SUGGESTION_PANEL_CHANNEL;
      const title = interaction.fields.getTextInputValue("title").trim();
      const details = interaction.fields.getTextInputValue("details").trim();
      const channel = await client.channels.fetch(destination).catch(() => null);
      if (!channel || channel.type !== ChannelType.GuildText) {
        await interaction.reply(panelReply({ ephemeral: true, panel: { title: "Submission unavailable", description: "The team channel is unavailable right now. Please try again later." } }));
        return;
      }
      await (channel as TextChannel).send({
        ...panelMessage({ panel: { title: isReport ? "New Bug Report" : "New Suggestion", lines: [
          "**Title:** " + title,
          "**Submitted by:** <@" + interaction.user.id + "> (`" + interaction.user.id + "`)",
          "**Server:** " + (interaction.guild?.name ?? "Unknown"),
          "",
          "**Details**",
          details,
        ] } }),
        allowedMentions: { parse: [], users: [] },
      });
      await interaction.reply(panelReply({ ephemeral: true, panel: { title: isReport ? "Report submitted" : "Suggestion submitted", description: "Thank you. Your submission has been delivered to the ERA MANAGER team." } }));
    }
  });
}
