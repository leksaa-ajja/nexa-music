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
type SqlParams = readonly unknown[];
interface SqliteAdapter {
    exec(sql: string): void;
    get<T>(sql: string, params?: SqlParams): T | undefined;
    all<T>(sql: string, params?: SqlParams): T[];
    run(sql: string, params?: SqlParams): number;
}
export declare const db: SqliteAdapter;
export {};
//# sourceMappingURL=db.d.ts.map