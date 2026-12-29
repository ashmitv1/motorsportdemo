"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { loginAdminAction, type AuthActionState } from "@/actions/auth-actions";
import { Button } from "@/components/ui/button";

const initialState: AuthActionState = {};

export function LoginForm({
  mode,
  demoEmailHint,
}: {
  mode: "demo" | "production";
  demoEmailHint?: string;
}) {
  const [state, formAction, pending] = useActionState(loginAdminAction, initialState);

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-[#E10600]/50 bg-[#E10600]/10 p-3.5 text-sm text-[#FFB3B0]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      ) : null}

      <div>
        <label
          htmlFor="admin-email"
          className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
        >
          Administrator Email
        </label>
        <input
          id="admin-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          defaultValue={mode === "demo" ? demoEmailHint : ""}
          placeholder="admin@domain.com"
          className="w-full border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="mb-2 block text-[11px] font-bold uppercase tracking-[0.18em] text-[#D4D4D8]"
        >
          Password
        </label>
        <input
          id="admin-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          placeholder="••••••••••••"
          className="w-full border border-[#262626] bg-[#080808] px-4 py-3 text-sm text-[#F5F5F5] focus:border-[#E10600] focus:outline-none"
        />
      </div>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Signing In...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" aria-hidden="true" />
            Sign In to CMS
          </>
        )}
      </Button>
    </form>
  );
}
