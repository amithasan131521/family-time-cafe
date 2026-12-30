import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../../lib/supabase/admin";
import { createServerSupabase } from "../../../../lib/supabase/server";

const Body = z.object({
  payment_id: z.number().int().positive(),
  approve: z.boolean(),
});

export async function POST(req: NextRequest) {
  // 1) auth check - must be logged in staff
  const userClient = await createServerSupabase();
  const { data: { user } } = await userClient.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthenticated" }, { status: 401 });

  const { data: roles } = await userClient
    .from("user_roles").select("roles(name)").eq("user_id", user.id);
  const names = (roles ?? []).map((r: any) => r.roles.name as string);
  if (!names.some(n => ["super_admin", "manager", "cashier"].includes(n)))
    return NextResponse.json({ error: "forbidden" }, { status: 403 });

  // 2) validate body
  const p = Body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const admin = createAdminSupabase();

  // 3) check payment exists & pending
  const { data: payment } = await admin
    .from("payments").select("id,order_id,status").eq("id", p.data.payment_id).maybeSingle();
  if (!payment) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (payment.status !== "pending")
    return NextResponse.json({ error: "already processed" }, { status: 409 });

  // 4) approve or reject
  if (p.data.approve) {
    await admin.from("payments").update({
      status: "verified", verified_by: user.id, verified_at: new Date().toISOString(),
    }).eq("id", payment.id);
    await admin.from("orders").update({ status: "confirmed" }).eq("id", payment.order_id);
  } else {
    await admin.from("payments").update({ status: "rejected" }).eq("id", payment.id);
  }

  // 5) audit log
  await admin.from("audit_logs").insert({
    actor_id: user.id,
    action: p.data.approve ? "payment_verified" : "payment_rejected",
    entity_type: "payment", entity_id: String(payment.id),
    after: { approve: p.data.approve },
  });

  return NextResponse.json({ ok: true });
}