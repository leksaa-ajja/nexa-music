"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerReady;
/**
 * Project: Era !
 * Persistent claim panel publisher.
 */
const discord_js_1 = require("discord.js");
const logger_1 = require("../../../utils/logger.js");
const topgg_1 = require("../../../utils/topgg.js");
const discord_1 = require("../../../utils/discord.js");
const db_1 = require("../../../storage/db.js");
const CLAIM_CHANNEL_ID = "1582096805464903812";
function claimComponents() {
    return [new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_claim:no_prefix").setLabel("Claim 3 weeks").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId("era_claim:special").setLabel("Claim Special Access").setStyle(discord_js_1.ButtonStyle.Success))];
}
async function publishClaimPanel(client) {
    const channel = await client.channels.fetch(CLAIM_CHANNEL_ID);
    if (!channel || !channel.isTextBased() || !("send" in channel)) {
        (0, logger_1.log)("warn", "access", "Claim panel channel is unavailable or not text-based");
        return;
    }
    const textChannel = channel;
    const panelOptions = {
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
    };
    const panel = (0, discord_1.panelMessage)({ panel: panelOptions, components: claimComponents() });
    const saved = db_1.db.get("SELECT channel_id, message_id FROM access_panel WHERE panel_key = ?", ["main"]);
    const existing = saved?.channel_id === CLAIM_CHANNEL_ID
        ? await textChannel.messages.fetch(saved.message_id).catch(() => null)
        : null;
    if (existing) {
        await existing.edit((0, discord_1.panelEdit)({ panel: panelOptions, components: claimComponents() }));
        (0, logger_1.log)("success", "access", "Updated the existing Era ! claim panel");
    }
    else {
        const sent = await textChannel.send(panel);
        (0, logger_1.log)("success", "access", "Published the Era ! claim panel");
        db_1.db.run("INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", ["main", CLAIM_CHANNEL_ID, sent.id]);
    }
    if (existing) {
        db_1.db.run("INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", ["main", CLAIM_CHANNEL_ID, existing.id]);
    }
}
function registerReady(client) {
    client.on(discord_js_1.Events.ClientReady, async (readyClient) => {
        client.riffy.init(readyClient.user.id);
        readyClient.user.setPresence({
            activities: [{ name: "Era ! | /help", type: discord_js_1.ActivityType.Listening }],
            status: "online",
        });
        await (0, topgg_1.postTopggStats)(client);
        if (!client.shard || client.shard.ids.includes(0)) {
            await publishClaimPanel(client).catch((error) => {
                (0, logger_1.log)("error", "access", "Could not publish the claim panel", error);
            });
        }
        (0, logger_1.log)("success", "client", "Logged in as " + readyClient.user.tag + " (Era !)");
    });
}
//# sourceMappingURL=ready.js.map