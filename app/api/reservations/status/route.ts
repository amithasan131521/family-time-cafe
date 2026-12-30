import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../../lib/supabase/admin";
import { createServerSupabase } from "../../../../lib/supabase/server";

const Body = z.object({
  id: z.number().int().positive(),
  status: z.enum(["pending", "confirmed", "cancelled", "seated"]),
});

export async function POST(req: NextRequest) {
  const userClient = await createServerSupabase();
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { data: roles } = await userClient
    .from("user_roles").select("roles(name)").eq("user_id", user.id);
  const names = (roles ?? []).map((r: any) => r.roles.name as string);
  if (!names.some(n => ["super_admin", "manager", "cashier"].includes(n)))
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const p = Body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const admin = createAdminSupabase();
  const { error } = await admin.from("reservations")
    .update({ status: p.data.status }).eq("id", p.data.id);
  if (error) return NextResponse.json({ error: "update failed" }, { status: 500 });

  return NextResponse.json({ ok: true });
}