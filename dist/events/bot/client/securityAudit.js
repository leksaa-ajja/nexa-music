"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerSecurityAudit;
/**
 * Security audit monitor for Era ! development-server anti-nuke alerts.
 * Alerts only; no automatic bans, role stripping or destructive actions.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const riskyActions = new Set([
    discord_js_1.AuditLogEvent.ChannelCreate,
    discord_js_1.AuditLogEvent.ChannelDelete,
    discord_js_1.AuditLogEvent.RoleCreate,
    discord_js_1.AuditLogEvent.RoleDelete,
    discord_js_1.AuditLogEvent.RoleUpdate,
    discord_js_1.AuditLogEvent.WebhookCreate,
    discord_js_1.AuditLogEvent.WebhookDelete,
    discord_js_1.AuditLogEvent.WebhookUpdate,
    discord_js_1.AuditLogEvent.MemberBanAdd,
    discord_js_1.AuditLogEvent.BotAdd,
]);
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const WINDOW_MS = 15_000;
const recentActions = new Map();
const alertCooldown = new Map();
let lastMapCleanup = 0;
function registerSecurityAudit(client) {
    client.on("guildAuditLogEntryCreate", async (entry, guild) => {
        try {
            if (guild.id !== DEVELOPMENT_GUILD_ID || entry.executorId === client.user?.id)
                return;
            const config = db_1.db.get("SELECT enabled, threshold, log_channel_id FROM era_security_config WHERE guild_id = ?", [guild.id]);
            if (!config?.enabled || !config.log_channel_id || !entry.executorId || !riskyActions.has(entry.action))
                return;
            const now = Date.now();
            // Prune inactive executors periodically, even when the map never reaches
            // the old size threshold. This keeps one-off audit actors from accumulating.
            if (now - lastMapCleanup >= WINDOW_MS) {
                lastMapCleanup = now;
                for (const [storedKey, storedTimes] of recentActions) {
                    const activeTimes = storedTimes.filter((time) => now - time <= WINDOW_MS);
                    if (activeTimes.length)
                        recentActions.set(storedKey, activeTimes);
                    else
                        recentActions.delete(storedKey);
                }
                for (const [storedKey, alertedAt] of alertCooldown) {
                    if (now - alertedAt >= WINDOW_MS)
                        alertCooldown.delete(storedKey);
                }
            }
            const key = guild.id + ":" + entry.executorId;
            const timestamps = (recentActions.get(key) ?? []).filter((time) => now - time <= WINDOW_MS);
            timestamps.push(now);
            recentActions.set(key, timestamps);
            if (timestamps.length < config.threshold)
                return;
            const lastAlert = alertCooldown.get(key) ?? 0;
            if (now - lastAlert < WINDOW_MS)
                return;
            alertCooldown.set(key, now);
            const channel = await client.channels.fetch(config.log_channel_id).catch(() => null);
            if (!channel || !("send" in channel) || typeof channel.send !== "function")
                return;
            await channel.send((0, discord_1.panelMessage)({
                panel: {
                    eyebrow: "ERA ! / SECURITY ALERT",
                    title: "Suspicious audit activity detected",
                    description: "A burst of high-risk server actions crossed the configured anti-nuke alert threshold.",
                    lines: [
                        "Executor: <@" + entry.executorId + ">",
                        "Recent risky actions: **" + timestamps.length + "**",
                        "Threshold: **" + config.threshold + " within 15 seconds**",
                        "Latest action: **" + String(entry.action) + "**",
                        "Target: " + (entry.targetId ? "`" + entry.targetId + "`" : "Not available"),
                        "",
                        "No automatic punishment was applied. Review the server audit log and take appropriate action.",
                    ],
                },
            }));
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            console.error("[ERA SECURITY] Audit monitor failed:", message);
        }
    });
}
//# sourceMappingURL=securityAudit.js.map