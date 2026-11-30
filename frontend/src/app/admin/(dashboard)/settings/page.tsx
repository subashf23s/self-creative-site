import { requireAdminSession } from "@/lib/auth";
import { getAdminSettings, listAdminPages } from "@/lib/cms-client";
import { SettingsEditorClient } from "./SettingsEditorClient";

export default async function AdminSettingsPage() {
  const session = await requireAdminSession();
  const [settings, pages] = await Promise.all([
    getAdminSettings(session.accessToken),
    listAdminPages(session.accessToken),
  ]);

  return <SettingsEditorClient initialSettings={settings} pages={pages} />;
}
