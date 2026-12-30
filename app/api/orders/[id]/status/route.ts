import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../../../lib/supabase/admin";
import { createServerSupabase } from "../../../../../lib/supabase/server";

const Body = z.object({
  status: z.enum([
    "draft", "awaiting_payment", "payment_verified", "confirmed",
    "preparing", "ready", "served", "completed", "cancelled", "refunded",
  ]),
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const userClient = await createServerSupabase();
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { data: roles } = await userClient
    .from("user_roles").select("roles(name)").eq("user_id", user.id);
  const names = (roles ?? []).map((r: any) => r.roles.name as string);
  if (!names.some(n => ["super_admin", "manager", "cashier", "kitchen"].includes(n)))
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const p = Body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const admin = createAdminSupabase();
  const { data: before } = await admin.from("orders").select("status").eq("id", params.id).maybeSingle();
  if (!before) return NextResponse.json({ error: "not found" }, { status: 404 });

  await admin.from("orders").update({ status: p.data.status, updated_at: new Date().toISOString() })
    .eq("id", params.id);
  await admin.from("audit_logs").insert({
    actor_id: user.id, action: "order_status_changed",
    entity_type: "order", entity_id: params.id,
    before: { status: before.status }, after: { status: p.data.status },
  });

  return NextResponse.json({ ok: true });
}