"use strict";
/**
 * Project: Era Manager v3
 * Author: KoDdy, Razi (Infinity)
 *
 * This project is open-source and free to use, modify, and distribute.
 * If you encounter any issues, errors, or have questions,
 * please contact us through the official support server:
 * https://discord.gg/fbu64BmPFD
 */
Object.defineProperty(exports, "__esModule", { value: true });
const config = {
    clientid: process.env.CLIENT_ID ?? "1155162578859851828",
    prefix: process.env.PREFIX ?? "-",
    engine: process.env.SEARCH_ENGINE ?? "ytsearch",
    color: parseInt(process.env.EMBED_COLOR ?? "ff0000", 16),
    geniusToken: process.env.GENIUS_TOKEN ?? "",
    developers: process.env.DEVELOPER_IDS
        ? process.env.DEVELOPER_IDS.split(",").map((id) => id.trim())
        : ["875402851986325504"],
    nodes: [
        {
            name: process.env.NODE_NAME ?? "era-manager-node",
            host: process.env.NODE_HOST ?? "lava-v4.ajieblogs.eu.org",
            password: process.env.NODE_PASSWORD ?? "https://dsc.gg/ajidevserver",
            port: parseInt(process.env.NODE_PORT ?? "443", 10),
            secure: process.env.NODE_SECURE !== "false",
        },
    ],
};
exports.default = config;
//# sourceMappingURL=config.js.map