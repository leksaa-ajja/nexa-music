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
const genius_lyrics_api_1 = require("genius-lyrics-api");
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
function chunkLyrics(text, linesPerChunk = 6) {
    const lines = text.split("\n").filter(Boolean);
    const chunks = [];
    for (let index = 0; index < lines.length; index += linesPerChunk) {
        chunks.push(lines.slice(index, index + linesPerChunk).join("\n"));
    }
    return chunks;
}
const command = {
    name: "lyrics",
    description: "Show timed lyric pages for the current song.",
    player: true,
    current: true,
    async run(client, interaction) {
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const track = player.current;
        await interaction.deferReply();
        const lyrics = await (0, genius_lyrics_api_1.getLyrics)({
            apiKey: client.config.geniusToken,
            title: track.info.title,
            artist: track.info.author,
            optimizeQuery: true,
        });
        if (!lyrics) {
            await interaction.editReply((0, discord_1.panelEdit)({ panel: { eyebrow: "Lyrics", title: "Lyrics unavailable", description: "No lyrics were found for the current track." } }));
            return;
        }
        const chunks = chunkLyrics(lyrics);
        let index = 0;
        const message = await interaction.editReply((0, discord_1.panelEdit)({ panel: { eyebrow: "Lyrics", title: track.info.title, description: chunks[index] } }));
        const interval = setInterval(async () => {
            if (!player.playing || player.current !== track) {
                clearInterval(interval);
                return;
            }
            index += 1;
            if (!chunks[index]) {
                clearInterval(interval);
                return;
            }
            await message.edit((0, discord_1.panelEdit)({ panel: { eyebrow: "Lyrics", title: track.info.title, description: chunks[index] } })).catch(() => clearInterval(interval));
        }, 5000);
    },
};
exports.default = command;
//# sourceMappingURL=lyrics.js.map