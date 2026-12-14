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
exports.getPrefixCommand = getPrefixCommand;
exports.getPlayer = getPlayer;
exports.hasActivePlayerSession = hasActivePlayerSession;
exports.getActivePlayer = getActivePlayer;
exports.hasCurrentTrack = hasCurrentTrack;
exports.ensurePlayerConnection = ensurePlayerConnection;
exports.ensureMessageContent = ensureMessageContent;
function getPrefixCommand(client, input) {
    const direct = client.commands.get(input);
    if (direct) {
        return direct;
    }
    const alias = client.aliases.get(input);
    return alias ? client.commands.get(alias) : undefined;
}
function getPlayer(client, guildId) {
    if (!guildId) {
        return undefined;
    }
    return client.riffy.players.get(guildId);
}
function hasActivePlayerSession(client, guildId) {
    if (!guildId) {
        return false;
    }
    const player = getPlayer(client, guildId);
    if (!player?.voiceChannel) {
        return false;
    }
    const guild = client.guilds.cache.get(guildId);
    const botChannelId = guild?.members.me?.voice.channelId ?? null;
    return Boolean(player.connected && botChannelId && botChannelId === player.voiceChannel);
}
function getActivePlayer(client, guildId) {
    if (!hasActivePlayerSession(client, guildId)) {
        return undefined;
    }
    return getPlayer(client, guildId);
}
function hasCurrentTrack(player) {
    return Boolean(player?.current && (player.playing || player.paused));
}
async function ensurePlayerConnection(client, guildId, voiceChannelId, textChannelId) {
    const guild = client.guilds.cache.get(guildId);
    const botChannelId = guild?.members.me?.voice.channelId ?? null;
    let player = getPlayer(client, guildId);
    if (!player) {
        return (await client.riffy.createConnection({
            guildId,
            voiceChannel: voiceChannelId,
            textChannel: textChannelId,
            deaf: true,
        }));
    }
    player.textChannel = textChannelId;
    const needsReconnect = !player.connected || !botChannelId || botChannelId !== voiceChannelId;
    if (needsReconnect) {
        player.connect({
            guildId,
            voiceChannel: voiceChannelId,
            textChannel: textChannelId,
            deaf: true,
        });
    }
    return player;
}
function ensureMessageContent(message, prefix, noPrefixEnabled = false) {
    if (message.author.bot || !message.guild)
        return null;
    const hasPrefix = message.content.startsWith(prefix);
    if (!hasPrefix && !noPrefixEnabled)
        return null;
    const input = (hasPrefix ? message.content.slice(prefix.length) : message.content).trim();
    if (!input)
        return null;
    const args = [];
    const tokenPattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let match;
    while ((match = tokenPattern.exec(input)) !== null) {
        args.push(match[1] ?? match[2] ?? match[3]);
    }
    return args.length > 0 ? args : null;
}
//# sourceMappingURL=commands.js.map