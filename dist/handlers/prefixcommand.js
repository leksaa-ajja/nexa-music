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
exports.default = loadPrefixCommands;
const prefixAdapter_1 = require("../utils/prefixAdapter.js");
const logger_1 = require("../utils/logger.js");
function loadPrefixCommands(client, commandList) {
    client.commands.clear();
    client.aliases.clear();
    for (const slashCommand of commandList) {
        if (slashCommand.prefixcmd === false) {
            continue;
        }
        const prefixCommand = (0, prefixAdapter_1.createPrefixAdapter)(slashCommand);
        client.commands.set(prefixCommand.name, prefixCommand);
        for (const alias of prefixCommand.aliases ?? []) {
            client.aliases.set(alias, prefixCommand.name);
        }
    }
    (0, logger_1.log)("success", "prefix", `Loaded ${client.commands.size} prefix command adapters`);
}
//# sourceMappingURL=prefixcommand.js.map