"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * Era ! Developer Suite — private development-server control centre.
 * Uses the shared Nexa Components V2 panel system.
 */
const discord_js_1 = require("discord.js");
const discord_1 = require("../../../utils/discord.js");
const DEVELOPMENT_GUILD_ID = process.env.DEVELOPMENT_GUILD_ID ?? "1575257969854119936";
const navigation = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.StringSelectMenuBuilder()
    .setCustomId("era_suite:nav")
    .setPlaceholder("Open a management module")
    .addOptions(new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Staff Management").setValue("staff").setDescription("Staff roster, duty, strikes and applications"), new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Anti-Nuke & Security").setValue("security").setDescription("Raid protection, alerts and emergency response"), new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Server Management").setValue("server").setDescription("Vanity, tags, invites and server configuration"), new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Developer Operations").setValue("operations").setDescription("Maintenance, announcements and diagnostics"), new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Community Management").setValue("community").setDescription("Reports, suggestions, partners and events"), new discord_js_1.StringSelectMenuOptionBuilder().setLabel("Owner Controls").setValue("owner").setDescription("Restricted controls, backups and recovery")));
const command = {
    name: "suite",
    description: "Open the private Era ! developer management suite.",
    category: "developer",
    developerOnly: true,
    guildOnly: true,
    async run(_client, interaction) {
        if (!interaction.guild || interaction.guildId !== DEVELOPMENT_GUILD_ID) {
            await interaction.reply((0, discord_1.panelReply)({
                ephemeral: true,
                panel: {
                    title: "Development server only",
                    description: "The Era ! Developer Suite can only be opened inside the configured development server.",
                },
            }));
            return;
        }
        await interaction.reply((0, discord_1.panelReply)({
            ephemeral: true,
            panel: {
                eyebrow: "ERA ! / PRIVATE CONSOLE",
                title: "Developer Suite",
                description: "Central control centre for the Era ! development community.",
                lines: [
                    "**MODULES**",
                    "Select a module below to open its control panel.",
                    "",
                    "• Staff Management — team operations and accountability",
                    "• Anti-Nuke & Security — server protection and incident response",
                    "• Emergency Lockdown — preview, developer-confirmed text lockdown, saved permission snapshots and restore via /lockdown.",
                    "• Server Management — server overview, invite intelligence, vanity status and role-permission audits",
                    "• Developer Operations — bot status and community-wide notices",
                    "• Community Management — reports, suggestions, triage queue and partnerships",
                    "Use /community for the private submission overview, filtered queue and record lookup. Use /communityadmin for partner and event records.",
                    "• Owner Controls — restricted maintenance and recovery tools",
                    "",
                    "**ACCESS**",
                    "Private developer access • Development-server restricted",
                ],
            },
            components: [navigation],
        }));
    },
};
exports.default = command;
//# sourceMappingURL=suite.js.map