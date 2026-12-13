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
export interface Stay247Settings {
    guildId: string;
    enabled: boolean;
    voiceChannelId?: string;
    textChannelId?: string;
}
export declare function is247Enabled(guildId: string): boolean;
export declare function getEnabled247Guilds(): Stay247Settings[];
export declare function set247Enabled(guildId: string, enabled: boolean, voiceChannelId?: string, textChannelId?: string): void;
//# sourceMappingURL=guildSettings.d.ts.map