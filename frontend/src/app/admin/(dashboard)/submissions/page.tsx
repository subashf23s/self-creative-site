import { Suspense } from "react";
import { requireAdminSessionForRender } from "@/lib/auth";
import { listAdminSubmissions } from "@/lib/cms-client";

export default function AdminSubmissionsPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-sm text-ink-soft">
          Loading messages...
        </div>
      }
    >
      <AdminSubmissionsContent />
    </Suspense>
  );
}

async function AdminSubmissionsContent() {
  const session = await requireAdminSessionForRender();
  const submissions = await listAdminSubmissions(session.accessToken);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-soft">
          Workspace / Messages
        </p>
        <h1 className="font-display text-4xl leading-none tracking-tight text-ink sm:text-5xl">
          Contact inbox
        </h1>
        <p className="mt-3 text-sm text-ink-soft">
          Messages submitted by visitors through the public Contact page.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-[1.4rem] border border-dashed border-line bg-paper-light p-12 text-center text-sm text-ink-soft">
          No contact form submissions yet.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((item) => (
            <div
              key={item.id}
              className="rounded-[1.4rem] border border-line bg-paper-light p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-2xl text-ink">
                    {item.subject}
                  </h2>
                  <p className="mt-1 text-xs text-ink-soft">
                    From <span className="font-medium text-ink">{item.name}</span>{" "}
                    ({item.email})
                    {item.company ? ` · ${item.company}` : ""}
                  </p>
                </div>
                <span className="text-[10px] font-medium uppercase tracking-wide text-ink-soft">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-ink-soft">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
