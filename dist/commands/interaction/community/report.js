"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! bug report command with persistent staff triage.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const REPORT_CHANNEL_ID = "1575993081407344761";
function triageButtons(id) {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId(`era_triage:report:${id}:reviewing`).setLabel("Under review").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:report:${id}:resolved`).setLabel("Resolve").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:report:${id}:declined`).setLabel("Decline").setStyle(discord_js_1.ButtonStyle.Danger), new discord_js_1.ButtonBuilder().setCustomId(`era_triage:report:${id}:open`).setLabel("Reopen").setStyle(discord_js_1.ButtonStyle.Secondary));
}
const command = {
    name: "report",
    description: "Submit a bug report to the Era ! team.",
    category: "community",
    guildOnly: true,
    options: [
        { name: "title", description: "Short summary of the bug", type: discord_js_1.ApplicationCommandOptionType.String, required: true, maxLength: 100 },
        { name: "details", description: "What happened and how can it be reproduced?", type: discord_js_1.ApplicationCommandOptionType.String, required: true, maxLength: 1800 },
    ],
    async run(client, interaction) {
        const title = interaction.options.getString("title", true).trim();
        const details = interaction.options.getString("details", true).trim();
        const channel = await client.channels.fetch(REPORT_CHANNEL_ID).catch(() => null);
        if (!channel || channel.type !== discord_js_1.ChannelType.GuildText || !channel.isTextBased()) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Report channel unavailable", description: "The staff report channel is not configured or the bot cannot access it." } }));
            return;
        }
        const now = Date.now();
        const result = db_1.db.run("INSERT INTO era_community_triage (guild_id, record_type, title, details, submitter_id, status, created_at, updated_at) VALUES (?, 'report', ?, ?, ?, 'open', ?, ?)", [interaction.guildId, title, details, interaction.user.id, now, now]);
        const record = db_1.db.get("SELECT last_insert_rowid() AS id");
        const id = record?.id ?? result;
        try {
            const message = await channel.send({
                ...(0, discord_1.panelMessage)({ panel: { eyebrow: "ERA ! / COMMUNITY INTAKE", title: "Bug Report #" + id, description: "**Status:** OPEN", lines: [
                            "**Report:** " + title,
                            "**Submitted by:** <@" + interaction.user.id + ">",
                            "**Server:** " + (interaction.guild?.name ?? "Unknown"),
                            "",
                            "**Details**",
                            details,
                        ] }, components: [triageButtons(id)] }),
                allowedMentions: { parse: [], users: [] },
            });
            db_1.db.run("UPDATE era_community_triage SET message_id = ? WHERE id = ?", [message.id, id]);
        }
        catch (error) {
            db_1.db.run("DELETE FROM era_community_triage WHERE id = ?", [id]);
            throw error;
        }
        await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Report submitted", description: "Thanks for helping improve Era !. Your report was delivered and saved for staff review as **#" + id + "**." } }));
    },
};
exports.default = command;
//# sourceMappingURL=report.js.map