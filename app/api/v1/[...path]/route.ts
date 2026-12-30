import { fail } from "@/lib/api-response";

/** Any path under /api/v1 that no other route handles. */
const notFound = () => fail("NOT_FOUND", "No such endpoint", 404);

export { notFound as DELETE, notFound as GET, notFound as PATCH, notFound as POST, notFound as PUT };
