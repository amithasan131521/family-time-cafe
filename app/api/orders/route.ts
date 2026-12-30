import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../lib/supabase/admin";

const Body = z.object({
  lines: z.array(z.object({
    menu_item_id: z.number().int().positive(),
    variant_id: z.number().int().positive().nullable(),
    quantity: z.number().int().positive().max(50),
    notes: z.string().max(200).optional(),
  })).min(1),
  customer_name: z.string().max(120).optional(),
  customer_phone: z.string().max(30).optional(),
  table_id: z.number().int().positive().nullable().optional(),
  special_instructions: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const supabase = createAdminSupabase();

    const itemIds = Array.from(new Set(parsed.data.lines.map(l => l.menu_item_id)));
  const { data: items } = await supabase.from("menu_items")
    .select("id,price_bdt,is_available,is_hidden").in("id", itemIds);
  const itemMap = new Map((items ?? []).map(i => [i.id, i]));

  const variantIds = parsed.data.lines.map(l => l.variant_id).filter(Boolean) as number[];
  let varMap = new Map<number, any>();
  if (variantIds.length) {
    const { data: variants } = await supabase.from("food_variants")
      .select("id,price_delta_bdt").in("id", variantIds);
    varMap = new Map((variants ?? []).map((v: any) => [v.id, v]));
  }

  let subtotal = 0;
  const priced: any[] = [];
  for (const l of parsed.data.lines) {
    const it = itemMap.get(l.menu_item_id);
    if (!it || it.is_hidden || !it.is_available)
      return NextResponse.json({ error: `Item ${l.menu_item_id} unavailable` }, { status: 409 });
    const delta = l.variant_id ? Number(varMap.get(l.variant_id)?.price_delta_bdt ?? 0) : 0;
    const unit = Number(it.price_bdt) + delta;
    const line_total = unit * l.quantity;
    subtotal += line_total;
    priced.push({ ...l, unit_price_bdt: unit, line_total_bdt: line_total });
  }

  let customer_id: number | null = null;
  if (parsed.data.customer_phone) {
    const { data: c } = await supabase.from("customers")
      .upsert({ phone: parsed.data.customer_phone, name: parsed.data.customer_name ?? null }, { onConflict: "phone" })
      .select("id").single();
    customer_id = c?.id ?? null;
  }

  const order_number = "FTC-" + Date.now().toString(36).toUpperCase();
  const { data: order, error: oe } = await supabase.from("orders").insert({
    order_number, customer_id, table_id: parsed.data.table_id ?? null,
    status: "awaiting_payment",
    subtotal_bdt: subtotal, discount_bdt: 0, service_charge_bdt: 0, total_bdt: subtotal,
    special_instructions: parsed.data.special_instructions ?? null,
  }).select("id,order_number,total_bdt").single();

  if (oe || !order) return NextResponse.json({ error: "order create failed" }, { status: 500 });

  const { error: lie } = await supabase.from("order_items").insert(
    priced.map(p => ({
      order_id: order.id, menu_item_id: p.menu_item_id,
      variant_id: p.variant_id, quantity: p.quantity,
      unit_price_bdt: p.unit_price_bdt, line_total_bdt: p.line_total_bdt,
      notes: p.notes ?? null,
    }))
  );
  if (lie) return NextResponse.json({ error: "order items failed" }, { status: 500 });

  return NextResponse.json({ order });
}