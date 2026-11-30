import { requireAdminSession } from "@/lib/auth";
import { listAdminSubmissions } from "@/lib/cms-client";

export default async function AdminSubmissionsPage() {
  const session = await requireAdminSession();
  const submissions = await listAdminSubmissions(session.accessToken);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Contact Inbox</h1>
        <p className="mt-1 text-sm text-slate-500">
          Messages submitted by visitors through the public Contact page.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No contact form submissions yet.
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-slate-950">
                    {item.subject}
                  </h2>
                  <p className="text-xs text-slate-500">
                    From <span className="font-medium text-slate-800">{item.name}</span>{" "}
                    ({item.email})
                    {item.company ? ` · ${item.company}` : ""}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                {item.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
