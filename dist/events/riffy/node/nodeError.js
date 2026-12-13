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
exports.default = registerNodeError;
const logger_1 = require("../../../utils/logger.js");
function registerNodeError(client) {
    client.riffy.on("nodeError", (node, error) => {
        (0, logger_1.log)("error", "riffy", `Node error: ${node.name ?? "unknown"}`, error);
    });
}
//# sourceMappingURL=nodeError.js.map