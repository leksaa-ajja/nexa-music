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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = loadEvents;
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const logger_1 = require("../utils/logger.js");
async function loadEvents(client) {
    let eventCount = 0;
    const basePath = node_path_1.default.join(__dirname, "../events/bot");
    for (const directory of (0, node_fs_1.readdirSync)(basePath)) {
        const directoryPath = node_path_1.default.join(basePath, directory);
        const eventFiles = (0, node_fs_1.readdirSync)(directoryPath).filter((file) => file.endsWith(".js"));
        for (const file of eventFiles) {
            try {
                const imported = require(node_path_1.default.join(directoryPath, file));
                const handler = typeof imported === "function" ? imported : imported.default;
                if (typeof handler !== "function") {
                    (0, logger_1.log)("warn", "events", `${file} does not export a function`);
                    continue;
                }
                await handler(client);
                eventCount += 1;
            }
            catch (error) {
                (0, logger_1.log)("error", "events", `Failed to load ${file}`, error);
            }
        }
    }
    (0, logger_1.log)("success", "events", `Loaded ${eventCount} Discord events`);
}
//# sourceMappingURL=event.js.map