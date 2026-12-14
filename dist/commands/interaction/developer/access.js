"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Project: Era !
 * Developer-only temporary access management.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const access_1 = require("../../../utils/access.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "access",
    description: "Manage temporary Era ! access grants.",
    category: "developer",
    developerOnly: true,
    prefixcmd: false,
    options: [
        {
            name: "action",
            description: "Choose an access action",
            type: discord_js_1.ApplicationCommandOptionType.String,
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
            type: discord_js_1.ApplicationCommandOptionType.User,
            required: true,
        },
        {
            name: "benefit",
            description: "Access benefit to manage",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "No-Prefix", value: "no_prefix" },
                { name: "Special Access", value: "special" },
            ],
        },
        {
            name: "days",
            description: "Grant duration in days (default: 21; maximum: 365)",
            type: discord_js_1.ApplicationCommandOptionType.Integer,
            required: false,
            min_value: 1,
            max_value: 365,
        },
    ],
    async run(_client, interaction) {
        const action = interaction.options.getString("action", true);
        const target = interaction.options.getUser("user", true);
        const benefit = interaction.options.getString("benefit", true);
        const days = interaction.options.getInteger("days") ?? 21;
        const benefitName = benefit === "no_prefix" ? "No-Prefix Access" : "Special Access";
        if (action === "revoke") {
            db_1.db.run("DELETE FROM user_access WHERE user_id = ? AND access_type = ?", [target.id, benefit]);
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: { eyebrow: "Era ! / Developer", title: "Access revoked", description: benefitName + " was revoked for <@" + target.id + ">." },
            }));
            return;
        }
        if (action === "check") {
            const record = (0, access_1.getAccess)(target.id, benefit);
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Era ! / Developer",
                    title: record ? "Access active" : "No active access",
                    description: record
                        ? benefitName + " for <@" + target.id + "> expires **" + (0, access_1.formatExpiry)(record.expires_at) + "**."
                        : "<@" + target.id + "> does not currently have " + benefitName + ".",
                },
            }));
            return;
        }
        const now = Date.now();
        const expiresAt = now + days * 24 * 60 * 60 * 1000;
        db_1.db.run("INSERT INTO user_access (user_id, access_type, expires_at, granted_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id, access_type) DO UPDATE SET expires_at = excluded.expires_at, granted_at = excluded.granted_at", [target.id, benefit, expiresAt, now]);
        const expiry = (0, access_1.formatExpiry)(expiresAt);
        await interaction.reply((0, discord_1.panelReply)({
            ephemeral: true,
            panel: {
                eyebrow: "Era ! / Developer",
                title: "Access granted",
                description: benefitName + " granted to <@" + target.id + "> for **" + days + " days**. Expiry: **" + expiry + "**.",
            },
        }));
        await target.send((0, discord_1.panelMessage)({
            panel: {
                eyebrow: "Era ! / Access Confirmation",
                title: benefitName + " granted",
                description: "A developer granted you " + benefitName + ". It is active until **" + expiry + "**.",
            },
        })).catch(() => undefined);
    },
};
exports.default = command;
//# sourceMappingURL=access.js.map