"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/** Era ! live runtime and operations diagnostics. */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEV = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const fmt = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return [d ? d + "d" : "", h ? h + "h" : "", m + "m"].filter(Boolean).join(" "); };
const command = {
    name: "diagnostics", description: "Inspect Era ! runtime, memory, shards and operation history.", category: "developer", developerOnly: true, guildOnly: true,
    options: [{ name: "view", description: "Diagnostic view", type: discord_js_1.ApplicationCommandOptionType.String, required: true, choices: [{ name: "Live runtime", value: "runtime" }, { name: "Recent operation history", value: "history" }] }],
    async run(client, interaction) {
        if (!interaction.guild || interaction.guildId !== DEV || !client.config.developers.includes(interaction.user.id)) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { title: "Developer access required", description: "Diagnostics are restricted to configured Era ! developers." } }));
            return;
        }
        if (interaction.options.getString("view", true) === "history") {
            const rows = db_1.db.all("SELECT event_type,details,actor_id,created_at FROM era_ops_events WHERE guild_id=? ORDER BY created_at DESC LIMIT 12", [interaction.guild.id]);
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "ERA ! / OPERATIONS", title: "Recent Operation History", lines: rows.length ? rows.map(e => "**" + e.event_type.toUpperCase() + "** • <t:" + Math.floor(e.created_at / 1000) + ":R>\\n" + e.details + " • by <@" + e.actor_id + ">") : ["No operations recorded."] } }));
            return;
        }
        const mem = process.memoryUsage(), shards = client.shard?.ids ?? [0];
        await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "ERA ! / LIVE DIAGNOSTICS", title: "Runtime Health", lines: [
                    "Gateway ping: **" + Math.round(client.ws.ping) + " ms**", "Gateway state: **" + String(client.ws.status) + "**", "Bot uptime: **" + fmt(client.uptime ?? 0) + "**",
                    "Process uptime: **" + fmt(process.uptime() * 1000) + "**", "Cached guilds: **" + client.guilds.cache.size.toLocaleString() + "**",
                    "Shard IDs: **" + shards.join(", ") + "** • total: **" + (client.shard?.count ?? 1) + "**",
                    "Memory RSS: **" + (mem.rss / 1048576).toFixed(1) + " MB**", "Heap: **" + (mem.heapUsed / 1048576).toFixed(1) + " / " + (mem.heapTotal / 1048576).toFixed(1) + " MB**",
                    "Runtime: **" + (typeof globalThis.Bun !== "undefined" ? "Bun" : "Node.js") + " " + process.version + "**",
                    "These values describe this process and cached Discord data, not the hosting provider's health."
                ] } }));
    }
};
exports.default = command;
//# sourceMappingURL=diagnostics.js.map