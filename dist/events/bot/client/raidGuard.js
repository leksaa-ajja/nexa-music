"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerRaidGuard;
/**
 * Era ! join-burst monitor.
 * Uses member-join events and sends staff alerts only.
 */
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const WINDOW_MS = 30_000;
const ALERT_COOLDOWN_MS = 60_000;
const joins = new Map();
const lastAlert = new Map();
function registerRaidGuard(client) {
    client.on("guildMemberAdd", async (member) => {
        try {
            if (member.guild.id !== DEVELOPMENT_GUILD_ID || member.user.bot)
                return;
            const config = db_1.db.get("SELECT enabled, threshold, log_channel_id FROM era_raid_guard WHERE guild_id = ?", [member.guild.id]);
            if (!config?.enabled || !config.log_channel_id)
                return;
            const now = Date.now();
            const key = member.guild.id;
            const timestamps = (joins.get(key) ?? []).filter((time) => now - time <= WINDOW_MS);
            timestamps.push(now);
            joins.set(key, timestamps);
            if (timestamps.length < config.threshold || now - (lastAlert.get(key) ?? 0) < ALERT_COOLDOWN_MS)
                return;
            lastAlert.set(key, now);
            const channel = await client.channels.fetch(config.log_channel_id).catch(() => null);
            if (!(0, discord_1.isSendableChannel)(channel))
                return;
            await channel.send({
                ...(0, discord_1.panelMessage)({ panel: {
                        eyebrow: "ERA ! / RAID WATCH",
                        title: "Join burst detected",
                        description: "A rapid increase in member joins crossed the configured alert threshold.",
                        lines: [
                            "Recent joins: **" + timestamps.length + " within 30 seconds**",
                            "Configured threshold: **" + config.threshold + "**",
                            "Latest member: <@" + member.id + ">",
                            "Account created: <t:" + Math.floor(member.user.createdTimestamp / 1000) + ":R>",
                            "",
                            "Review the member list and server audit/activity. No automatic action was taken.",
                        ],
                    } }),
                allowedMentions: { parse: [] },
            });
        }
        catch (error) {
            console.error("[ERA RAID WATCH] Join monitor failed:", error instanceof Error ? error.message : String(error));
        }
    });
}
//# sourceMappingURL=raidGuard.js.map