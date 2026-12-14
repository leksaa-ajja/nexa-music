"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ACCESS_DURATION_MS = void 0;
exports.getAccess = getAccess;
exports.claimAccess = claimAccess;
exports.formatExpiry = formatExpiry;
exports.hasNoPrefixAccess = hasNoPrefixAccess;
/**
 * Era ! temporary access grants.
 * Claims are stored per user and benefit, with independent expiry timestamps.
 */
const db_1 = require("../storage/db.js");
exports.ACCESS_DURATION_MS = 21 * 24 * 60 * 60 * 1000;
function getAccess(userId, type) {
    const record = db_1.db.get("SELECT user_id, access_type, expires_at, granted_at FROM user_access WHERE user_id = ? AND access_type = ?", [userId, type]);
    if (record && record.expires_at <= Date.now()) {
        db_1.db.run("DELETE FROM user_access WHERE user_id = ? AND access_type = ?", [userId, type]);
        return undefined;
    }
    return record;
}
function claimAccess(userId, type) {
    const existing = getAccess(userId, type);
    if (existing)
        return { status: "active", record: existing };
    const now = Date.now();
    const record = {
        user_id: userId,
        access_type: type,
        expires_at: now + exports.ACCESS_DURATION_MS,
        granted_at: now,
    };
    // Never overwrite an existing claim: a user must wait until its
    // current benefit expires before claiming that same benefit again.
    const inserted = db_1.db.run("INSERT OR IGNORE INTO user_access (user_id, access_type, expires_at, granted_at) VALUES (?, ?, ?, ?)", [userId, type, record.expires_at, record.granted_at]);
    // Use SQLite's affected-row count instead of comparing timestamps.
    // Two button clicks can happen in the same millisecond; only the request
    // that actually inserted the row may report a successful claim.
    if (inserted === 0) {
        const active = getAccess(userId, type);
        if (active)
            return { status: "active", record: active };
        throw new Error("Claim already exists but could not be read");
    }
    const saved = db_1.db.get("SELECT user_id, access_type, expires_at, granted_at FROM user_access WHERE user_id = ? AND access_type = ?", [userId, type]);
    if (!saved)
        throw new Error("Could not save access claim");
    return { status: "claimed", record: saved };
}
function formatExpiry(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleString("en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
        hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short",
    });
}
function hasNoPrefixAccess(userId) {
    return Boolean(getAccess(userId, "no_prefix"));
}
//# sourceMappingURL=access.js.map