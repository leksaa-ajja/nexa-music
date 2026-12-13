"use strict";
/**
 * Project: Nexa Music v3
 * Author: KoDdy, Razi (Infinity)
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "grab",
    description: "Save the currently playing track to your DMs.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const track = player.current;
        try {
            await interaction.user.send((0, discord_1.panelMessage)({
                panel: {
                    eyebrow: "Nexa Music",
                    title: "Track saved",
                    imageUrl: track.info.thumbnail,
                    lines: [
                        `[${track.info.title}](${track.info.uri})`,
                        `Artist: ${track.info.author}`,
                        `Duration: ${(0, discord_1.formatDuration)(track.info.length)}`,
                        `Requested by: ${(0, discord_1.requesterName)(track)}`,
                        `Server: ${interaction.guild?.name ?? "Unknown"}`,
                    ],
                },
            }));
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "Track saved",
                    description: "Check your DMs for the track details.",
                },
            }));
        }
        catch {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    eyebrow: "Playback",
                    title: "Could not send DM",
                    description: "I could not send you a DM. Please make sure your DMs are open.",
                },
            }));
        }
    },
};
exports.default = command;
//# sourceMappingURL=grab.js.map