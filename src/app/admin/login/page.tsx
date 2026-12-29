import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAppMode } from "@/config/site";
import { getAuthenticatedAdmin } from "@/lib/auth/require-admin";
import { getDemoAdminCredentials } from "@/lib/auth/demo-session";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const existing = await getAuthenticatedAdmin();
  if (existing) redirect("/admin");

  const mode = getAppMode();
  const demoHint = mode === "demo" ? getDemoAdminCredentials().email : undefined;

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-[#080808] px-5 py-16">
      <div className="bg-telemetry-grid pointer-events-none absolute inset-0 opacity-30" />
      <div className="relative z-10 w-full max-w-md border border-[#262626] bg-[#121212] p-8 sm:p-10">
        <div className="mb-8">
          <div className="mb-4 inline-flex items-center gap-2 border border-[#E10600]/40 bg-[#E10600]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF8A86]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {mode === "demo" ? "Demo Mode Auth" : "Protected CMS"}
          </div>
          <h1 className="font-display text-4xl font-extrabold uppercase tracking-tight text-[#F5F5F5]">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Authorised administrators only. Public account registration is disabled.
          </p>
        </div>

        <LoginForm mode={mode} demoEmailHint={demoHint} />

        {mode === "demo" ? (
          <div className="mt-6 border border-[#262626] bg-[#080808] p-4 text-xs leading-relaxed text-[#A1A1AA]">
            <p className="font-bold uppercase tracking-[0.16em] text-amber-300">
              Local Demo Environment
            </p>
            <p className="mt-1.5">
              Email is pre-filled from <code className="text-[#F5F5F5]">DEMO_ADMIN_EMAIL</code>.
              Enter your configured <code className="text-[#F5F5F5]">DEMO_ADMIN_PASSWORD</code>{" "}
              (see local <code className="text-[#F5F5F5]">README.md</code>). Never deploy demo
              mode publicly.
            </p>
          </div>
        ) : null}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#A1A1AA] hover:text-[#F5F5F5]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Return to Website
          </Link>
        </div>
      </div>
    </main>
  );
}
