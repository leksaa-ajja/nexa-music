/**
 * Reversible, developer-only development-server text lockdown.
 * Only the @everyone SendMessages bit is changed; every original state is saved first.
 */
import { randomUUID } from "node:crypto";
import {
  ApplicationCommandOptionType,
  ChannelType,
  PermissionFlagsBits,
  type TextChannel,
  type NewsChannel,
} from "discord.js";
import { db } from "@/storage/db";
import { panelEdit, panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
type LockdownChannel = TextChannel | NewsChannel;
type OriginalState = "allow" | "deny" | "unset";
type Snapshot = { channel_id: string; original_send_messages: OriginalState; restored: number };

function logOperation(guildId: string, actorId: string, type: string, details: string) {
  db.run(
    "INSERT INTO era_ops_events (guild_id, actor_id, event_type, details, created_at) VALUES (?, ?, ?, ?, ?)",
    [guildId, actorId, type, details, Date.now()],
  );
}

function originalState(channel: LockdownChannel, guildId: string): OriginalState {
  const overwrite = channel.permissionOverwrites.cache.get(guildId);
  if (overwrite?.deny.has(PermissionFlagsBits.SendMessages)) return "deny";
  if (overwrite?.allow.has(PermissionFlagsBits.SendMessages)) return "allow";
  return "unset";
}

async function restoreOne(channel: LockdownChannel, guildId: string, state: OriginalState, reason: string) {
  await channel.permissionOverwrites.edit(
    guildId,
    { SendMessages: state === "allow" ? true : state === "deny" ? false : null },
    { reason },
  );
}

const command: SlashCommand = {
  name: "lockdown",
  description: "Preview, apply and safely restore a reversible development-server text lockdown.",
  category: "developer",
  developerOnly: true,
  guildOnly: true,
  options: [
    {
      name: "action",
      description: "Choose a lockdown operation",
      type: ApplicationCommandOptionType.String,
      required: true,
      choices: [
        { name: "Preview affected channels", value: "preview" },
        { name: "Apply lockdown", value: "lockdown" },
        { name: "Restore saved permissions", value: "restore" },
        { name: "View lockdown status", value: "status" },
      ],
    },
    {
      name: "confirmation",
      description: "Type LOCKDOWN or RESTORE to confirm the matching operation",
      type: ApplicationCommandOptionType.String,
      required: false,
      max_length: 20,
    },
  ],
  async run(client, interaction) {
    const guild = interaction.guild;
    if (!guild || interaction.guildId !== DEVELOPMENT_GUILD_ID || !client.config.developers.includes(interaction.user.id)) {
      await interaction.reply(panelReply({
        ephemeral: true,
        panel: {
          title: "Developer access required",
          description: "Lockdown and recovery are restricted to configured Era ! developers in the development server.",
        },
      }));
      return;
    }

    // Channel fetches and permission updates can exceed Discord's 3-second initial response window.
    // Acknowledge privately first, then edit this response when the operation finishes.
    await interaction.deferReply({ ephemeral: true });

    const action = interaction.options.getString("action", true);
    const confirmation = interaction.options.getString("confirmation")?.trim().toUpperCase() ?? "";
    const active = db.get<{ session_id: string; status: string; created_at: number; created_by: string }>(
      "SELECT session_id, status, created_at, created_by FROM era_lockdown_sessions WHERE guild_id = ? AND status IN ('preparing', 'active', 'partial', 'restoring') ORDER BY created_at DESC LIMIT 1",
      [guild.id],
    );

    if (action === "status") {
      if (!active) {
        await interaction.editReply(panelEdit({ panel: {
          eyebrow: "ERA ! / SECURITY",
          title: "Lockdown Status",
          description: "No active or partially recovered lockdown is recorded.",
        }}));
        return;
      }
      const counts = db.get<{ total: number; restored: number }>(
        "SELECT COUNT(*) AS total, COALESCE(SUM(restored), 0) AS restored FROM era_lockdown_overwrites WHERE session_id = ?",
        [active.session_id],
      );
      await interaction.editReply(panelEdit({ panel: {
        eyebrow: "ERA ! / SECURITY",
        title: "Lockdown Status",
        lines: [
          "State: **" + active.status.toUpperCase() + "**",
          "Session: `" + active.session_id + "`",
          "Started: <t:" + Math.floor(active.created_at / 1000) + ":F>",
          "Started by: <@" + active.created_by + ">",
          "Saved channels: **" + (counts?.total ?? 0) + "**",
          "Restored channels: **" + (counts?.restored ?? 0) + "**",
          "Only the @everyone Send Messages overwrite is managed by this feature.",
        ],
      }}));
      return;
    }

    const fetched = await guild.channels.fetch();
    const allTextChannels = [...fetched.values()].filter(
      (channel): channel is LockdownChannel =>
        channel?.type === ChannelType.GuildText || channel?.type === ChannelType.GuildAnnouncement,
    );
    const me = guild.members.me ?? await guild.members.fetch(client.user!.id).catch(() => null);
    const manageable = me?.permissions.has(PermissionFlagsBits.ManageChannels)
      ? allTextChannels.filter((channel) => channel.permissionsFor(me)?.has(PermissionFlagsBits.ManageChannels))
      : [];
    const skipped = allTextChannels.length - manageable.length;

    if (action === "preview") {
      await interaction.editReply(panelEdit({ panel: {
        eyebrow: "ERA ! / SECURITY PREVIEW",
        title: "Text Lockdown Preview",
        description: "No permissions have been changed.",
        lines: [
          "Text and announcement channels found: **" + allTextChannels.length + "**",
          "Channels the bot can manage: **" + manageable.length + "**",
          "Skipped due to missing access: **" + skipped + "**",
          "Change: deny only @everyone's **Send Messages** permission in manageable channels.",
          "Unaffected: View Channel, staff roles, voice channels, threads, and all other permission bits.",
          active ? "Existing lockdown state: **" + active.status + "** — restore it before starting another session." : "No existing lockdown session is active.",
          "To apply: run `/lockdown action:lockdown confirmation:LOCKDOWN`.",
        ],
      }}));
      return;
    }

    if (action === "lockdown") {
      if (confirmation !== "LOCKDOWN") {
        await interaction.editReply(panelEdit({ panel: {
          title: "Confirmation required",
          description: "Review the preview, then repeat the command with confirmation set to **LOCKDOWN**.",
        }}));
        return;
      }
      if (active) {
        await interaction.editReply(panelEdit({ panel: {
          title: "Existing session must be recovered first",
          description: "A lockdown session is already active or incomplete. Run `/lockdown action:restore confirmation:RESTORE` before creating another snapshot.",
        }}));
        return;
      }
      if (!manageable.length) {
        await interaction.editReply(panelEdit({ panel: {
          title: "No manageable text channels",
          description: "Era ! needs the Manage Channels permission and access to at least one text or announcement channel.",
        }}));
        return;
      }

      const now = Date.now();
      const sessionId = randomUUID();
      db.run(
        "INSERT INTO era_lockdown_sessions (session_id, guild_id, status, created_by, created_at, updated_at) VALUES (?, ?, 'preparing', ?, ?, ?)",
        [sessionId, guild.id, interaction.user.id, now, now],
      );
      try {
        // Persist every original state before making the first Discord permission change.
        for (const channel of manageable) {
          db.run(
            "INSERT INTO era_lockdown_overwrites (session_id, channel_id, original_send_messages, restored) VALUES (?, ?, ?, 0)",
            [sessionId, channel.id, originalState(channel, guild.id)],
          );
        }
      } catch (error) {
        db.run("UPDATE era_lockdown_sessions SET status = 'failed', updated_at = ? WHERE session_id = ?", [Date.now(), sessionId]);
        throw error;
      }

      db.run("UPDATE era_lockdown_sessions SET status = 'active', updated_at = ? WHERE session_id = ?", [Date.now(), sessionId]);
      const changed: LockdownChannel[] = [];
      const failures: string[] = [];
      for (const channel of manageable) {
        try {
          await channel.permissionOverwrites.edit(
            guild.id,
            { SendMessages: false },
            { reason: "Era ! reversible developer-confirmed text lockdown (" + sessionId + ")" },
          );
          changed.push(channel);
        } catch {
          failures.push(channel.name);
          break;
        }
      }

      if (failures.length) {
        const rows = db.all<Snapshot>(
          "SELECT channel_id, original_send_messages, restored FROM era_lockdown_overwrites WHERE session_id = ?",
          [sessionId],
        );
        const rollbackFailures: string[] = [];
        for (const channel of changed.reverse()) {
          const row = rows.find((entry) => entry.channel_id === channel.id);
          if (!row) { rollbackFailures.push(channel.name); continue; }
          try {
            await restoreOne(channel, guild.id, row.original_send_messages, "Rollback incomplete Era ! lockdown " + sessionId);
            db.run("UPDATE era_lockdown_overwrites SET restored = 1 WHERE session_id = ? AND channel_id = ?", [sessionId, channel.id]);
          } catch {
            rollbackFailures.push(channel.name);
          }
        }
        const finalState = rollbackFailures.length ? "partial" : "rolled_back";
        db.run("UPDATE era_lockdown_sessions SET status = ?, updated_at = ? WHERE session_id = ?", [finalState, Date.now(), sessionId]);
        logOperation(guild.id, interaction.user.id, "lockdown-failed", "Session " + sessionId + "; failed at #" + failures[0] + "; rollback failures: " + (rollbackFailures.join(", ") || "none"));
        await interaction.editReply(panelEdit({ panel: {
          title: rollbackFailures.length ? "Lockdown partially applied — recovery needed" : "Lockdown cancelled and rolled back",
          description: rollbackFailures.length
            ? "Discord rejected a channel update and automatic rollback was incomplete. Run the restore action to retry recovery."
            : "Discord rejected a channel update. Changes already made were restored from the saved snapshot.",
          lines: ["Failed channel: #" + failures[0], "Rollback failures: " + (rollbackFailures.join(", ") || "None"), "Session: `" + sessionId + "`"],
        }}));
        return;
      }

      logOperation(guild.id, interaction.user.id, "lockdown-applied", "Session " + sessionId + "; " + changed.length + " text channels; " + skipped + " skipped.");
      await interaction.editReply(panelEdit({ panel: {
        eyebrow: "ERA ! / SECURITY",
        title: "Text Lockdown Applied",
        description: "The confirmed lockdown is active. Original @everyone Send Messages states are saved persistently for recovery after a restart.",
        lines: [
          "Updated channels: **" + changed.length + "**",
          "Skipped channels: **" + skipped + "**",
          "Session: `" + sessionId + "`",
          "Restore with `/lockdown action:restore confirmation:RESTORE`.",
        ],
      }}));
      return;
    }

    if (action === "restore") {
      if (confirmation !== "RESTORE") {
        await interaction.editReply(panelEdit({ panel: {
          title: "Recovery confirmation required",
          description: "Repeat the command with confirmation set to **RESTORE** to restore saved channel permission states.",
        }}));
        return;
      }
      if (!active) {
        await interaction.editReply(panelEdit({ panel: {
          title: "No recovery snapshot found",
          description: "There is no active or incomplete lockdown snapshot to restore.",
        }}));
        return;
      }

      db.run("UPDATE era_lockdown_sessions SET status = 'restoring', updated_at = ? WHERE session_id = ?", [Date.now(), active.session_id]);
      const rows = db.all<Snapshot>(
        "SELECT channel_id, original_send_messages, restored FROM era_lockdown_overwrites WHERE session_id = ? AND restored = 0 ORDER BY channel_id",
        [active.session_id],
      );
      const failed: string[] = [];
      for (const row of rows) {
        const channel = await guild.channels.fetch(row.channel_id).catch(() => null);
        if (!channel || (channel.type !== ChannelType.GuildText && channel.type !== ChannelType.GuildAnnouncement)) {
          failed.push(row.channel_id);
          continue;
        }
        try {
          await restoreOne(channel, guild.id, row.original_send_messages, "Restore Era ! lockdown snapshot " + active.session_id);
          db.run("UPDATE era_lockdown_overwrites SET restored = 1 WHERE session_id = ? AND channel_id = ?", [active.session_id, row.channel_id]);
        } catch {
          failed.push(channel.name);
        }
      }

      const remaining = db.get<{ count: number }>(
        "SELECT COUNT(*) AS count FROM era_lockdown_overwrites WHERE session_id = ? AND restored = 0",
        [active.session_id],
      )?.count ?? 0;
      const finalState = remaining === 0 ? "restored" : "partial";
      db.run("UPDATE era_lockdown_sessions SET status = ?, updated_at = ? WHERE session_id = ?", [finalState, Date.now(), active.session_id]);
      logOperation(guild.id, interaction.user.id, finalState === "restored" ? "lockdown-restored" : "lockdown-restore-partial",
        "Session " + active.session_id + "; restored " + (rows.length - failed.length) + "; remaining " + remaining + ".");
      await interaction.editReply(panelEdit({ panel: {
        eyebrow: "ERA ! / SECURITY RECOVERY",
        title: finalState === "restored" ? "Permissions Restored" : "Recovery Incomplete",
        description: finalState === "restored"
          ? "All saved @everyone Send Messages states have been restored to their original values."
          : "Some channels could not be restored. The remaining snapshot entries are retained; run restore again after fixing channel access.",
        lines: ["Restored in this pass: **" + (rows.length - failed.length) + "**", "Still pending: **" + remaining + "**", "Session: `" + active.session_id + "`"],
      }}));
    }
  },
};

export default command;
