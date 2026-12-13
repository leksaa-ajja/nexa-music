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
interface PlaylistEntry {
    title: string;
    uri: string;
    author: string;
}
interface PlaylistRecord {
    ownerId: string;
    createdAt: string;
    tracks: PlaylistEntry[];
}
export declare function createPlaylist(ownerId: string, name: string): PlaylistRecord;
export declare function getPlaylist(ownerId: string, name: string): PlaylistRecord | undefined;
export declare function listPlaylists(ownerId: string): string[];
export declare function addTrackToPlaylist(ownerId: string, name: string, track: PlaylistEntry): PlaylistRecord;
export declare function removeTrackFromPlaylist(ownerId: string, name: string, position: number): PlaylistRecord;
export declare function deletePlaylist(ownerId: string, name: string): void;
export {};
//# sourceMappingURL=playlists.d.ts.map