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
exports.default = registerNodeReconnect;
const logger_1 = require("../../../utils/logger.js");
function registerNodeReconnect(client) {
    client.riffy.on("nodeReconnect", (node) => {
        const identifier = node.options?.identifier ?? "unknown";
        (0, logger_1.log)("info", "riffy", `Node reconnecting: ${identifier}`);
    });
}
//# sourceMappingURL=nodeReconnect.js.map