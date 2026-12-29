import { getAppMode } from "@/config/site";
import { getContactSettings } from "@/lib/data/repository";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const contact = await getContactSettings();
  const isDemo = getAppMode() === "demo";

  return (
    <div className="flex min-h-screen flex-col bg-[#080808]">
      <Navbar organizationName={contact.organization_name} isDemo={isDemo} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer contact={contact} isDemo={isDemo} />
    </div>
  );
}
