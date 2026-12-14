/** Era Manager per-server prefix settings. */
import { ApplicationCommandOptionType, PermissionFlagsBits } from "discord.js";
import { db } from "@/storage/db";
import { panelReply } from "@/utils/discord";
import type { SlashCommand } from "@/types";

const command: SlashCommand = {
  name: "prefix",
  description: "View or change this server's command prefix.",
  category: "settings",
  aliases: ["setprefix"],
  userPermissions: [PermissionFlagsBits.ManageGuild],
  options: [
    { name: "action", description: "Choose an action", type: ApplicationCommandOptionType.String, required: true, choices: [
      { name: "View", value: "view" }, { name: "Set", value: "set" }, { name: "Reset", value: "reset" }
    ]},
    { name: "value", description: "New prefix (1-5 characters)", type: ApplicationCommandOptionType.String, required: false }
  ],
  async run(client, interaction) {
    if (!interaction.guildId || !interaction.guild) {
      await interaction.reply(panelReply({ ephemeral: true, panel: { eyebrow: "Prefix settings", title: "Server only", description: "Use this command inside a server." } }));
      return;
    }
    const action = interaction.options.getString("action", true);
    const current = db.get<{ prefix: string }>("SELECT prefix FROM guild_prefixes WHERE guild_id = ?", [interaction.guildId])?.prefix ?? client.config.prefix;
    if (action === "view") {
      await interaction.reply(panelReply({ ephemeral: true, panel: { eyebrow: "Era Manager / Settings", title: "Server prefix", lines: [`Current prefix: \`${current}\``, `Try: \`${current}play song name\``] } }));
      return;
    }
    if (action === "reset") {
      db.run("DELETE FROM guild_prefixes WHERE guild_id = ?", [interaction.guildId]);
      await interaction.reply(panelReply({ ephemeral: true, panel: { eyebrow: "Era Manager / Settings", title: "Prefix reset", description: `This server now uses the default prefix \`${client.config.prefix}\`.` } }));
      return;
    }
    const value = interaction.options.getString("value")?.trim();
    if (!value || value.length > 5 || /\\s/.test(value)) {
      await interaction.reply(panelReply({ ephemeral: true, panel: { eyebrow: "Prefix settings", title: "Invalid prefix", description: "Choose a prefix from 1 to 5 characters with no spaces. Example: ! or ." } }));
      return;
    }
    db.run("INSERT INTO guild_prefixes (guild_id, prefix) VALUES (?, ?) ON CONFLICT(guild_id) DO UPDATE SET prefix = excluded.prefix", [interaction.guildId, value]);
    await interaction.reply(panelReply({ ephemeral: true, panel: { eyebrow: "Era Manager / Settings", title: "Prefix updated", lines: [`New prefix: \`${value}\``, `Try: \`${value}play song name\``, "This setting is saved for this server only."] } }));
  }
};
export default command;
