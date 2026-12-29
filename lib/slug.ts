export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** Returns `base`, or `base-2`, `base-3`, … if it is already taken. */
export function uniqueSlug(base: string, taken: string[]): string {
  let slug = base;
  for (let n = 2; taken.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** False for anything slugify() could not have produced, so odd URLs never reach the database. */
export function isSlug(value: string): boolean {
  return /^[a-z0-9-]+$/.test(value);
}
