import { createServerSupabase } from "../supabase/server";

export async function requireStaff() {
  const supabase = await createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, reason: "unauthenticated" };
  const { data: roles } = await supabase
    .from("user_roles").select("roles(name)").eq("user_id", user.id);
  const names = (roles ?? []).map((r: any) => r.roles.name as string);
  if (!names.length) return { ok: false as const, reason: "not_staff" };
  return { ok: true as const, user, roles: names };
}

export async function requireRole(allowed: string[]) {
  const res = await requireStaff();
  if (!res.ok) return res;
  if (!res.roles.some((r: string) => allowed.includes(r)))
    return { ok: false as const, reason: "forbidden" };
  return res;
}