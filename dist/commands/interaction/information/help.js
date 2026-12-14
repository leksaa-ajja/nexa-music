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
const discord_1 = require("../../../utils/discord.js");
const command = {
    name: "help",
    description: "Open the Era Manager command center.",
    async run(client, interaction) {
        const commands = [...client.slashCommands.values()].sort((left, right) => left.name.localeCompare(right.name));
        const byCategory = new Map();
        for (const entry of commands) {
            const category = (entry.category ?? "other").toLowerCase();
            const list = byCategory.get(category) ?? [];
            list.push(entry);
            byCategory.set(category, list);
        }
        const categories = [...byCategory.keys()].sort((left, right) => left.localeCompare(right));
        let selectedCategory = categories[0];
        let selectedCommand = byCategory.get(selectedCategory)?.[0];
        const renderData = (locked = false) => ({
            panel: {
                eyebrow: "Era Manager",
                title: "Help Center",
                description: "Select a category and command to view details.",
                lines: selectedCommand
                    ? [
                        `Category: ${selectedCategory}`,
                        `Command: /${selectedCommand.name}`,
                        `Description: ${selectedCommand.description}`,
                        `Voice required: ${selectedCommand.inVoice ? "yes" : "no"}`,
                        `Same channel required: ${selectedCommand.sameVoice ? "yes" : "no"}`,
                        `Active player required: ${selectedCommand.player ? "yes" : "no"}`,
                    ]
                    : [`Category: ${selectedCategory}`, "No commands found in this category."],
            },
            components: [(0, discord_1.buildCategoryMenu)(categories, locked), (0, discord_1.buildCommandMenu)((byCategory.get(selectedCategory) ?? []).map((item) => item.name), locked)],
        });
        await interaction.reply((0, discord_1.panelReply)(renderData(false)));
        const response = await interaction.fetchReply();
        const collector = response.createMessageComponentCollector({ time: 60_000 });
        collector.on("collect", async (componentInteraction) => {
            if (!componentInteraction.isStringSelectMenu()) {
                return;
            }
            if (componentInteraction.user.id !== interaction.user.id) {
                await componentInteraction.reply((0, discord_1.panelReply)({
                    ephemeral: true,
                    panel: {
                        eyebrow: "Restricted",
                        title: "This help panel is locked",
                        description: "Only the user who opened this panel can use it.",
                    },
                }));
                return;
            }
            if (componentInteraction.customId === "help_category") {
                selectedCategory = componentInteraction.values[0];
                selectedCommand = byCategory.get(selectedCategory)?.[0];
                await componentInteraction.update((0, discord_1.panelEdit)(renderData(false)));
                return;
            }
            const found = commands.find((item) => item.name === componentInteraction.values[0]);
            if (found) {
                selectedCategory = (found.category ?? "other").toLowerCase();
                selectedCommand = found;
            }
            await componentInteraction.update((0, discord_1.panelEdit)(renderData(false)));
        });
        collector.on("end", async () => {
            await response.edit((0, discord_1.panelEdit)(renderData(true))).catch(() => undefined);
        });
    },
};
exports.default = command;
//# sourceMappingURL=help.js.map