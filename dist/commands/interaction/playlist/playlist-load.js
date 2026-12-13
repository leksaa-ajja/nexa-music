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
    name: "playlist-load",
    description: "Load one of your saved playlists into the queue.",
    voteOnly: true,
    inVoice: true,
    options: [{ name: "name", description: "Playlist name", type: discord_js_1.ApplicationCommandOptionType.String, required: true }],
    async run(client, interaction) {
        if (!interaction.inGuild()) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playlist", title: "Server only", description: "This command can only be used in a server." } }));
            return;
        }
        const name = interaction.options.getString("name", true);
        const member = interaction.member;
        const voiceChannel = member.voice.channel;
        if (!voiceChannel) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playlist", title: "Join a voice channel", description: "Join a voice channel before loading a playlist." } }));
            return;
        }
        const playlist = (0, playlists_1.getPlaylist)(interaction.user.id, name);
        if (!playlist) {
            await interaction.reply((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playlist", title: "Playlist not found", description: `No playlist named ${name} was found.` } }));
            return;
        }
        await interaction.deferReply();
        const player = await (0, commands_1.ensurePlayerConnection)(client, interaction.guildId, voiceChannel.id, interaction.channelId);
        let added = 0;
        for (const entry of playlist.tracks) {
            const resolve = await client.riffy.resolve({ query: entry.uri, requester: member });
            const track = resolve.tracks[0];
            if (!track) {
                continue;
            }
            track.info.requester = member;
            player.queue.add(track);
            added += 1;
        }
        await interaction.editReply((0, discord_1.panelEdit)({ panel: { eyebrow: "Playlist", title: "Playlist loaded", lines: [`Playlist: ${name}`, `Tracks queued: ${added}`] } }));
        if (added > 0 && player.queue.length > 0 && !player.playing && !player.paused) {
            try {
                await player.play();
            }
            catch (error) {
                await interaction.followUp((0, discord_1.panelReply)({ ephemeral: true, panel: { eyebrow: "Playback", title: "Player start failed", description: error instanceof Error ? error.message : String(error) } }));
            }
        }
    },
};
exports.default = command;
//# sourceMappingURL=playlist-load.js.map