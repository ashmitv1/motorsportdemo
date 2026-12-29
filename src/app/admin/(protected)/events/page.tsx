import { adminListEvents } from "@/lib/data/repository";
import { EventsManager } from "@/components/admin/events-manager";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const events = await adminListEvents();
  return <EventsManager initialEvents={events} />;
}
