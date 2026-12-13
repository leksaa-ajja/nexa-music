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
    name: "playlist-delete",
    description: "Delete one of your saved playlists.",
    voteOnly: true,
    options: [{ name: "name", description: "Playlist name", type: discord_js_1.ApplicationCommandOptionType.String, required: true }],
    async run(_client, interaction) {
        const name = interaction.options.getString("name", true);
        (0, playlists_1.deletePlaylist)(interaction.user.id, name);
        await interaction.reply((0, discord_1.panelReply)({ panel: { eyebrow: "Playlist", title: "Playlist deleted", description: `Deleted playlist ${name}.` } }));
    },
};
exports.default = command;
//# sourceMappingURL=playlist-delete.js.map