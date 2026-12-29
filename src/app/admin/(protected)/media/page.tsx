import { adminListMedia } from "@/lib/data/repository";
import { MediaManager } from "@/components/admin/media-manager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const media = await adminListMedia();
  return <MediaManager initialMedia={media} />;
}
