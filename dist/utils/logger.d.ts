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
export type LogLevel = "info" | "success" | "warn" | "error" | "debug";
export declare function log(level: LogLevel, scope: string, message: string, extra?: unknown): void;
export declare function printBanner(): void;
//# sourceMappingURL=logger.d.ts.map