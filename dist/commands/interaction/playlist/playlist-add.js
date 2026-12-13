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
const playlists_1 = require("../../../storage/playlists.js");
const commands_1 = require("../../../utils/commands.js");
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "playlist-add",
    description: "Add the current track to one of your playlists.",
    voteOnly: true,
    player: true,
    current: true,
    options: [
        {
            name: "name",
            description: "Playlist name",
            type: discord_js_1.ApplicationCommandOptionType.String,
            required: true,
        },
    ],
    async run(client, interaction) {
        const name = interaction.options.getString("name", true);
        const player = (0, commands_1.getPlayer)(client, interaction.guildId);
        const track = player.current;
        const playlist = (0, playlists_1.addTrackToPlaylist)(interaction.user.id, name, {
            title: track.info.title,
            uri: track.info.uri,
            author: track.info.author,
        });
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playlist",
                title: "Track saved",
                description: `Saved ${track.info.title} to ${name}.`,
                lines: [`Playlist size: ${playlist.tracks.length}`],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=playlist-add.js.map