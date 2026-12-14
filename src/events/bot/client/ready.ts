/**
 * Project: Era !
 * Persistent claim panel publisher.
 */
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ActivityType, Events, type TextChannel } from "discord.js";
import type { NexaClient } from "@/types";
import { log } from "@/utils/logger";
import { postTopggStats } from "@/utils/topgg";
import { panelMessage } from "@/utils/discord";
import { db } from "@/storage/db";

const CLAIM_CHANNEL_ID = "1582096805464903812";
const SUPPORT_SERVER_ID = "1575257969854119936";

function claimComponents() {
  return [new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setCustomId("era_claim:no_prefix").setLabel("Claim 3 weeks").setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId("era_claim:special").setLabel("Claim Special Access").setStyle(ButtonStyle.Success),
  )];
}

async function publishClaimPanel(client: NexaClient): Promise<void> {
  const channel = await client.channels.fetch(CLAIM_CHANNEL_ID);
  if (!channel || !channel.isTextBased() || !("send" in channel)) {
    log("warn", "access", "Claim panel channel is unavailable or not text-based");
    return;
  }

  const textChannel = channel as TextChannel;
  const panel = panelMessage({
    panel: {
      eyebrow: "Era ! / Free Access",
      title: "Era ! Access Claims",
      description: "Claim temporary access benefits for your account. Both benefits last **3 weeks** and have separate expiry dates.",
      lines: [
        "**No-Prefix Access**",
        "Run supported Era ! commands without typing your server prefix. It works in every server where Era ! is available.",
        "",
        "**Special Access**",
        "Unlock eligible premium-only commands and customization features for 3 weeks.",
        "",
        "**How to claim**",
        "1. Press the relevant claim button below.",
        "2. Era ! checks that you are a member of the official support server.",
        "3. Your access is activated and Era ! sends the exact expiry date to your Discord DMs.",
        "4. After it expires, return here and claim again.",
        "",
        "Support server: https://discord.com/channels/1575257969854119936",
        "",
        "Keep your DMs open so the confirmation can reach you. Claims are free and do not require payment.",
      ],
    },
    components: claimComponents(),
  });

  const saved = db.get<{ channel_id: string; message_id: string }>(
    "SELECT channel_id, message_id FROM access_panel WHERE panel_key = ?",
    ["main"],
  );
  let existing = saved?.channel_id === CLAIM_CHANNEL_ID
    ? await textChannel.messages.fetch(saved.message_id).catch(() => null)
    : null;

  if (!existing) {
    const messages = await channel.messages.fetch({ limit: 25 }).catch(() => null);
    existing = messages?.find((message) =>
      message.author.id === client.user?.id &&
      message.components.some((row) => row.components.some((component) =>
        "customId" in component && typeof component.customId === "string" && component.customId.startsWith("era_claim:"),
      )),
    ) ?? null;
  }

  if (existing) {
    await existing.edit(panel);
    db.run(
      "INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id",
      ["main", CLAIM_CHANNEL_ID, existing.id],
    );
    log("success", "access", "Updated the existing Era ! claim panel");
  } else {
    const sent = await textChannel.send(panel);
    db.run(
      "INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id",
      ["main", CLAIM_CHANNEL_ID, sent.id],
    );
    log("success", "access", "Published the Era ! claim panel");
  }
}

export default function registerReady(client: NexaClient): void {
  client.on(Events.ClientReady, async (readyClient) => {
    client.riffy.init(readyClient.user.id);
    readyClient.user.setPresence({
      activities: [{ name: "Era ! | /help", type: ActivityType.Listening }],
      status: "online",
    });
    await postTopggStats(client);
    if (!client.shard || client.shard.ids.includes(0)) {
      await publishClaimPanel(client).catch((error) => {
        log("error", "access", "Could not publish the claim panel", error);
      });
    }
    log("success", "client", "Logged in as " + readyClient.user.tag + " (Era !)");
  });
}
