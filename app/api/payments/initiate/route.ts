import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../../lib/supabase/admin";

const Body = z.object({
  order_id: z.number().int().positive(),
  method: z.enum(["bkash", "nagad", "bank_transfer", "cash_counter", "card"]),
  provider_txn_id: z.string().max(120).optional(),
});

export async function POST(req: NextRequest) {
  const p = Body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const supabase = createAdminSupabase();
  const { data: order } = await supabase
    .from("orders")
    .select("total_bdt,status")
    .eq("id", p.data.order_id)
    .maybeSingle();

  if (!order) return NextResponse.json({ error: "order not found" }, { status: 404 });
  if (order.status !== "awaiting_payment")
    return NextResponse.json({ error: "order not awaiting payment" }, { status: 409 });

  const { data: payment, error } = await supabase
    .from("payments")
    .insert({
      order_id: p.data.order_id,
      method: p.data.method,
      amount_bdt: order.total_bdt,
      status: "pending",
    })
    .select("id")
    .single();

  if (error || !payment) return NextResponse.json({ error: "payment create failed" }, { status: 500 });

  if (p.data.provider_txn_id) {
    await supabase.from("payment_transactions").insert({
      payment_id: payment.id,
      provider: p.data.method,
      provider_txn_id: p.data.provider_txn_id,
    });
  }

  return NextResponse.json({ payment_id: payment.id, note: "Pending staff verification" });
}