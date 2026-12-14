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
exports.formatTrackDuration = formatTrackDuration;
exports.formatDuration = formatDuration;
exports.progressBar = progressBar;
exports.truncate = truncate;
exports.buildPanel = buildPanel;
exports.panelReply = panelReply;
exports.panelEdit = panelEdit;
exports.panelMessage = panelMessage;
exports.buildCommandMenu = buildCommandMenu;
exports.buildCategoryMenu = buildCategoryMenu;
exports.buildTopggVoteButton = buildTopggVoteButton;
exports.isSendableChannel = isSendableChannel;
exports.requesterName = requesterName;
exports.voiceMention = voiceMention;
const discord_js_1 = require("discord.js");
function formatTrackDuration(track) {
    return track.info.isStream ? "Live stream" : formatDuration(track.info.length);
}
function formatDuration(durationMs) {
    const totalSeconds = Math.floor(durationMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
function progressBar(currentMs, totalMs, size = 18) {
    if (totalMs <= 0) {
        return `[${"-".repeat(size)}]`;
    }
    const ratio = Math.max(0, Math.min(1, currentMs / totalMs));
    const headIndex = Math.min(size - 1, Math.max(0, Math.round(size * ratio)));
    return `[${Array.from({ length: size }, (_, index) => {
        if (index < headIndex) {
            return "=";
        }
        if (index === headIndex) {
            return ">";
        }
        return "-";
    }).join("")}]`;
}
function truncate(value, maxLength) {
    return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
}
function buildPanel(options) {
    const container = new discord_js_1.ContainerBuilder();
    const bodyLines = options.lines?.filter(Boolean) ?? [];
    // Keep one consistent public brand on every shared Components V2 panel.
    // Legacy eyebrow labels such as "Nexa Music" or "Era !" are intentionally
    // not repeated; the command title carries the feature name.
    const cleanTitle = options.title
        .replace(/\b(?:Era\s*!|Era Manager|Nexa Music)\b/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    const header = `### ERA MANAGER\n## ${cleanTitle || "Overview"}`;
    container.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(header));
    if (!options.subtle) {
        container.addSeparatorComponents(new discord_js_1.SeparatorBuilder().setDivider(true).setSpacing(discord_js_1.SeparatorSpacingSize.Small));
    }
    const mainText = [options.description, ...bodyLines].filter(Boolean).join("\n\n");
    if (options.imageUrl) {
        const section = new discord_js_1.SectionBuilder();
        section.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(mainText || " "));
        section.setThumbnailAccessory(new discord_js_1.ThumbnailBuilder().setURL(options.imageUrl));
        container.addSectionComponents(section);
    }
    else if (mainText) {
        container.addTextDisplayComponents(new discord_js_1.TextDisplayBuilder().setContent(mainText));
    }
    return container;
}
function panelReply(options) {
    return {
        flags: options.ephemeral ? discord_js_1.MessageFlags.IsComponentsV2 | discord_js_1.MessageFlags.Ephemeral : discord_js_1.MessageFlags.IsComponentsV2,
        components: [buildPanel(options.panel), ...(options.components ?? [])],
    };
}
function panelEdit(options) {
    return {
        flags: discord_js_1.MessageFlags.IsComponentsV2,
        components: [buildPanel(options.panel), ...(options.components ?? [])],
    };
}
function panelMessage(options) {
    return {
        flags: options.ephemeral ? discord_js_1.MessageFlags.IsComponentsV2 | discord_js_1.MessageFlags.Ephemeral : discord_js_1.MessageFlags.IsComponentsV2,
        components: [buildPanel(options.panel), ...(options.components ?? [])],
    };
}
function buildCommandMenu(commandNames, disabled = false) {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.StringSelectMenuBuilder()
        .setCustomId("help_select")
        .setPlaceholder("Select a command")
        .setDisabled(disabled)
        .addOptions(commandNames.map((name) => new discord_js_1.StringSelectMenuOptionBuilder()
        .setLabel(name)
        .setValue(name)
        .setDescription(`Open /${name}`.slice(0, 100)))));
}
function buildCategoryMenu(categoryNames, disabled = false) {
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.StringSelectMenuBuilder()
        .setCustomId("help_category")
        .setPlaceholder("Select a category")
        .setDisabled(disabled)
        .addOptions(categoryNames.map((name) => new discord_js_1.StringSelectMenuOptionBuilder()
        .setLabel(name)
        .setValue(name)
        .setDescription(`Browse ${name} commands`.slice(0, 100)))));
}
function buildTopggVoteButton(botId) {
    if (!botId?.trim()) {
        return undefined;
    }
    return new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder()
        .setLabel("Vote Now")
        .setStyle(discord_js_1.ButtonStyle.Link)
        .setURL(`https://top.gg/bot/${botId.trim()}/vote`));
}
function isSendableChannel(channel) {
    return typeof channel === "object" && channel !== null && "send" in channel && typeof channel.send === "function";
}
function requesterName(track) {
    return track.info.requester?.user.username ?? "Unknown user";
}
function voiceMention(channelId) {
    return `<#${channelId}>`;
}
//# sourceMappingURL=discord.js.map