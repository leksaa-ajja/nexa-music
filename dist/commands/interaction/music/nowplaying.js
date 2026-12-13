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
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "nowplaying",
    description: "Show the current track and playback progress.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const track = player.current;
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playback",
                title: "Now playing",
                imageUrl: track.info.thumbnail,
                lines: [
                    `[${track.info.title}](${track.info.uri})`,
                    `Artist: ${track.info.author}`,
                    `Progress: ${(0, discord_1.formatDuration)(player.position)} ${(0, discord_1.progressBar)(player.position, track.info.length)} ${(0, discord_1.formatDuration)(track.info.length)}`,
                    `Requested by: ${(0, discord_1.requesterName)(track)}`,
                    `Loop mode: ${player.loop}`,
                    `Autoplay: ${player.isAutoplay ? "enabled" : "disabled"}`,
                ],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=nowplaying.js.map