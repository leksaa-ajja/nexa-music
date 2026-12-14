export type AccessType = "no_prefix" | "special";
export declare const ACCESS_DURATION_MS: number;
export interface AccessRecord {
    user_id: string;
    access_type: AccessType;
    expires_at: number;
    granted_at: number;
}
export declare function getAccess(userId: string, type: AccessType): AccessRecord | undefined;
export declare function claimAccess(userId: string, type: AccessType): {
    status: "active";
    record: AccessRecord;
} | {
    status: "claimed";
    record: AccessRecord;
};
export declare function formatExpiry(timestamp: number): string;
export declare function hasNoPrefixAccess(userId: string): boolean;
//# sourceMappingURL=access.d.ts.map