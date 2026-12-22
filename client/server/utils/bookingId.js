import crypto from "crypto";

export function generateBookingId() {
  const date = new Date();
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  return `HTS-${stamp}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}
