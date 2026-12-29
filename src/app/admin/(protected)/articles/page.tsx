import { adminListArticles } from "@/lib/data/repository";
import { ArticlesManager } from "@/components/admin/articles-manager";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const articles = await adminListArticles();
  return <ArticlesManager initialArticles={articles} />;
}
