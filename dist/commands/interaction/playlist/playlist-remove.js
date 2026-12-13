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
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "playlist-remove",
    description: "Remove a track from one of your playlists.",
    voteOnly: true,
    options: [
        { name: "name", description: "Playlist name", type: discord_js_1.ApplicationCommandOptionType.String, required: true },
        { name: "position", description: "Track position in the playlist", type: discord_js_1.ApplicationCommandOptionType.Integer, required: true, min_value: 1 },
    ],
    async run(_client, interaction) {
        const name = interaction.options.getString("name", true);
        const position = interaction.options.getInteger("position", true);
        const playlist = (0, playlists_1.removeTrackFromPlaylist)(interaction.user.id, name, position);
        await interaction.reply((0, discord_1.panelReply)({ panel: { eyebrow: "Playlist", title: "Track removed", lines: [`Playlist: ${name}`, `Remaining tracks: ${playlist.tracks.length}`] } }));
    },
};
exports.default = command;
//# sourceMappingURL=playlist-remove.js.map