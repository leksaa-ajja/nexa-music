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
import { ActionRowBuilder, ButtonBuilder, ContainerBuilder, StringSelectMenuBuilder, type InteractionReplyOptions, type InteractionUpdateOptions, type MessageActionRowComponentBuilder, type MessageEditOptions, type MessageReplyOptions, type Snowflake } from "discord.js";
import type { ExtendedTrack } from "../types/index.js";
export interface PanelOptions {
    eyebrow?: string;
    title: string;
    description?: string;
    lines?: string[];
    imageUrl?: string;
    subtle?: boolean;
}
export interface PanelMessageOptions {
    panel: PanelOptions;
    components?: ActionRowBuilder<MessageActionRowComponentBuilder>[];
    ephemeral?: boolean;
}
export interface PanelEditOptions {
    panel: PanelOptions;
    components?: ActionRowBuilder<MessageActionRowComponentBuilder>[];
}
export declare function formatTrackDuration(track: ExtendedTrack): string;
export declare function formatDuration(durationMs: number): string;
export declare function progressBar(currentMs: number, totalMs: number, size?: number): string;
export declare function truncate(value: string, maxLength: number): string;
export declare function buildPanel(options: PanelOptions): ContainerBuilder;
export declare function panelReply(options: PanelMessageOptions): InteractionReplyOptions;
export declare function panelEdit(options: PanelEditOptions): InteractionUpdateOptions & MessageEditOptions;
export declare function panelMessage(options: PanelMessageOptions): MessageReplyOptions;
export declare function buildCommandMenu(commandNames: string[], disabled?: boolean): ActionRowBuilder<StringSelectMenuBuilder>;
export declare function buildCategoryMenu(categoryNames: string[], disabled?: boolean): ActionRowBuilder<StringSelectMenuBuilder>;
export declare function buildTopggVoteButton(botId?: string): ActionRowBuilder<ButtonBuilder> | undefined;
export declare function isSendableChannel(channel: unknown): channel is {
    send: (options: object) => Promise<unknown>;
};
export declare function requesterName(track: ExtendedTrack): string;
export declare function voiceMention(channelId: Snowflake): string;
//# sourceMappingURL=discord.d.ts.map