"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = registerCustomizeInteractions;
/**
 * Project: Era Manager
 * Server-specific customization of Era Manager's own guild profile.
 * All changes use Discord's Modify Current Member endpoint for this server only.
 */
const discord_js_1 = require("discord.js");
const db_1 = require("../../../storage/db.js");
const typefaces = {
    Bangers: 1,
    BioRhyme: 2,
    Sakura: 3,
    Rounded: 4,
    Compagnon: 5,
    Modern: 6,
    Medieval: 7,
    Pixel: 8,
    Ribes: 9,
    Sinistre: 10,
    Default: 11,
    ZillaSlab: 12,
};
const effects = ["Solid", "Gradient", "Neon", "Toon", "Pop", "Glow"];
const effectIds = {
    Solid: 1, Gradient: 2, Neon: 3, Toon: 4, Pop: 5, Glow: 6,
};
const palettes = {
    Lavender: 0xB57EDC, Ocean: 0x3498DB, Rose: 0xE84393,
    Emerald: 0x2ECC71, Sunset: 0xF39C12, Midnight: 0x5865F2,
};
function getProfile(guildId) {
    return db_1.db.get("SELECT base_nickname, bio, typeface, effect, palette, custom_color FROM customize_bot_profiles WHERE guild_id = ?", [guildId]) ?? {
        base_nickname: null, bio: null, typeface: "Sakura", effect: "Solid",
        palette: "Lavender", custom_color: null,
    };
}
function saveProfile(guildId, p) {
    db_1.db.run("INSERT INTO customize_bot_profiles (guild_id, base_nickname, bio, typeface, effect, palette, custom_color, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(guild_id) DO UPDATE SET base_nickname=excluded.base_nickname, bio=excluded.bio, typeface=excluded.typeface, effect=excluded.effect, palette=excluded.palette, custom_color=excluded.custom_color, updated_at=excluded.updated_at", [guildId, p.base_nickname, p.bio, p.typeface, p.effect, p.palette, p.custom_color, new Date().toISOString()]);
}
function colorOf(p) {
    if (p.custom_color && /^#[0-9A-F]{6}$/i.test(p.custom_color))
        return Number.parseInt(p.custom_color.slice(1), 16);
    return palettes[p.palette] ?? palettes.Lavender;
}
function styledName(value, _p) {
    // Discord renders the selected font/effect from the guild-member style fields.
    // Keep the nickname plain; Unicode substitutions are not actual display-name styles.
    return value;
}
function stylePanel(p, baseName) {
    const preview = styledName(baseName, p);
    return new discord_js_1.EmbedBuilder()
        .setColor(colorOf(p))
        .setAuthor({ name: "Era Manager • Style My Name" })
        .setTitle("Name style preview")
        .setDescription("Preview for Era Manager in this server:\n\n# " + preview + "\n\n**Typeface:** " + p.typeface + "\n**Effect:** " + p.effect + "\n**Colors:** " + (p.custom_color ?? p.palette))
        .addFields({ name: "Color and effect note", value: "Discord renders the selected font, color and visual effect on the bot's server display name. These settings are server-specific. This uses undocumented Discord API fields and may change without notice." })
        .setFooter({ text: "Only this server's Era Manager profile is affected." });
}
function styleComponents(ownerId) {
    const typefaceMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:typeface:" + ownerId).setPlaceholder("Choose a typeface")
        .addOptions(Object.keys(typefaces).map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const effectMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:effect:" + ownerId).setPlaceholder("Choose an effect")
        .addOptions(effects.map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const paletteMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:palette:" + ownerId).setPlaceholder("Choose colors")
        .addOptions(Object.keys(palettes).map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const actions = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_style:preview:" + ownerId).setLabel("Preview").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_style:apply:" + ownerId).setLabel("Apply Style").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId("era_style:custom:" + ownerId).setLabel("Custom Color").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_style:surprise:" + ownerId).setLabel("Surprise Me").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId("era_style:reset:" + ownerId).setLabel("Reset").setStyle(discord_js_1.ButtonStyle.Danger));
    return [
        new discord_js_1.ActionRowBuilder().addComponents(typefaceMenu),
        new discord_js_1.ActionRowBuilder().addComponents(effectMenu),
        new discord_js_1.ActionRowBuilder().addComponents(paletteMenu),
        actions,
    ];
}
function makeModal(customId, title, label, placeholder, maxLength, ownerId) {
    const result = new discord_js_1.ModalBuilder().setCustomId(customId + ":" + ownerId).setTitle(title);
    const input = new discord_js_1.TextInputBuilder().setCustomId("value").setLabel(label)
        .setStyle(discord_js_1.TextInputStyle.Short).setRequired(true).setMaxLength(maxLength).setPlaceholder(placeholder);
    result.addComponents(new discord_js_1.ActionRowBuilder().addComponents(input));
    return result;
}
async function editBotProfile(client, guildId, payload) {
    await client.rest.patch(discord_js_1.Routes.guildMember(guildId, "@me"), { body: payload });
}
async function sendError(interaction, title, description) {
    const embed = new discord_js_1.EmbedBuilder().setColor(0xD64545).setTitle(title).setDescription(description);
    if (interaction.deferred || interaction.replied)
        await interaction.followUp({ embeds: [embed], ephemeral: true });
    else
        await interaction.reply({ embeds: [embed], ephemeral: true });
}
function allowedImageUrl(raw) {
    try {
        const url = new URL(raw);
        return url.protocol === "https:" && ["cdn.discordapp.com", "media.discordapp.net"].includes(url.hostname) && !url.username && !url.password;
    }
    catch {
        return false;
    }
}
async function imageDataFromDiscordUrl(raw) {
    if (!allowedImageUrl(raw))
        throw new Error("Use an HTTPS Discord attachment link from cdn.discordapp.com or media.discordapp.net.");
    const response = await fetch(raw, { redirect: "error" });
    if (!response.ok)
        throw new Error("I couldn't download that Discord image. Upload it again and retry.");
    const mime = response.headers.get("content-type")?.split(";")[0].toLowerCase() ?? "";
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(mime))
        throw new Error("Use a PNG, JPG, WEBP or GIF image.");
    if (Number(response.headers.get("content-length") ?? 0) > 8 * 1024 * 1024)
        throw new Error("The image must be 8 MB or smaller.");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > 8 * 1024 * 1024)
        throw new Error("The image must be 8 MB or smaller.");
    return "data:" + mime + ";base64," + bytes.toString("base64");
}
function registerCustomizeInteractions(client) {
    client.on("interactionCreate", async (interaction) => {
        if (!interaction.inGuild() || !interaction.guild)
            return;
        const guildId = interaction.guildId;
        const currentProfile = () => getProfile(guildId);
        const getBaseName = async () => {
            const me = interaction.guild.members.me ?? await interaction.guild.members.fetch(client.user.id);
            return currentProfile().base_nickname ?? me.nickname ?? me.user.username;
        };
        if (interaction.isButton() && interaction.customId.startsWith("era_customize:")) {
            const [, action, ownerId] = interaction.customId.split(":");
            if (ownerId && ownerId !== interaction.user.id) {
                await interaction.reply({ content: "Only the person who opened this profile studio can use these controls.", ephemeral: true });
                return;
            }
            if (action === "avatar" || action === "banner") {
                await interaction.showModal(makeModal("era_modal:" + action, action === "avatar" ? "Set Server Avatar" : "Set Server Banner", "Discord image attachment URL", "Upload an image in chat and paste its Discord attachment link", 400, interaction.user.id));
                return;
            }
            if (action === "nickname") {
                await interaction.showModal(makeModal("era_modal:nickname", "Set Bot Nickname", "Nickname (1–32 characters)", "Era Manager", 32, interaction.user.id));
                return;
            }
            if (action === "bio") {
                const bioModal = new discord_js_1.ModalBuilder().setCustomId("era_modal:bio:" + interaction.user.id).setTitle("Set Server About Me");
                const input = new discord_js_1.TextInputBuilder().setCustomId("value").setLabel("Bot bio (up to 190 characters)")
                    .setStyle(discord_js_1.TextInputStyle.Paragraph).setRequired(false).setMaxLength(190)
                    .setPlaceholder("A short description of Era Manager in this server");
                bioModal.addComponents(new discord_js_1.ActionRowBuilder().addComponents(input));
                await interaction.showModal(bioModal);
                return;
            }
            if (action === "style") {
                const p = currentProfile();
                await interaction.reply({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents(interaction.user.id), ephemeral: true });
                return;
            }
            if (action === "view") {
                const me = await interaction.guild.members.fetch(client.user.id);
                const p = currentProfile();
                const embed = new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle("Era Manager • Server Profile")
                    .setDescription("**Nickname:** " + (me.nickname ?? me.user.username) + "\n**Bio:** " + (p.bio ?? "Not set"))
                    .setThumbnail(me.displayAvatarURL({ size: 512 }));
                const banner = me.bannerURL({ size: 1024 });
                if (banner)
                    embed.setImage(banner);
                await interaction.reply({ embeds: [embed], ephemeral: true });
                return;
            }
            if (action === "reset") {
                await editBotProfile(client, guildId, {
                    avatar: null, banner: null, bio: null, nick: null,
                    display_name_font_id: null,
                    display_name_effect_id: null,
                    display_name_colors: null,
                });
                db_1.db.run("DELETE FROM customize_bot_profiles WHERE guild_id = ?", [guildId]);
                await interaction.reply({ embeds: [new discord_js_1.EmbedBuilder().setColor(0x2ECC71).setTitle("Profile reset").setDescription("Era Manager's avatar, banner, nickname and server bio were reset for this server.")], ephemeral: true });
                return;
            }
        }
        if (interaction.isStringSelectMenu() && interaction.customId.startsWith("era_style:")) {
            const [, field, ownerId] = interaction.customId.split(":");
            if (ownerId && ownerId !== interaction.user.id) {
                await interaction.reply({ content: "Only the person who opened this profile studio can use these controls.", ephemeral: true });
                return;
            }
            const p = currentProfile();
            const selected = interaction.values[0];
            if (field === "typeface" && selected in typefaces)
                p.typeface = selected;
            else if (field === "effect" && effects.includes(selected))
                p.effect = selected;
            else if (field === "palette" && selected in palettes) {
                p.palette = selected;
                p.custom_color = null;
            }
            else
                return;
            saveProfile(guildId, p);
            await interaction.update({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents(interaction.user.id) });
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_style:")) {
            const [, action, ownerId] = interaction.customId.split(":");
            if (ownerId && ownerId !== interaction.user.id) {
                await interaction.reply({ content: "Only the person who opened this profile studio can use these controls.", ephemeral: true });
                return;
            }
            const p = currentProfile();
            const name = await getBaseName();
            if (action === "custom") {
                await interaction.showModal(makeModal("era_modal:color", "Custom Color", "Six-digit hex color", "#B57EDC", 7, interaction.user.id));
                return;
            }
            if (action === "surprise") {
                const typefaceNames = Object.keys(typefaces);
                const paletteNames = Object.keys(palettes);
                p.typeface = typefaceNames[Math.floor(Math.random() * typefaceNames.length)];
                p.effect = effects[Math.floor(Math.random() * effects.length)];
                p.palette = paletteNames[Math.floor(Math.random() * paletteNames.length)];
                p.custom_color = null;
                saveProfile(guildId, p);
                await interaction.update({ embeds: [stylePanel(p, name)], components: styleComponents(interaction.user.id) });
                return;
            }
            if (action === "reset") {
                p.typeface = "Sakura";
                p.effect = "Solid";
                p.palette = "Lavender";
                p.custom_color = null;
                const restoredName = p.base_nickname ?? name;
                await editBotProfile(client, guildId, {
                    nick: restoredName,
                    display_name_font_id: null,
                    display_name_effect_id: null,
                    display_name_colors: null,
                });
                p.base_nickname = restoredName;
                saveProfile(guildId, p);
                await interaction.update({ embeds: [stylePanel(p, restoredName)], components: styleComponents(interaction.user.id) });
                return;
            }
            if (action === "preview") {
                await interaction.update({ embeds: [stylePanel(p, name)], components: styleComponents(interaction.user.id) });
                return;
            }
            if (action === "apply") {
                const nextName = name;
                if (Array.from(nextName).length > 32) {
                    await sendError(interaction, "Nickname too long", "Discord server nicknames must be 32 characters or fewer. Set a shorter nickname first.");
                    return;
                }
                const primaryColor = colorOf(p);
                const colors = p.effect === "Gradient"
                    ? [primaryColor, 0xFFFFFF]
                    : p.effect === "Glow"
                        ? [primaryColor, 0x5865F2]
                        : [primaryColor];
                await editBotProfile(client, guildId, {
                    nick: name,
                    display_name_font_id: typefaces[p.typeface],
                    display_name_effect_id: effectIds[p.effect],
                    display_name_colors: colors,
                });
                if (!p.base_nickname)
                    p.base_nickname = name;
                saveProfile(guildId, p);
                await interaction.update({ embeds: [new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle("Style applied").setDescription("Discord display-name style applied to:\n\n**" + nextName + "**\n\nFont: **" + p.typeface + "** · Effect: **" + p.effect).setFooter({ text: "Only this server's bot profile was changed." })], components: [] });
            }
        }
        if (interaction.isModalSubmit() && interaction.customId.startsWith("era_modal:")) {
            const [, action, ownerId] = interaction.customId.split(":");
            if (ownerId && ownerId !== interaction.user.id) {
                await interaction.reply({ content: "Only the person who opened this profile studio can submit these changes.", ephemeral: true });
                return;
            }
            const value = interaction.fields.getTextInputValue("value").trim();
            const p = currentProfile();
            if (action === "nickname") {
                if (!value || Array.from(value).length > 32) {
                    await sendError(interaction, "Invalid nickname", "Enter a nickname between 1 and 32 characters.");
                    return;
                }
                await editBotProfile(client, guildId, { nick: value });
                p.base_nickname = value;
                saveProfile(guildId, p);
                await interaction.reply({ embeds: [new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle("Nickname updated").setDescription("Era Manager's nickname in this server is now **" + value + "**.")], ephemeral: true });
                return;
            }
            if (action === "bio") {
                if (value.length > 190) {
                    await sendError(interaction, "Bio too long", "Keep the server bio within 190 characters.");
                    return;
                }
                await editBotProfile(client, guildId, { bio: value || null });
                p.bio = value || null;
                saveProfile(guildId, p);
                await interaction.reply({ embeds: [new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle("About Me updated").setDescription(value || "The server bio was cleared.")], ephemeral: true });
                return;
            }
            if (action === "color") {
                if (!/^#[0-9A-F]{6}$/i.test(value)) {
                    await sendError(interaction, "Invalid color", "Enter a six-digit hex color such as #B57EDC.");
                    return;
                }
                p.custom_color = value.toUpperCase();
                saveProfile(guildId, p);
                await interaction.reply({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents(interaction.user.id), ephemeral: true });
                return;
            }
            if (action === "avatar" || action === "banner") {
                await interaction.deferReply({ ephemeral: true });
                try {
                    const data = await imageDataFromDiscordUrl(value);
                    await editBotProfile(client, guildId, { [action]: data });
                    await interaction.editReply({ embeds: [new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle(action === "avatar" ? "Server avatar updated" : "Server banner updated").setDescription("Era Manager's " + action + " was updated for this server only.")] });
                }
                catch (error) {
                    const message = error instanceof Error ? error.message : "The image could not be applied.";
                    await interaction.editReply({ embeds: [new discord_js_1.EmbedBuilder().setColor(0xD64545).setTitle("Couldn't update image").setDescription(message)] });
                }
            }
        }
    });
}
//# sourceMappingURL=customizeInteractions.js.map