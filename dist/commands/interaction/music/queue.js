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
    name: "queue",
    description: "Show the active queue and the next tracks.",
    inVoice: true,
    sameVoice: true,
    player: true,
    current: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const currentTrack = player.current;
        const pageSize = 10;
        const queue = player.queue.slice(0, pageSize);
        const lines = [
            `**Now playing:** [${currentTrack.info.title}](${currentTrack.info.uri})`,
            `Duration: ${(0, discord_1.formatTrackDuration)(currentTrack)} | Requested by: ${currentTrack.info.requester?.user.username ?? "Unknown"}`,
        ];
        if (queue.length > 0) {
            lines.push("", "**Upcoming tracks:**");
            for (let i = 0; i < queue.length; i++) {
                const track = queue[i];
                lines.push(`${i + 1}. [${track.info.title}](${track.info.uri}) - ${track.info.author} (${(0, discord_1.formatDuration)(track.info.length)})`);
            }
        }
        else {
            lines.push("", "No tracks waiting in the queue.");
        }
        const totalDuration = player.queue.reduce((sum, track) => sum + (track.info.length || 0), 0);
        lines.push("", `Queue size: ${player.queue.length}`, `Total duration: ${(0, discord_1.formatDuration)(totalDuration)}`, `Loop mode: ${player.loop}`);
        if (player.queue.length > pageSize) {
            lines.push(`Showing ${pageSize} of ${player.queue.length} tracks`);
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Queue",
                title: "Playback queue",
                imageUrl: currentTrack.info.thumbnail,
                lines,
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=queue.js.map