import { ZodError } from "zod";
import { Prisma } from "@/generated/prisma/client";

export class NotFoundError extends Error {
  name = "NotFoundError";
}

export class ConflictError extends Error {
  name = "ConflictError";
}

export class ValidationError extends Error {
  name = "ValidationError";
}

export type ErrorInfo = {
  code: string;
  message: string;
  status: number;
  details?: { field: string; message: string }[];
};

/** Turns any thrown error into something safe to show. API routes and Server Actions both use it. */
export function describeError(error: unknown): ErrorInfo {
  if (error instanceof ZodError) {
    const details = error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
    return { code: "VALIDATION_ERROR", message: "Invalid input", status: 400, details };
  }
  if (error instanceof ValidationError) return { code: "VALIDATION_ERROR", message: error.message, status: 400 };
  if (error instanceof NotFoundError) return { code: "NOT_FOUND", message: error.message, status: 404 };
  if (error instanceof ConflictError) return { code: "CONFLICT", message: error.message, status: 409 };
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return { code: "CONFLICT", message: "That record already exists", status: 409 };
    if (error.code === "P2025") return { code: "NOT_FOUND", message: "Record not found", status: 404 };
    // Postgres 22021: text it cannot store, such as a null character.
    if (error.message.includes("22021")) {
      return { code: "VALIDATION_ERROR", message: "Input contains invalid characters", status: 400 };
    }
  }
  console.error(error);
  return { code: "INTERNAL_ERROR", message: "Something went wrong", status: 500 };
}
