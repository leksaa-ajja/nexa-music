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
        title: "ERA ! NO-PREFIX",
        description: "Three weeks without a prefix. On the house.",
        lines: [
            "✅ Run supported commands with no prefix — just `play ...`",
            "✅ Works in every server where Era ! is available",
            "✅ No setup, no payment, no strings",
            "",
            "**How to claim**",
            "> Press **Claim 3 weeks** below.\n> Era ! will DM you the exact expiry date.\n> When it ends, come back and press the button again.",
            "",
            "Keep your DMs open or the confirmation and expiry reminder may not reach you.",
            "",
            "Available to members of the [Era ! Support Server](https://discord.com/channels/1575257969854119936).",
            "",
            "---",
            "**Claim Special Access**",
            "Unlock eligible premium-only commands and customization for **3 weeks**. Claim it again after your current access expires.",
        ],
    };
    const panel = (0, discord_1.panelMessage)({ panel: panelOptions, components: claimComponents() });
    const saved = db_1.db.get("SELECT channel_id, message_id FROM access_panel WHERE panel_key = ?", ["main"]);
    // Recover the panel from Discord history if the database was reset or the
    // saved message was deleted. Keep one canonical panel and remove old copies.
    const savedMessage = saved?.channel_id === CLAIM_CHANNEL_ID
        ? await textChannel.messages.fetch(saved.message_id).catch(() => null)
        : null;
    const recent = await textChannel.messages.fetch({ limit: 100 });
    const matching = [...recent.values()]
        .filter((message) => message.author.id === client.user?.id
        && message.components.some((row) => "components" in row && row.components.some((component) => "customId" in component &&
            (component.customId === "era_claim:no_prefix" || component.customId === "era_claim:special"))))
        .sort((a, b) => b.createdTimestamp - a.createdTimestamp);
    const existing = savedMessage ?? matching[0] ?? null;
    await Promise.all(matching.filter((message) => message.id !== existing?.id)
        .map((message) => message.delete().catch(() => null)));
    if (existing) {
        await existing.edit((0, discord_1.panelEdit)({ panel: panelOptions, components: claimComponents() }));
        (0, logger_1.log)("success", "access", "Updated the single existing claim panel");
    }
    else {
        const sent = await textChannel.send(panel);
        (0, logger_1.log)("success", "access", "Published the claim panel");
        db_1.db.run("INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", ["main", CLAIM_CHANNEL_ID, sent.id]);
        return;
    }
    db_1.db.run("INSERT INTO access_panel (panel_key, channel_id, message_id) VALUES (?, ?, ?) ON CONFLICT(panel_key) DO UPDATE SET channel_id = excluded.channel_id, message_id = excluded.message_id", ["main", CLAIM_CHANNEL_ID, existing.id]);
}
function registerReady(client) {
    client.on(discord_js_1.Events.ClientReady, async (readyClient) => {
        client.riffy.init(readyClient.user.id);
        readyClient.user.setPresence({
            activities: [{ name: "Era Development | Era Manager", type: discord_js_1.ActivityType.Watching }],
            status: "idle",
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