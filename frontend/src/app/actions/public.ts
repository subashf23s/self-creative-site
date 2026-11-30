"use server";

import { updateTag } from "next/cache";
import { submitPublicContact } from "@/lib/cms-client";

export async function submitContactAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const company = String(formData.get("company") ?? "").trim();
  const subject = String(formData.get("subject") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (!name || !email || !subject || !message) {
    return { ok: false, error: "Please fill in all required fields." };
  }

  await submitPublicContact({
    name,
    email,
    company: company || undefined,
    subject,
    message,
  });

  updateTag("admin-submissions");
  return { ok: true };
}
