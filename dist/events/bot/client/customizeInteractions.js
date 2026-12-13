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
    Sakura: "𝒜ℬ𝒞𝒟ℰℱ𝒢ℋℐ𝒥𝒦ℒℳ𝒩𝒪𝒫𝒬ℛ𝒮𝒯𝒰𝒱𝒲𝒳𝒴𝒵𝒶𝒷𝒸𝒹ℯ𝒻ℊ𝒽𝒾𝒿𝓀𝓁𝓂𝓃ℴ𝓅𝓆𝓇𝓈𝓉𝓊𝓋𝓌𝓍𝓎𝓏",
    Rounded: "𝖠𝖡𝖢𝖣𝖤𝖥𝖦𝖧𝖨𝖩𝖪𝖫𝖬𝖭𝖮𝖯𝖰𝖱𝖲𝖳𝖴𝖵𝖶𝖷𝖸𝖹𝖺𝖻𝖼𝖽𝖾𝖿𝗀𝗁𝗂𝗃𝗄𝗅𝗆𝗇𝗈𝗉𝗊𝗋𝗌𝗍𝗎𝗏𝗐𝗑𝗒𝗓",
    Bold: "𝐀𝐁𝐂𝐃𝐄𝐅𝐆𝐇𝐈𝐉𝐊𝐋𝐌𝐍𝐎𝐏𝐐𝐑𝐒𝐓𝐔𝐕𝐖𝐗𝐘𝐙𝐚𝐛𝐜𝐝𝐞𝐟𝐠𝐡𝐢𝐣𝐤𝐥𝐦𝐧𝐨𝐩𝐪𝐫𝐬𝐭𝐮𝐯𝐰𝐱𝐲𝐳",
    Script: "𝓐𝓑𝓒𝓓𝓔𝓕𝓖𝓗𝓘𝓙𝓚𝓛𝓜𝓝𝓞𝓟𝓠𝓡𝓢𝓣𝓤𝓥𝓦𝓧𝓨𝓩𝓪𝓫𝓬𝓭𝓮𝓯𝓰𝓱𝓲𝓳𝓴𝓵𝓶𝓷𝓸𝓹𝓺𝓻𝓼𝓽𝓾𝓿𝔀𝔁𝔂𝔃",
    Monospace: "𝙰𝙱𝙲𝙳𝙴𝙵𝙶𝙷𝙸𝙹𝙺𝙻𝙼𝙽𝙾𝙿𝚀𝚁𝚂𝚃𝚄𝚅𝚆𝚇𝚈𝚉𝚊𝚋𝚌𝚍𝚎𝚏𝚐𝚑𝚒𝚓𝚔𝚕𝚖𝚗𝚘𝚙𝚚𝚛𝚜𝚝𝚞𝚟𝚠𝚡𝚢𝚣",
    DoubleStruck: "𝔸𝔹ℂ𝔻𝔼𝔽𝔾ℍ𝕀𝕁𝕂𝕃𝕄ℕ𝕆ℙℚℝ𝕊𝕋𝕌𝕍𝕎𝕏𝕐ℤ𝕒𝕓𝕔𝕕𝕖𝕗𝕘𝕙𝕚𝕛𝕜𝕝𝕞𝕟𝕠𝕡𝕢𝕣𝕤𝕥𝕦𝕧𝕨𝕩𝕪𝕫",
};
const effects = ["Solid", "Gradient", "Neon", "Toon", "Pop", "Glow"];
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
function stylize(value, typeface) {
    const plain = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    const mapped = Array.from(typefaces[typeface]);
    const lookup = new Map(Array.from(plain).map((character, index) => [character, mapped[index]]));
    return Array.from(value, (character) => lookup.get(character) ?? character).join("");
}
function decorate(value, effect) {
    switch (effect) {
        case "Gradient": return "✦ " + value + " ✦";
        case "Neon": return "『" + value + "』";
        case "Toon": return "★ " + value + " ★";
        case "Pop": return "✿ " + value + " ✿";
        case "Glow": return "✨ " + value + " ✨";
        default: return value;
    }
}
function styledName(value, p) {
    return decorate(stylize(value, p.typeface), p.effect);
}
function stylePanel(p, baseName) {
    const preview = styledName(baseName, p);
    return new discord_js_1.EmbedBuilder()
        .setColor(colorOf(p))
        .setAuthor({ name: "Era Manager • Style My Name" })
        .setTitle("Name style preview")
        .setDescription("Preview for Era Manager in this server:\n\n# " + preview + "\n\n**Typeface:** " + p.typeface + "\n**Effect:** " + p.effect + "\n**Colors:** " + (p.custom_color ?? p.palette))
        .addFields({ name: "Color and effect note", value: "Discord applies the selected typeface and decoration to the bot's server nickname. The palette colors this preview panel; Discord does not provide a separate colored-name or glow setting for bot nicknames." })
        .setFooter({ text: "Only this server's Era Manager profile is affected." });
}
function styleComponents() {
    const typefaceMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:typeface").setPlaceholder("Choose a typeface")
        .addOptions(Object.keys(typefaces).map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const effectMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:effect").setPlaceholder("Choose an effect")
        .addOptions(effects.map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const paletteMenu = new discord_js_1.StringSelectMenuBuilder().setCustomId("era_style:palette").setPlaceholder("Choose colors")
        .addOptions(Object.keys(palettes).map((name) => new discord_js_1.StringSelectMenuOptionBuilder().setLabel(name).setValue(name)));
    const actions = new discord_js_1.ActionRowBuilder().addComponents(new discord_js_1.ButtonBuilder().setCustomId("era_style:preview").setLabel("Preview").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_style:apply").setLabel("Apply Style").setStyle(discord_js_1.ButtonStyle.Success), new discord_js_1.ButtonBuilder().setCustomId("era_style:custom").setLabel("Custom Color").setStyle(discord_js_1.ButtonStyle.Secondary), new discord_js_1.ButtonBuilder().setCustomId("era_style:surprise").setLabel("Surprise Me").setStyle(discord_js_1.ButtonStyle.Primary), new discord_js_1.ButtonBuilder().setCustomId("era_style:reset").setLabel("Reset").setStyle(discord_js_1.ButtonStyle.Danger));
    return [
        new discord_js_1.ActionRowBuilder().addComponents(typefaceMenu),
        new discord_js_1.ActionRowBuilder().addComponents(effectMenu),
        new discord_js_1.ActionRowBuilder().addComponents(paletteMenu),
        actions,
    ];
}
function makeModal(customId, title, label, placeholder, maxLength) {
    const result = new discord_js_1.ModalBuilder().setCustomId(customId).setTitle(title);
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
            const action = interaction.customId.split(":")[1];
            if (action === "avatar" || action === "banner") {
                await interaction.showModal(makeModal("era_modal:" + action, action === "avatar" ? "Set Server Avatar" : "Set Server Banner", "Discord image attachment URL", "Upload an image in chat and paste its Discord attachment link", 400));
                return;
            }
            if (action === "nickname") {
                await interaction.showModal(makeModal("era_modal:nickname", "Set Bot Nickname", "Nickname (1–32 characters)", "Era Manager", 32));
                return;
            }
            if (action === "bio") {
                const bioModal = new discord_js_1.ModalBuilder().setCustomId("era_modal:bio").setTitle("Set Server About Me");
                const input = new discord_js_1.TextInputBuilder().setCustomId("value").setLabel("Bot bio (up to 190 characters)")
                    .setStyle(discord_js_1.TextInputStyle.Paragraph).setRequired(false).setMaxLength(190)
                    .setPlaceholder("A short description of Era Manager in this server");
                bioModal.addComponents(new discord_js_1.ActionRowBuilder().addComponents(input));
                await interaction.showModal(bioModal);
                return;
            }
            if (action === "style") {
                const p = currentProfile();
                await interaction.reply({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents(), ephemeral: true });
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
                await editBotProfile(client, guildId, { avatar: null, banner: null, bio: null, nick: null });
                db_1.db.run("DELETE FROM customize_bot_profiles WHERE guild_id = ?", [guildId]);
                await interaction.reply({ embeds: [new discord_js_1.EmbedBuilder().setColor(0x2ECC71).setTitle("Profile reset").setDescription("Era Manager's avatar, banner, nickname and server bio were reset for this server.")], ephemeral: true });
                return;
            }
        }
        if (interaction.isStringSelectMenu() && interaction.customId.startsWith("era_style:")) {
            const field = interaction.customId.split(":")[1];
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
            await interaction.update({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents() });
            return;
        }
        if (interaction.isButton() && interaction.customId.startsWith("era_style:")) {
            const action = interaction.customId.split(":")[1];
            const p = currentProfile();
            const name = await getBaseName();
            if (action === "custom") {
                await interaction.showModal(makeModal("era_modal:color", "Custom Color", "Six-digit hex color", "#B57EDC", 7));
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
                await interaction.update({ embeds: [stylePanel(p, name)], components: styleComponents() });
                return;
            }
            if (action === "reset") {
                p.typeface = "Sakura";
                p.effect = "Solid";
                p.palette = "Lavender";
                p.custom_color = null;
                const restoredName = p.base_nickname ?? name;
                await editBotProfile(client, guildId, { nick: restoredName });
                p.base_nickname = restoredName;
                saveProfile(guildId, p);
                await interaction.update({ embeds: [stylePanel(p, restoredName)], components: styleComponents() });
                return;
            }
            if (action === "preview") {
                await interaction.update({ embeds: [stylePanel(p, name)], components: styleComponents() });
                return;
            }
            if (action === "apply") {
                const nextName = styledName(name, p);
                if (Array.from(nextName).length > 32) {
                    await sendError(interaction, "Nickname too long", "This typeface and effect exceed Discord's 32-character server nickname limit. Set a shorter nickname first.");
                    return;
                }
                await editBotProfile(client, guildId, { nick: nextName });
                if (!p.base_nickname)
                    p.base_nickname = name;
                saveProfile(guildId, p);
                await interaction.update({ embeds: [new discord_js_1.EmbedBuilder().setColor(colorOf(p)).setTitle("Style applied").setDescription("Era Manager's server nickname is now:\n\n# " + nextName).setFooter({ text: "Only this server's bot profile was changed." })], components: [] });
            }
        }
        if (interaction.isModalSubmit() && interaction.customId.startsWith("era_modal:")) {
            const action = interaction.customId.split(":")[1];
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
                await interaction.reply({ embeds: [stylePanel(p, await getBaseName())], components: styleComponents(), ephemeral: true });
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