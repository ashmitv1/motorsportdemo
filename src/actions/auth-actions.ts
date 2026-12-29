"use server";

import { redirect } from "next/navigation";
import { getAppMode } from "@/config/site";
import {
  clearDemoSessionCookie,
  setDemoSessionCookie,
  verifyDemoCredentials,
} from "@/lib/auth/demo-session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/schemas";

export interface AuthActionState {
  error?: string;
}

export async function loginAdminAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const rawEmail = String(formData.get("email") || "");
  const rawPassword = String(formData.get("password") || "");

  const parsed = loginSchema.safeParse({ email: rawEmail, password: rawPassword });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid login credentials." };
  }

  const { email, password } = parsed.data;
  const mode = getAppMode();

  if (mode === "demo") {
    const ok = verifyDemoCredentials(email, password);
    if (!ok) {
      return { error: "Invalid demo administrator credentials." };
    }
    await setDemoSessionCookie(email);
    redirect("/admin");
  }

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { error: "Invalid email or password." };
    }

    // Verify trusted admin_profiles role on the server
    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("role")
      .eq("user_id", data.user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      return { error: "This account does not have administrator privileges." };
    }
  } catch {
    return { error: "Authentication service unavailable. Please try again." };
  }

  redirect("/admin");
}

export async function logoutAdminAction(): Promise<void> {
  if (getAppMode() === "demo") {
    await clearDemoSessionCookie();
  } else {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // ignore sign-out transport errors
    }
  }
  redirect("/admin/login");
}
