const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC", // the same on server and browser, so hydration matches
});

export function formatDate(value: Date | string) {
  return dateFormat.format(new Date(value));
}
