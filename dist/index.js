"use strict";
/**
 * Project: Era Manager
 * Author: KoDdy, Razi
 * Organization: Infinity
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
const riffy_1 = require("riffy");
require("dotenv/config");
const topgg_1 = require("./utils/topgg.js");
const event_1 = __importDefault(require("./handlers/event.js"));
const riffy_2 = __importDefault(require("./handlers/riffy.js"));
const slashcommand_1 = __importDefault(require("./handlers/slashcommand.js"));
const config_1 = __importDefault(require("./settings/config.js"));
const logger_1 = require("./utils/logger.js");
const types_1 = require("./types/index.js");
const token = process.env.TOKEN?.trim();
if (!token) {
    throw new Error("Missing TOKEN in environment. Set TOKEN in .env before running the bot.");
}
const parsedShardList = process.env.SHARD_LIST
    ? process.env.SHARD_LIST.split(",")
        .map((value) => Number(value.trim()))
        .filter((value) => Number.isInteger(value) && value >= 0)
    : [];
const parsedShardCount = process.env.SHARD_COUNT ? Number(process.env.SHARD_COUNT.trim()) : undefined;
const shardCount = Number.isInteger(parsedShardCount) && parsedShardCount >= 1 ? parsedShardCount : 1;
const client = new types_1.NexaClient({
    intents: [
        discord_js_1.GatewayIntentBits.Guilds,
        discord_js_1.GatewayIntentBits.GuildModeration,
        discord_js_1.GatewayIntentBits.GuildMembers,
        discord_js_1.GatewayIntentBits.GuildMessages,
        discord_js_1.GatewayIntentBits.GuildVoiceStates,
        discord_js_1.GatewayIntentBits.GuildMessageReactions,
        discord_js_1.GatewayIntentBits.MessageContent,
        discord_js_1.GatewayIntentBits.DirectMessages,
    ],
    shards: parsedShardList.length > 0 ? parsedShardList : "auto",
    shardCount,
});
client.config = config_1.default;
client.commands = new discord_js_1.Collection();
client.aliases = new discord_js_1.Collection();
client.slashCommands = new discord_js_1.Collection();
client.topgg = (0, topgg_1.createTopggClient)();
client.riffy = new riffy_1.Riffy(client, client.config.nodes, {
    send: (payload) => {
        const guildId = payload.d?.guild_id;
        const guild = guildId ? client.guilds.cache.get(guildId) : null;
        guild?.shard.send(payload);
    },
    defaultSearchPlatform: client.config.engine,
    restVersion: "v4",
});
(0, logger_1.printBanner)();
(0, logger_1.log)("info", "version", "Era ! v3.0.0 starting up");
process.on("unhandledRejection", (reason, promise) => {
    (0, logger_1.log)("error", "process", "Unhandled promise rejection", { reason, promise });
});
process.on("uncaughtException", (error) => {
    (0, logger_1.log)("error", "process", "Uncaught exception", error);
});
process.on("warning", (warning) => {
    (0, logger_1.log)("warn", "process", `${warning.name}: ${warning.message}`);
});
client.on("error", (error) => {
    (0, logger_1.log)("error", "client", "Discord client error", error);
});
client.on("shardError", (error, shardId) => {
    (0, logger_1.log)("error", "shard", `Shard ${shardId} error`, error);
});
client.on("shardReady", async () => {
    await (0, topgg_1.postTopggStats)(client);
});
void Promise.all([(0, event_1.default)(client), (0, riffy_2.default)(client), (0, slashcommand_1.default)(client)]).then(() => {
    void client.login(token);
});
exports.default = client;
//# sourceMappingURL=index.js.map