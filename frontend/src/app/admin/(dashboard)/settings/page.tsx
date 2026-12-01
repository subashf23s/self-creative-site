import { Suspense } from "react";
import { requireAdminSessionForRender } from "@/lib/auth";
import { getAdminSettings, listAdminPages } from "@/lib/cms-client";
import { SettingsEditorClient } from "./SettingsEditorClient";

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="animate-pulse text-sm text-ink-soft">
          Loading settings...
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}

async function AdminSettingsContent() {
  const session = await requireAdminSessionForRender();
  const [settings, pages] = await Promise.all([
    getAdminSettings(session.accessToken),
    listAdminPages(session.accessToken),
  ]);

  return <SettingsEditorClient initialSettings={settings} pages={pages} />;
}
