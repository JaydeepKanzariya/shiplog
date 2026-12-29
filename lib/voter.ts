import { cookies } from "next/headers";
import { z } from "zod";

const COOKIE = "voterId";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Read-only, safe in pages. Returns null for a visitor who has never voted. */
export async function getVoterId(): Promise<string | null> {
  // Visitors can edit their cookies, so anything but an id we made is ignored.
  return z.uuid().safeParse((await cookies()).get(COOKIE)?.value).data ?? null;
}

/** Sets the cookie if needed. Call only from Server Actions. */
export async function getOrCreateVoterId(): Promise<string> {
  const existing = await getVoterId();
  if (existing) return existing;

  const id = crypto.randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return id;
}
