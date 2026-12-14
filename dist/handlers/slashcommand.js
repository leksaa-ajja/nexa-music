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
exports.default = loadSlashCommands;
const node_fs_1 = require("node:fs");
const node_path_1 = __importDefault(require("node:path"));
const discord_js_1 = require("discord.js");
const prefixcommand_1 = __importDefault(require("./prefixcommand.js"));
const logger_1 = require("../utils/logger.js");
function walkFiles(directoryPath) {
    const entries = (0, node_fs_1.readdirSync)(directoryPath, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
        const fullPath = node_path_1.default.join(directoryPath, entry.name);
        if (entry.isDirectory()) {
            files.push(...walkFiles(fullPath));
            continue;
        }
        if (entry.isFile() && entry.name.endsWith(".js")) {
            files.push(fullPath);
        }
    }
    return files;
}
async function cleanupOldCommands(rest, clientId, validNames) {
    const existing = await rest.get(discord_js_1.Routes.applicationCommands(clientId));
    for (const command of existing) {
        if (!validNames.has(command.name)) {
            await rest.delete(discord_js_1.Routes.applicationCommand(clientId, command.id));
            (0, logger_1.log)("info", "commands", `Removed stale command ${command.name}`);
        }
    }
}
async function resetCommandsIfRequested(rest, clientId) {
    if (process.env.RESET_SLASH_COMMANDS_ON_START !== "true") {
        return;
    }
    await rest.put(discord_js_1.Routes.applicationCommands(clientId), { body: [] });
    (0, logger_1.log)("warn", "commands", "Reset all global application commands before registration");
}
async function loadSlashCommands(client) {
    const commandsRoot = node_path_1.default.join(__dirname, "../commands");
    const commandFiles = walkFiles(commandsRoot);
    const commandRegistry = [];
    const slashCommands = [];
    let commandCount = 0;
    for (const filePath of commandFiles) {
        try {
            const moduleValue = require(filePath);
            const command = "default" in moduleValue ? moduleValue.default : moduleValue;
            if (!command.name || !command.description) {
                (0, logger_1.log)("warn", "commands", `Skipping ${node_path_1.default.basename(filePath)} because it is missing name or description`);
                continue;
            }
            const relativeDirectory = node_path_1.default.dirname(node_path_1.default.relative(commandsRoot, filePath));
            const category = command.category ?? node_path_1.default.basename(relativeDirectory);
            command.category = category;
            commandRegistry.push(command);
            if (command.slashcmd !== false) {
                slashCommands.push(command);
                client.slashCommands.set(command.name, command);
            }
            commandCount += 1;
        }
        catch (error) {
            (0, logger_1.log)("error", "commands", `Failed to load ${node_path_1.default.basename(filePath)}`, error);
        }
    }
    (0, prefixcommand_1.default)(client, commandRegistry);
    (0, logger_1.log)("success", "commands", `Loaded ${commandCount} hybrid command files (${slashCommands.length} slash enabled, ${client.commands.size} prefix enabled)`);
    if (!client.config.clientid) {
        throw new Error("Missing client ID in the bot configuration.");
    }
    const token = process.env.TOKEN;
    if (!token) {
        throw new Error("Missing TOKEN in environment variables.");
    }
    const rest = new discord_js_1.REST({ version: "10" }).setToken(token);
    await resetCommandsIfRequested(rest, client.config.clientid);
    await cleanupOldCommands(rest, client.config.clientid, new Set(slashCommands.map((command) => command.name)));
    // Send only fields supported by the installed discord.js command-data type.
    // Keep internal metadata (including BigInt permission flags) out of the REST payload.
    const apiCommands = slashCommands.map((command) => ({
        name: command.name,
        description: command.description,
        options: command.options,
        type: command.type,
        nsfw: command.nsfw,
    }));
    await rest.put(discord_js_1.Routes.applicationCommands(client.config.clientid), { body: apiCommands });
    (0, logger_1.log)("success", "commands", "Registered application commands with Discord");
}
//# sourceMappingURL=slashcommand.js.map