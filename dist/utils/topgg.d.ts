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
import { Api } from "@top-gg/sdk";
import type { NexaClient } from "../types/index.js";
export declare function createTopggClient(): Api | undefined;
export declare function hasTopggVote(client: NexaClient, userId: string): Promise<boolean>;
export declare function postTopggStats(client: NexaClient): Promise<void>;
//# sourceMappingURL=topgg.d.ts.map