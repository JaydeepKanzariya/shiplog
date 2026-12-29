import { z } from "zod";
import { FEEDBACK_STATUSES, POST_STATUSES, POST_TYPES } from "./constants";

const text = (label: string, max: number) =>
  z
    .string({ error: `${label} is required` })
    // Forms send line breaks as \r\n, but a textarea's maxLength counts them as one character.
    .overwrite((value) => value.replace(/\r\n/g, "\n"))
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be ${max} characters or fewer`);

/** Empty form fields arrive as "", which is stored as null. */
const optionalText = <T extends z.ZodType<string, string>>(schema: T) =>
  z.preprocess(
    (value) => (typeof value === "string" && value.trim() === "" ? null : value),
    schema.nullable(),
  );

export const productSchema = z.object({
  name: text("Name", 60),
  description: text("Description", 300),
  websiteUrl: optionalText(
    z.url({ protocol: /^https?$/, error: "Enter a valid http(s) URL" }).max(200, "Website must be 200 characters or fewer"),
  ).optional(),
});

// No defaults here: a default would silently overwrite fields on PATCH.
const postFields = z.object({
  title: text("Title", 120),
  summary: text("Summary", 200),
  content: text("Content", 20000),
  type: z.enum(POST_TYPES),
  version: optionalText(z.string().trim().max(30)).optional(),
  status: z.enum(POST_STATUSES),
});

/** POST: new post. Status defaults to DRAFT. */
export const postSchema = postFields.extend({
  productId: text("Product", 40),
  status: z.enum(POST_STATUSES).default("DRAFT"),
});

/** PUT: every editable field is required. */
export const postReplaceSchema = postFields;

/** PATCH: any subset, but not empty. */
export const postPatchSchema = postFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Send at least one field to update");

export const feedbackSchema = z.object({
  productId: text("Product", 40),
  title: text("Title", 120),
  description: text("Description", 2000),
  authorName: text("Your name", 60),
});

export const feedbackStatusSchema = z.object({ status: z.enum(FEEDBACK_STATUSES) });

export const postQuerySchema = z.object({
  product: z.string().optional(),
  type: z.enum(POST_TYPES).optional(),
  status: z.enum([...POST_STATUSES, "all"]).optional(),
  q: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const feedbackQuerySchema = z.object({
  product: z.string().optional(),
  status: z.enum(FEEDBACK_STATUSES).optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
export type PostInput = z.infer<typeof postSchema>;
export type PostReplaceInput = z.infer<typeof postReplaceSchema>;
export type PostPatchInput = z.infer<typeof postPatchSchema>;
export type FeedbackInput = z.infer<typeof feedbackSchema>;
export type PostQuery = z.infer<typeof postQuerySchema>;
export type FeedbackQuery = z.infer<typeof feedbackQuerySchema>;

/** Dashboard URLs are typed by hand, so a bad filter is ignored instead of failing the page. */
const search = z
  .string()
  .transform((value) => value.replaceAll("\0", "").trim()) // Postgres can't store a null character
  .pipe(z.string().max(100))
  .optional()
  .catch(undefined);

const slugFilter = z.string().regex(/^[a-z0-9-]+$/).optional().catch(undefined);

export const postFilterSchema = z.object({
  q: search,
  product: slugFilter,
  status: z.enum(POST_STATUSES).optional().catch(undefined),
  type: z.enum(POST_TYPES).optional().catch(undefined),
});

export const feedbackFilterSchema = z.object({
  product: slugFilter,
  status: z.enum(FEEDBACK_STATUSES).optional().catch(undefined),
});

/** Record ids are cuids: letters and digits only. */
export const idSchema = z.string().regex(/^[a-z0-9]{1,40}$/i, "Unknown id");
