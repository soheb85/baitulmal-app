import { createHash, randomBytes } from "crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongoose";
import { getSettings } from "@/lib/settings";
import Session from "@/models/Session";
import User from "@/models/User";
import { SESSION_COOKIE } from "@/constants/session";

// This file must NOT have "use server": everything exported from such a file
// can be called from the browser.

const SESSION_SECONDS = 60 * 60 * 6; // 6 hours

const ROLE_RANK = { USER: 1, ADMIN: 2, SUPER_ADMIN: 3 } as const;
export type Role = keyof typeof ROLE_RANK;

export const NOT_ALLOWED = "You are not authorized to do this. Please log in with an account that has access.";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  await connectDB();
  const token = randomBytes(32).toString("hex");
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000),
  });

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  store.delete(SESSION_COOKIE);
  if (token) {
    await connectDB();
    await Session.deleteOne({ tokenHash: hashToken(token) });
  }
}

// Reads the user fresh from the database, so role changes, revoked approval and
// deleted accounts take effect immediately. cache() avoids repeat lookups in one render.
export const readSession = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  await connectDB();
  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() },
  }).lean();
  if (!session) return null;

  const user = await User.findById(session.userId)
    .select("name username role isApproved hasCollectionAccess canSubmitCollection canApproveCollection")
    .lean();
  if (!user || !user.isApproved) return null;

  // Maintenance mode locks out everyone except super admins
  if (user.role !== "SUPER_ADMIN" && (await getSettings()).maintenanceMode) return null;

  return {
    id: String(user._id),
    name: user.name as string,
    role: user.role as Role,
    username: user.username as string,
    hasCollectionAccess: Boolean(user.hasCollectionAccess),
    canSubmitCollection: Boolean(user.canSubmitCollection),
    canApproveCollection: Boolean(user.canApproveCollection),
  };
});

// True when the logged-in user has at least the given role. Call this first in every
// server action that is not meant for the public.
export async function hasRole(minimum: Role) {
  const session = await readSession();
  return Boolean(session && ROLE_RANK[session.role] >= ROLE_RANK[minimum]);
}
