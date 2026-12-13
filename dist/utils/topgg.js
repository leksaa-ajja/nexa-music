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
exports.createTopggClient = createTopggClient;
exports.hasTopggVote = hasTopggVote;
exports.postTopggStats = postTopggStats;
const sdk_1 = require("@top-gg/sdk");
const logger_1 = require("./logger.js");
function createTopggClient() {
    const token = process.env.TOPGG_TOKEN;
    if (!token) {
        return undefined;
    }
    return new sdk_1.Api(token);
}
async function hasTopggVote(client, userId) {
    if (!client.topgg) {
        return false;
    }
    try {
        return await client.topgg.hasVoted(userId);
    }
    catch (error) {
        (0, logger_1.log)("warn", "topgg", "Vote lookup failed", error);
        return false;
    }
}
async function postTopggStats(client) {
    if (!client.topgg || !client.user) {
        return;
    }
    try {
        await client.topgg.postStats({ serverCount: client.guilds.cache.size });
        (0, logger_1.log)("success", "topgg", "Posted bot statistics to Top.gg");
    }
    catch (error) {
        (0, logger_1.log)("warn", "topgg", "Failed to post bot statistics", error);
    }
}
//# sourceMappingURL=topgg.js.map