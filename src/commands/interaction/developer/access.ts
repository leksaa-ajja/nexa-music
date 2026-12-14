/**
 * Project: Era !
 * Developer-only temporary access management.
 */
import { ApplicationCommandOptionType } from "discord.js";
import { db } from "@/storage/db";
import { formatExpiry, getAccess, type AccessType } from "@/utils/access";
import { panelMessage, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "access",
  description: "Manage temporary Era ! access grants.",
  category: "developer",
  developerOnly: true,
  prefixcmd: false,
  options: [
    {
      name: "action",
      description: "Choose an access action",
      type: ApplicationCommandOptionType.String,
      required: true,
      choices: [
        { name: "Grant", value: "grant" },
        { name: "Revoke", value: "revoke" },
        { name: "Check", value: "check" },
      ],
    },
    {
      name: "user",
      description: "User whose access you want to manage",
      type: ApplicationCommandOptionType.User,
      required: true,
    },
    {
      name: "benefit",
      description: "Access benefit to manage",
      type: ApplicationCommandOptionType.String,
      required: true,
      choices: [
        { name: "No-Prefix", value: "no_prefix" },
        { name: "Special Access", value: "special" },
      ],
    },
    {
      name: "days",
      description: "Grant duration in days (default: 21; maximum: 365)",
      type: ApplicationCommandOptionType.Integer,
      required: false,
      min_value: 1,
      max_value: 365,
    },
  ],
  async run(_client, interaction) {
    const action = interaction.options.getString("action", true);
    const target = interaction.options.getUser("user", true);
    const benefit = interaction.options.getString("benefit", true) as AccessType;
    const days = interaction.options.getInteger("days") ?? 21;
    const benefitName = benefit === "no_prefix" ? "No-Prefix Access" : "Special Access";

    if (action === "revoke") {
      db.run("DELETE FROM user_access WHERE user_id = ? AND access_type = ?", [target.id, benefit]);
      await interaction.reply(panelReply({
        ephemeral: true,
        panel: { eyebrow: "Era ! / Developer", title: "Access revoked", description: benefitName + " was revoked for <@" + target.id + ">." },
      }));
      return;
    }

    if (action === "check") {
      const record = getAccess(target.id, benefit);
      await interaction.reply(panelReply({
        ephemeral: true,
        panel: {
          eyebrow: "Era ! / Developer",
          title: record ? "Access active" : "No active access",
          description: record
            ? benefitName + " for <@" + target.id + "> expires **" + formatExpiry(record.expires_at) + "**."
            : "<@" + target.id + "> does not currently have " + benefitName + ".",
        },
      }));
      return;
    }

    const now = Date.now();
    const expiresAt = now + days * 24 * 60 * 60 * 1000;
    db.run(
      "INSERT INTO user_access (user_id, access_type, expires_at, granted_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, access_type) DO UPDATE SET expires_at = excluded.expires_at, granted_at = excluded.granted_at",
      [target.id, benefit, expiresAt, now],
    );
    const expiry = formatExpiry(expiresAt);
    await interaction.reply(panelReply({
      ephemeral: true,
      panel: {
        eyebrow: "Era ! / Developer",
        title: "Access granted",
        description: benefitName + " granted to <@" + target.id + "> for **" + days + " days**. Expiry: **" + expiry + "**.",
      },
    }));
    await target.send(panelMessage({
      panel: {
        eyebrow: "Era ! / Access Confirmation",
        title: benefitName + " granted",
        description: "A developer granted you " + benefitName + ". It is active until **" + expiry + "**.",
      },
    })).catch(() => undefined);
  },
};

export default command;
