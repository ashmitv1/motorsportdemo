import { adminListDrivers, adminListEvents, adminListResults } from "@/lib/data/repository";
import { ResultsManager } from "@/components/admin/results-manager";

export const dynamic = "force-dynamic";

export default async function AdminResultsPage() {
  const [results, events, drivers] = await Promise.all([
    adminListResults(),
    adminListEvents(),
    adminListDrivers(),
  ]);
  return <ResultsManager initialResults={results} events={events} drivers={drivers} />;
}
