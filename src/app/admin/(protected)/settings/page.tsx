import { getAppMode } from "@/config/site";
import { getAboutContent, getContactSettings } from "@/lib/data/repository";
import { SettingsManager } from "@/components/admin/settings-manager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [contact, about] = await Promise.all([getContactSettings(), getAboutContent()]);
  return (
    <SettingsManager
      initialContact={contact}
      initialAbout={about}
      isDemo={getAppMode() === "demo"}
    />
  );
}
