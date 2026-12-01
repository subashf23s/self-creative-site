"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { submitContactAction } from "@/app/actions/public";
import type { ContactFormSection as ContactFormSectionType } from "@/types/cms";

export function ContactFormSection({
  section,
  accentColor,
}: {
  section: ContactFormSectionType;
  accentColor: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    setStatus("idle");
    setErrorMsg("");

    startTransition(async () => {
      try {
        const res = await submitContactAction(formData);
        if (res.ok) {
          setStatus("success");
          form.reset();
        } else {
          setStatus("error");
          setErrorMsg(res.error ?? "Unable to submit message.");
        }
      } catch {
        setStatus("error");
        setErrorMsg("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <section className="bg-paper py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="space-y-6 lg:col-span-2">
            <h2 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
              {section.heading}
            </h2>
            <p className="text-base leading-7 text-ink-soft">
              {section.subheading}
            </p>
            <div className="space-y-4 border-t border-line pt-5 text-sm text-ink">
              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accentColor }} />
                <span>{section.email}</span>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accentColor }} />
                <span>{section.phone}</span>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accentColor }} />
                <span>{section.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: accentColor }} />
                <span>{section.hours}</span>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-line bg-paper-light p-6 shadow-[0_20px_60px_-40px_rgba(23,50,52,0.4)] sm:p-8 lg:col-span-3">
            {status === "success" ? (
              <div className="flex flex-col items-center py-10 text-center">
                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                <h3 className="mt-4 font-display text-3xl text-ink">
                  Message received
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
                  Thank you for reaching out. Your inquiry has been saved and our team will reply shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setStatus("idle")}
                  className="mt-6 rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-ink hover:bg-paper"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {status === "error" && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {errorMsg}
                  </div>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
                    >
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      required
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                      placeholder="Jane Doe"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
                    >
                      Work Email *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                      placeholder="jane@company.com"
                    />
                  </div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-company"
                      className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
                    >
                      Company
                    </label>
                    <input
                      id="contact-company"
                      name="company"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                      placeholder="Acme Inc."
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
                    >
                      Subject *
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      required
                      className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                      placeholder="Project inquiry"
                    />
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wide text-ink-soft"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
                    placeholder="Tell us about your project, goals, and timeline..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold text-white shadow-sm transition-transform hover:-translate-y-0.5 disabled:opacity-60"
                  style={{ backgroundColor: accentColor }}
                >
                  {isPending ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
