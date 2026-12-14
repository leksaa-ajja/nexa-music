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
exports.default = registerMessageCreate;
const discord_js_1 = require("discord.js");
const commands_1 = require("../../../utils/commands.js");
const db_1 = require("../../../storage/db.js");
const discord_1 = require("../../../utils/discord.js");
const topgg_1 = require("../../../utils/topgg.js");
const access_1 = require("../../../utils/access.js");
const commands_2 = require("../../../utils/commands.js");
function registerMessageCreate(client) {
    client.on("messageCreate", async (message) => {
        try {
            const serverPrefix = db_1.db.get("SELECT prefix FROM guild_prefixes WHERE guild_id = ?", [message.guildId])?.prefix ?? client.config.prefix;
            const noPrefixEnabled = (0, access_1.hasNoPrefixAccess)(message.author.id);
            const args = (0, commands_1.ensureMessageContent)(message, serverPrefix, noPrefixEnabled);
            if (!args || !message.guild) {
                return;
            }
            const commandName = args.shift()?.toLowerCase();
            if (!commandName) {
                return;
            }
            const command = (0, commands_1.getPrefixCommand)(client, commandName);
            if (!command) {
                return;
            }
            const permissionChannel = message.channel;
            const member = message.member ?? await message.guild.members.fetch(message.author.id).catch(() => null);
            if (!member)
                return;
            if (command.developerOnly) {
                const developmentGuildId = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
                if (!client.config.developers.includes(message.author.id) || message.guildId !== developmentGuildId) {
                    await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Restricted", title: "Development server only", description: `${command.name} is reserved for configured developers inside the development server.` } }));
                    return;
                }
            }
            if (command.premiumOnly && !(0, access_1.getAccess)(message.author.id, "special")) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Era ! / Special Access", title: "Special Access required", description: "This feature requires active Special Access. Claim it from the official access panel." } }));
                return;
            }
            if (command.voteOnly && !(0, access_1.getAccess)(message.author.id, "special")) {
                const voted = await (0, topgg_1.hasTopggVote)(client, message.author.id);
                if (!voted) {
                    const voteButton = (0, discord_1.buildTopggVoteButton)(client.config.clientid);
                    await message.channel.send((0, discord_1.panelMessage)({
                        panel: {
                            eyebrow: "Vote required",
                            title: "Top.gg vote required",
                            description: "Vote for the bot on Top.gg to unlock this command.",
                        },
                        components: voteButton ? [voteButton] : undefined,
                    }));
                    return;
                }
            }
            if (command.userPermissions?.length && member) {
                const permissions = discord_js_1.PermissionsBitField.resolve(command.userPermissions);
                if (!permissionChannel.permissionsFor(member)?.has(permissions)) {
                    await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Permissions", title: "Missing permissions", description: `You need these permissions: ${command.userPermissions.join(", ")}.` } }));
                    return;
                }
            }
            if (command.clientPermissions?.length && message.guild.members.me) {
                const permissions = discord_js_1.PermissionsBitField.resolve(command.clientPermissions);
                if (!permissionChannel.permissionsFor(message.guild.members.me)?.has(permissions)) {
                    await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Permissions", title: "Bot permissions missing", description: `I need these permissions: ${command.clientPermissions.join(", ")}.` } }));
                    return;
                }
            }
            const memberChannelId = member.voice.channelId;
            const botChannelId = message.guild.members.me?.voice.channelId ?? null;
            const player = (0, commands_2.getActivePlayer)(client, message.guildId);
            if (command.inVoice && !memberChannelId) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Voice required", title: "Join a voice channel", description: "You must be in a voice channel before using this command." } }));
                return;
            }
            if (command.sameVoice && botChannelId && memberChannelId !== botChannelId) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Voice required", title: "Wrong voice channel", description: "You must join the same voice channel as the bot." } }));
                return;
            }
            if (command.player && !player) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Playback", title: "No active player", description: "There is no active player in this server." } }));
                return;
            }
            if (command.current && !(0, commands_2.hasCurrentTrack)(player)) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Playback", title: "Nothing is playing", description: "Start playback before using this command." } }));
                return;
            }
            if (command.category === "music" && message.guild.members.me) {
                const me = message.guild.members.me;
                const voicePermissions = member.voice.channel?.permissionsFor(me);
                const textPermissions = permissionChannel.permissionsFor(me);
                const missingVoice = !voicePermissions?.has([
                    discord_js_1.PermissionsBitField.Flags.Connect,
                    discord_js_1.PermissionsBitField.Flags.Speak,
                    discord_js_1.PermissionsBitField.Flags.ViewChannel,
                ]);
                const missingText = !textPermissions?.has([
                    discord_js_1.PermissionsBitField.Flags.ViewChannel,
                    discord_js_1.PermissionsBitField.Flags.SendMessages,
                    discord_js_1.PermissionsBitField.Flags.EmbedLinks,
                ]);
                if (missingVoice || missingText) {
                    await message.channel.send((0, discord_1.panelMessage)({
                        panel: {
                            eyebrow: "Permissions",
                            title: "Missing music permissions",
                            description: "I need ViewChannel, SendMessages, EmbedLinks, Connect, and Speak permissions to run music commands.",
                        },
                    }));
                    return;
                }
            }
            await command.run(client, message, args);
        }
        catch (error) {
            const messageText = error instanceof Error ? error.message : String(error);
            await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Runtime error", title: "Message command failed", description: messageText } }));
        }
    });
}
//# sourceMappingURL=messageCreate.js.map