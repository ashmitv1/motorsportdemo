import { adminListDrivers } from "@/lib/data/repository";
import { DriversManager } from "@/components/admin/drivers-manager";

export const dynamic = "force-dynamic";

export default async function AdminDriversPage() {
  const drivers = await adminListDrivers();
  return <DriversManager initialDrivers={drivers} />;
}
