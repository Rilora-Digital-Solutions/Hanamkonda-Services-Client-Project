export function cleanText(value) {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim();
}
