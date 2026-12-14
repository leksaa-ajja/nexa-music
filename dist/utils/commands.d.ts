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
import type { Message } from "discord.js";
import type { ExtendedPlayer, NexaClient, PrefixCommand } from "../types/index.js";
export declare function getPrefixCommand(client: NexaClient, input: string): PrefixCommand | undefined;
export declare function getPlayer(client: NexaClient, guildId: string | null): ExtendedPlayer | undefined;
export declare function hasActivePlayerSession(client: NexaClient, guildId: string | null): boolean;
export declare function getActivePlayer(client: NexaClient, guildId: string | null): ExtendedPlayer | undefined;
export declare function hasCurrentTrack(player: ExtendedPlayer | undefined): player is ExtendedPlayer & {
    current: NonNullable<ExtendedPlayer["current"]>;
};
export declare function ensurePlayerConnection(client: NexaClient, guildId: string, voiceChannelId: string, textChannelId: string): Promise<ExtendedPlayer>;
export declare function ensureMessageContent(message: Message, prefix: string, noPrefixEnabled?: boolean): string[] | null;
//# sourceMappingURL=commands.d.ts.map