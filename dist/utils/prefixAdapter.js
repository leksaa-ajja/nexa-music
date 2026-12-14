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
exports.createPrefixAdapter = createPrefixAdapter;
const discord_js_1 = require("discord.js");
const discord_1 = require("./discord.js");
function sanitizeMessageOptions(options) {
    const { ephemeral: _ephemeral, ...messageOptions } = options;
    const sanitized = { ...messageOptions };
    if (typeof sanitized.flags === "number") {
        sanitized.flags &= ~discord_js_1.MessageFlags.Ephemeral;
    }
    return sanitized;
}
function parseOptionValues(command, args) {
    const values = new Map();
    const options = Array.isArray(command.options) ? command.options : [];
    let cursor = 0;
    for (let index = 0; index < options.length; index += 1) {
        const option = options[index];
        const consumesRest = index === options.length - 1 && option.type === 3;
        const raw = consumesRest ? args.slice(cursor).join(" ") : args[cursor];
        if (!raw) {
            values.set(option.name, undefined);
            continue;
        }
        if (option.type === 10 || option.type === 4)
            values.set(option.name, Number(raw));
        else if (option.type === 5) {
            const normalized = raw.toLowerCase();
            values.set(option.name, ["true", "yes", "on", "1"].includes(normalized) ? true : ["false", "no", "off", "0"].includes(normalized) ? false : undefined);
        }
        else
            values.set(option.name, raw);
        cursor += consumesRest ? args.length - cursor : 1;
    }
    return values;
}
function extractUserIdFromMention(raw) {
    const match = raw.match(/^<@!?(\d+)>$/);
    return match ? match[1] : null;
}
function createMessageInteraction(command, message, args) {
    const parsed = parseOptionValues(command, args);
    const channel = message.channel;
    let replyMessage = null;
    let deferred = false;
    let replied = false;
    return {
        commandName: command.name,
        guild: message.guild,
        guildId: message.guildId,
        channel,
        channelId: message.channelId,
        member: message.member,
        user: message.author,
        deferred,
        replied,
        options: {
            getString(name, required) {
                const value = parsed.get(name);
                if ((value === undefined || value === "") && required) {
                    throw new Error(`Missing required option: ${name}`);
                }
                return typeof value === "string" ? value : null;
            },
            getNumber(name, required) {
                const value = parsed.get(name);
                if ((value === undefined || Number.isNaN(value)) && required) {
                    throw new Error(`Missing required option: ${name}`);
                }
                return typeof value === "number" && !Number.isNaN(value) ? value : null;
            },
            getInteger(name, required) {
                const value = parsed.get(name);
                if ((value === undefined || Number.isNaN(value)) && required) {
                    throw new Error(`Missing required option: ${name}`);
                }
                return typeof value === "number" && Number.isInteger(value) ? value : null;
            },
            getUser(name) {
                const value = parsed.get(name);
                if (typeof value !== "string")
                    return null;
                const userId = extractUserIdFromMention(value);
                if (userId)
                    return message.mentions.users.get(userId) ?? message.guild?.members.cache.get(userId)?.user ?? message.client.users.cache.get(userId) ?? null;
                const member = message.guild?.members.cache.find((m) => m.user.username.toLowerCase() === value.toLowerCase() || m.displayName.toLowerCase() === value.toLowerCase());
                return member?.user ?? null;
            },
            getBoolean(name, required) {
                const value = parsed.get(name);
                if (value === undefined && required)
                    throw new Error("Missing required option: " + name);
                return typeof value === "boolean" ? value : null;
            },
        },
        inGuild() {
            return Boolean(message.guild);
        },
        async reply(options) {
            replyMessage = await channel.send(sanitizeMessageOptions(options));
            replied = true;
            this.replied = true;
            return replyMessage;
        },
        async deferReply() {
            deferred = true;
            this.deferred = true;
            return undefined;
        },
        async editReply(options) {
            if (!replyMessage) {
                replyMessage = await channel.send(sanitizeMessageOptions(options));
            }
            else {
                replyMessage = await replyMessage.edit(sanitizeMessageOptions(options));
            }
            replied = true;
            this.replied = true;
            return replyMessage;
        },
        async fetchReply() {
            if (!replyMessage) {
                throw new Error("No reply has been created for this message command yet.");
            }
            return replyMessage;
        },
        async followUp(options) {
            return channel.send(sanitizeMessageOptions(options));
        },
    };
}
function createPrefixAdapter(command) {
    return {
        name: command.name,
        aliases: command.aliases,
        description: command.description,
        developerOnly: command.developerOnly,
        voteOnly: command.voteOnly,
        userPermissions: command.userPermissions,
        clientPermissions: command.clientPermissions,
        guildOnly: command.guildOnly,
        inVoice: command.inVoice,
        sameVoice: command.sameVoice,
        player: command.player,
        current: command.current,
        category: command.category,
        usage: command.usage,
        async run(client, message, args) {
            if (!message.guild || !message.member) {
                await message.channel.send((0, discord_1.panelMessage)({ panel: { eyebrow: "Usage", title: "Server only", description: "This command can only be used in a server." } }));
                return;
            }
            const interaction = createMessageInteraction(command, message, args);
            await command.run(client, interaction);
        },
    };
}
//# sourceMappingURL=prefixAdapter.js.map