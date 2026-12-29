import { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { ConflictError, NotFoundError, ValidationError } from "./errors";

export function ok<T>(data: T, message?: string, status = 200) {
  return Response.json({ success: true, data, message }, { status });
}

export function created<T>(data: T, message?: string) {
  return ok(data, message, 201);
}

export function fail(code: string, message: string, status: number, details?: unknown) {
  return Response.json({ success: false, error: { code, message, details } }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const details = error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    return fail("VALIDATION_ERROR", "Invalid input", 400, details);
  }
  // Thrown by request.json() when the body is not valid JSON.
  if (error instanceof SyntaxError) return fail("INVALID_JSON", "Request body is not valid JSON", 400);
  if (error instanceof ValidationError) return fail("VALIDATION_ERROR", error.message, 400);
  if (error instanceof NotFoundError) return fail("NOT_FOUND", error.message, 404);
  if (error instanceof ConflictError) return fail("CONFLICT", error.message, 409);
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return fail("CONFLICT", "That record already exists", 409);
    if (error.code === "P2025") return fail("NOT_FOUND", "Record not found", 404);
    // Postgres 22021: text it cannot store, such as a null character.
    if (error.message.includes("22021")) return fail("VALIDATION_ERROR", "Input contains invalid characters", 400);
  }
  console.error(error);
  return fail("INTERNAL_ERROR", "Something went wrong", 500);
}

/** Lets any website call the response's endpoint (used by the widget feed). */
export function withCors(response: Response) {
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type");
  return response;
}

/** Wraps a route handler so every thrown error becomes the standard error response. */
export function route<Context>(handler: (request: Request, context: Context) => Promise<Response>) {
  return async (request: Request, context: Context) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return handleApiError(error);
    }
  };
}

/** Query string as an object, ignoring empty values such as `?status=`. */
export function queryParams(request: Request) {
  const entries = [...new URL(request.url).searchParams].filter(([, value]) => value !== "");
  return Object.fromEntries(entries);
}
