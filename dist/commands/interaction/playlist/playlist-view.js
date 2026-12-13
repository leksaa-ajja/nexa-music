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
    name: "playlist-view",
    description: "View one playlist or list your saved playlists.",
    voteOnly: true,
    options: [{ name: "name", description: "Playlist name", type: discord_js_1.ApplicationCommandOptionType.String, required: false }],
    async run(_client, interaction) {
        const name = interaction.options.getString("name");
        if (!name) {
            const names = (0, playlists_1.listPlaylists)(interaction.user.id);
            await interaction.reply((0, discord_1.panelReply)({ panel: { eyebrow: "Playlist", title: "Your playlists", lines: names.length > 0 ? names : ["No playlists saved yet."] } }));
            return;
        }
        const playlist = (0, playlists_1.getPlaylist)(interaction.user.id, name);
        if (!playlist) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playlist", title: "Playlist not found", description: `No playlist named ${name} was found.` } }));
            return;
        }
        await interaction.reply((0, discord_1.panelReply)({
            panel: {
                eyebrow: "Playlist",
                title: name,
                lines: playlist.tracks.length > 0 ? playlist.tracks.map((track, index) => `${index + 1}. ${track.title} - ${track.author}`) : ["This playlist is empty."],
            },
        }));
    },
};
exports.default = command;
//# sourceMappingURL=playlist-view.js.map