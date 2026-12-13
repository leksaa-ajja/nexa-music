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
Object.defineProperty(exports, "__esModule", { value: true });
const discord_js_1 = require("discord.js");
require("dotenv/config");
const token = process.env.TOKEN?.trim();
if (!token) {
    throw new Error("Missing TOKEN in environment. Set TOKEN in .env before running the bot.");
}
const manager = new discord_js_1.ShardingManager("./dist/index.js", {
    token,
    totalShards: "auto",
});
manager.on("shardCreate", (shard) => {
    console.log(`[SHARD] Launched shard ${shard.id}`);
});
void manager.spawn();
//# sourceMappingURL=launcher.js.map