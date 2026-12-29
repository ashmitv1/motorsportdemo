import { getAppMode } from "@/config/site";
import { getDemoAdminSession } from "@/lib/auth/demo-session";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthenticatedAdmin {
  userId: string;
  email: string;
  displayName: string;
  role: "admin";
  mode: "demo" | "production";
}

export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  const mode = getAppMode();

  if (mode === "demo") {
    const session = await getDemoAdminSession();
    if (!session) return null;
    return {
      userId: session.sub,
      email: session.email,
      displayName: session.displayName,
      role: "admin",
      mode: "demo",
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("user_id, role, display_name")
      .eq("user_id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "admin") return null;

    return {
      userId: profile.user_id,
      email: user.email || "",
      displayName: profile.display_name || "Administrator",
      role: "admin",
      mode: "production",
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    throw new Error("UNAUTHORIZED_ADMIN");
  }
  return admin;
}
