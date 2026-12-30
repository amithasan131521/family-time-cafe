import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "../../../lib/supabase/admin";

const Body = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time_slot: z.string().min(3).max(20),
  party_size: z.number().int().positive().max(30),
  customer_name: z.string().min(1).max(120),
  phone: z.string().min(6).max(30),
  special_requests: z.string().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const p = Body.safeParse(await req.json());
  if (!p.success) return NextResponse.json({ error: "invalid" }, { status: 400 });

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reservations").insert({
    ...p.data,
    status: "pending",
  });

  if (error) {
    return NextResponse.json({ error: "Reservation failed" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}