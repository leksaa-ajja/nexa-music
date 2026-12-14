/**
 * Era ! temporary access grants.
 * Claims are stored per user and benefit, with independent expiry timestamps.
 */
import { db } from "@/storage/db";

export type AccessType = "no_prefix" | "special";
export const ACCESS_DURATION_MS = 21 * 24 * 60 * 60 * 1000;

export interface AccessRecord {
  user_id: string;
  access_type: AccessType;
  expires_at: number;
  granted_at: number;
}

export function getAccess(userId: string, type: AccessType): AccessRecord | undefined {
  const record = db.get<AccessRecord>(
    "SELECT user_id, access_type, expires_at, granted_at FROM user_access WHERE user_id = ? AND access_type = ?",
    [userId, type],
  );
  if (record && record.expires_at <= Date.now()) {
    db.run("DELETE FROM user_access WHERE user_id = ? AND access_type = ?", [userId, type]);
    return undefined;
  }
  return record;
}

export function claimAccess(userId: string, type: AccessType): { status: "active"; record: AccessRecord } | { status: "claimed"; record: AccessRecord } {
  const existing = getAccess(userId, type);
  if (existing) return { status: "active", record: existing };
  const now = Date.now();
  const record: AccessRecord = {
    user_id: userId,
    access_type: type,
    expires_at: now + ACCESS_DURATION_MS,
    granted_at: now,
  };
  // Never overwrite an existing claim: a user must wait until its
  // current benefit expires before claiming that same benefit again.
  const inserted = db.run(
    "INSERT OR IGNORE INTO user_access (user_id, access_type, expires_at, granted_at) VALUES (?, ?, ?, ?)",
    [userId, type, record.expires_at, record.granted_at],
  );

  // Use SQLite's affected-row count instead of comparing timestamps.
  // Two button clicks can happen in the same millisecond; only the request
  // that actually inserted the row may report a successful claim.
  if (inserted === 0) {
    const active = getAccess(userId, type);
    if (active) return { status: "active", record: active };
    throw new Error("Claim already exists but could not be read");
  }

  const saved = db.get<AccessRecord>(
    "SELECT user_id, access_type, expires_at, granted_at FROM user_access WHERE user_id = ? AND access_type = ?",
    [userId, type],
  );
  if (!saved) throw new Error("Could not save access claim");
  return { status: "claimed", record: saved };
}

export function formatExpiry(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "UTC", timeZoneName: "short",
  });
}

export function hasNoPrefixAccess(userId: string): boolean {
  return Boolean(getAccess(userId, "no_prefix"));
}
