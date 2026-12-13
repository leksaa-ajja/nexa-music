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
exports.default = registerNodeDisconnect;
const logger_1 = require("../../../utils/logger.js");
const reconnectTimers = new Map();
const reconnectDelayMs = 5_000;
const maxAttempts = 12;
function registerNodeDisconnect(client) {
    client.riffy.on("nodeDisconnect", (node, reason) => {
        const reconnectableNode = node;
        const identifier = reconnectableNode.options?.identifier ?? "unknown";
        (0, logger_1.log)("warn", "riffy", `Node disconnected: ${identifier}`, reason);
        if (typeof reconnectableNode.connect !== "function") {
            (0, logger_1.log)("warn", "riffy", `Node ${identifier} does not expose connect(); skipping auto-reconnect.`);
            return;
        }
        const active = reconnectTimers.get(identifier);
        if (active) {
            clearTimeout(active);
            reconnectTimers.delete(identifier);
        }
        let attempt = 0;
        const tryReconnect = () => {
            const timer = setTimeout(async () => {
                attempt += 1;
                try {
                    await reconnectableNode.connect?.();
                    (0, logger_1.log)("success", "riffy", `Node reconnect successful: ${identifier} (attempt ${attempt})`);
                    reconnectTimers.delete(identifier);
                    return;
                }
                catch (error) {
                    (0, logger_1.log)("warn", "riffy", `Node reconnect failed: ${identifier} (attempt ${attempt})`, error);
                }
                if (attempt >= maxAttempts) {
                    reconnectTimers.delete(identifier);
                    (0, logger_1.log)("error", "riffy", `Node reconnect exhausted for ${identifier} after ${maxAttempts} attempts`);
                    return;
                }
                tryReconnect();
            }, reconnectDelayMs);
            reconnectTimers.set(identifier, timer);
        };
        tryReconnect();
    });
}
//# sourceMappingURL=nodeDisconnect.js.map