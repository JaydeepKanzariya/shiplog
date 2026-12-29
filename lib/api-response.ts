import { describeError } from "./errors";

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
  // Thrown by request.json() when the body is not valid JSON.
  if (error instanceof SyntaxError) return fail("INVALID_JSON", "Request body is not valid JSON", 400);
  const { code, message, status, details } = describeError(error);
  return fail(code, message, status, details);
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
