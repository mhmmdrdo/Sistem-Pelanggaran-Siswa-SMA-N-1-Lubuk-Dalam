"use server";

export async function verifyAdmin(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return "unconfigured";
  return password === expected ? "accepted" : "denied";
}
