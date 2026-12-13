/**
 * Project: Era Manager
 * Handles server profile customization buttons, menus, and modals.
 */

import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
  StringSelectMenuBuilder,
  type ModalActionRowComponentBuilder,
} from "discord.js";
import { db } from "@/storage/db";
import { panelReply } from "@/utils/discord";
import type { NexaClient } from "@/types";

type StyleName = "bold" | "italic" | "script" | "mono";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const styleMaps: Record<StyleName, string> = {
  bold: "𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳",
  italic: "𝐴𝐵𝐶𝐷𝐸𝐹𝐺𝐻𝐼𝐽𝐾𝐿𝑀𝑁𝑂𝑃𝑄𝑅𝑆𝑇𝑈𝑉𝑊𝑋𝑌𝑍𝑎𝑏𝑐𝑑𝑒𝑓𝑔ℎ𝑖𝑗𝑘𝑙𝑚𝑛𝑜𝑝𝑞𝑟𝑠𝑡𝑢𝑣𝑤𝑥𝑦𝑧",
  script: "𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏",
  mono: "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣",
};

function stylize(value: string, style: StyleName): string {
  const source = Array.from(alphabet);
  const target = Array.from(styleMaps[style]);
  const map = new Map(source.map((character, index) => [character, target[index]]));
  return Array.from(value, (character) => map.get(character) ?? character).join("");
}

function saveProfile(guildId: string, userId: string, bio: string | null, baseNickname: string | null): void {
  db.run(
    `INSERT INTO customize_profiles (guild_id, user_id, bio, base_nickname, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(guild_id, user_id) DO UPDATE SET
       bio = excluded.bio,
       base_nickname = excluded.base_nickname,
       updated_at = excluded.updated_at`,
    [guildId, userId, bio, baseNickname, new Date().toISOString()],
  );
}

async function sendNotice(interaction: any, title: string, description: string): Promise<void> {
  await interaction.reply(panelReply({
    ephemeral: true,
    panel: { eyebrow: "Customize Me", title, description },
  }));
}

export default function registerCustomizeInteractions(client: NexaClient): void {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.inGuild() || !interaction.guild) return;

    if (interaction.isButton() && interaction.customId.startsWith("era_customize:")) {
      const [, ownerId, action] = interaction.customId.split(":");
      if (ownerId !== interaction.user.id) {
        await sendNotice(interaction, "This menu belongs to someone else", "Run the customize command to open your own profile menu.");
        return;
      }

      const member = await interaction.guild.members.fetch(interaction.user.id);
      const profile = db.get<{ bio: string | null; base_nickname: string | null }>(
        "SELECT bio, base_nickname FROM customize_profiles WHERE guild_id = ? AND user_id = ?",
        [interaction.guildId, interaction.user.id],
      );

      if (action === "nickname" || action === "bio") {
        const isNickname = action === "nickname";
        const modal = new ModalBuilder()
          .setCustomId(`era_customize_modal:${interaction.user.id}:${action}`)
          .setTitle(isNickname ? "Set Server Nickname" : "Set Server Bio");
        const input = new TextInputBuilder()
          .setCustomId("value")
          .setLabel(isNickname ? "Nickname (1–32 characters)" : "Bio (up to 160 characters)")
          .setStyle(isNickname ? TextInputStyle.Short : TextInputStyle.Paragraph)
          .setRequired(!isNickname)
          .setMaxLength(isNickname ? 32 : 160)
          .setValue(isNickname ? (profile?.base_nickname ?? member.nickname ?? member.user.username) : (profile?.bio ?? ""));
        modal.addComponents(
          new ActionRowBuilder<ModalActionRowComponentBuilder>().addComponents(input),
        );
        await interaction.showModal(modal);
        return;
      }

      if (action === "style") {
        const menu = new StringSelectMenuBuilder()
          .setCustomId(`era_customize_style:${interaction.user.id}`)
          .setPlaceholder("Choose a name style")
          .addOptions(
            { label: "Bold", value: "bold", description: "Mathematical bold lettering" },
            { label: "Italic", value: "italic", description: "Mathematical italic lettering" },
            { label: "Script", value: "script", description: "Decorative script lettering" },
            { label: "Monospace", value: "mono", description: "Monospace lettering" },
          );
        await interaction.reply(panelReply({
          ephemeral: true,
          panel: {
            eyebrow: "Style My Name",
            title: "Choose a typeface",
            description: "Preview and apply a Unicode style to your server nickname.",
          },
          components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu) as any],
        }));
        return;
      }

      if (action === "reset") {
        if (!member.manageable) {
          await sendNotice(interaction, "Cannot reset nickname", "I need Manage Nicknames and a role higher than yours to reset your server nickname.");
          return;
        }
        await member.setNickname(null, "User reset their Era Manager server profile");
        db.run("DELETE FROM customize_profiles WHERE guild_id = ? AND user_id = ?", [interaction.guildId, interaction.user.id]);
        await sendNotice(interaction, "Profile reset", "Your server nickname was restored to your Discord username and your saved server bio was cleared.");
      }
      return;
    }

    if (interaction.isStringSelectMenu() && interaction.customId.startsWith("era_customize_style:")) {
      const ownerId = interaction.customId.split(":")[1];
      if (ownerId !== interaction.user.id) {
        await sendNotice(interaction, "This menu belongs to someone else", "Run the customize command to open your own profile menu.");
        return;
      }

      const selected = interaction.values[0] as StyleName;
      if (!(selected in styleMaps)) return;
      const member = await interaction.guild.members.fetch(interaction.user.id);
      if (!member.manageable) {
        await sendNotice(interaction, "Cannot change nickname", "I need Manage Nicknames and a role higher than yours to apply a name style.");
        return;
      }

      const profile = db.get<{ bio: string | null; base_nickname: string | null }>(
        "SELECT bio, base_nickname FROM customize_profiles WHERE guild_id = ? AND user_id = ?",
        [interaction.guildId, interaction.user.id],
      );
      const baseNickname = profile?.base_nickname ?? member.nickname ?? member.user.username;
      const styled = stylize(baseNickname, selected);
      if (Array.from(styled).length > 32) {
        await sendNotice(interaction, "Nickname is too long", "This style makes the nickname exceed Discord's 32-character limit. Set a shorter nickname first.");
        return;
      }

      await member.setNickname(styled, "User applied a name style with Era Manager");
      saveProfile(interaction.guildId, interaction.user.id, profile?.bio ?? null, baseNickname);
      await sendNotice(interaction, "Style applied", `Your server nickname is now: ${styled}`);
      return;
    }

    if (interaction.isModalSubmit() && interaction.customId.startsWith("era_customize_modal:")) {
      const [, ownerId, action] = interaction.customId.split(":");
      if (ownerId !== interaction.user.id) {
        await sendNotice(interaction, "This form belongs to someone else", "Open your own customize menu to make changes.");
        return;
      }

      const value = interaction.fields.getTextInputValue("value").trim();
      const profile = db.get<{ bio: string | null; base_nickname: string | null }>(
        "SELECT bio, base_nickname FROM customize_profiles WHERE guild_id = ? AND user_id = ?",
        [interaction.guildId, interaction.user.id],
      );

      if (action === "nickname") {
        if (!value || value.length > 32) {
          await sendNotice(interaction, "Invalid nickname", "Enter a nickname between 1 and 32 characters.");
          return;
        }
        const member = await interaction.guild.members.fetch(interaction.user.id);
        if (!member.manageable) {
          await sendNotice(interaction, "Cannot change nickname", "I need Manage Nicknames and a role higher than yours to edit your server nickname.");
          return;
        }
        await member.setNickname(value, "User changed their Era Manager server nickname");
        saveProfile(interaction.guildId, interaction.user.id, profile?.bio ?? null, value);
        await sendNotice(interaction, "Nickname updated", `Your server nickname is now: ${value}`);
        return;
      }

      if (action === "bio") {
        if (value.length > 160) {
          await sendNotice(interaction, "Bio is too long", "Your server bio must be 160 characters or fewer.");
          return;
        }
        saveProfile(interaction.guildId, interaction.user.id, value || null, profile?.base_nickname ?? null);
        await sendNotice(interaction, "Server bio saved", value ? "Your bio has been saved for this server." : "Your server bio has been cleared.");
      }
    }
  });
}
