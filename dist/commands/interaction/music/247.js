"use strict";
/**
 * Project: Nexa Music
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const guildSettings_1 = require("../../../storage/guildSettings.js");
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "247",
    description: "Enable or disable 24/7 mode in this server.",
    options: [
        {
            name: "mode",
            description: "Select on, off, or status",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
            choices: [
                { name: "On", value: "on" },
                { name: "Off", value: "off" },
                { name: "Status", value: "status" },
            ],
        },
    ],
    async run(client, interaction) {
        if (!interaction.inGuild()) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Nexa Music",
                    title: "Server only",
                    description: "This command can only be used in a server.",
                },
            }));
            return;
        }
        const mode = interaction.options.getString("mode", true);
        const guildId = interaction.guildId;
        const enabled = (0, guildSettings_1.is247Enabled)(guildId);
        if (mode === "status") {
            await interaction.reply((0, discord_1.panelReply)({
                panel: {
                    eyebrow: "Nexa Music",
                    title: "24/7 Status",
                    description: `24/7 mode is currently ${enabled ? "enabled" : "disabled"} in this server.`,
                },
            }));
            return;
        }
        if (mode === "off") {
            (0, guildSettings_1.set247Enabled)(guildId, false);
            await interaction.reply((0, discord_1.panelReply)({
                panel: {
                    eyebrow: "Nexa Music",
                    title: "24/7 Disabled",
                    description: "The bot will now follow normal auto-leave behavior.",
                },
            }));
            return;
        }
        const member = interaction.member;
        const voiceChannel = member.voice.channel;
        if (!voiceChannel) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Nexa Music",
                    title: "Join a voice channel",
                    description: "You must join a voice channel before enabling 24/7 mode.",
                },
            }));
            return;
        }
        (0, guildSettings_1.set247Enabled)(guildId, true, voiceChannel.id, interaction.channelId);
        let player = (0, commands_1.getPlayer)(client, guildId);
        if (!player) {
            player = (await client.riffy.createConnection({
                guildId,
                voiceChannel: voiceChannel.id,
                textChannel: interaction.channelId,
                deaf: true,
            }));
        }
        else {
            (0, guildSettings_1.set247Enabled)(guildId, true, player.voiceChannel, player.textChannel);
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Nexa Music",
                title: "24/7 Enabled",
                lines: [
                    "I will stay connected and auto-reconnect if disconnected.",
                    `Voice channel: ${(0, discord_1.voiceMention)(player.voiceChannel)}`,
                ],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=247.js.map