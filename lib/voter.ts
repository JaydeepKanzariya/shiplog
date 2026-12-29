import { cookies } from "next/headers";

const COOKIE = "voterId";
const ONE_YEAR = 60 * 60 * 24 * 365;

/** Read-only, safe in pages. Returns null for a visitor who has never voted. */
export async function getVoterId(): Promise<string | null> {
  return (await cookies()).get(COOKIE)?.value ?? null;
}

/** Sets the cookie if needed. Call only from Server Actions. */
export async function getOrCreateVoterId(): Promise<string> {
  const store = await cookies();
  const existing = store.get(COOKIE)?.value;
  if (existing) return existing;

  const id = crypto.randomUUID();
  store.set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR,
    path: "/",
  });
  return id;
}
