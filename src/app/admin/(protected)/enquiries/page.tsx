import { adminListEnquiries } from "@/lib/data/repository";
import { EnquiriesManager } from "@/components/admin/enquiries-manager";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  const enquiries = await adminListEnquiries();
  return <EnquiriesManager initialEnquiries={enquiries} initialType={sp.type || "all"} />;
}
