import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return NextResponse.json(
      { ok: true, configured: false, count: null, cap: 432 },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const { data, error } = await supabase
    .from("site_metrics")
    .select("count, updated_at")
    .eq("key", "fcfs_applications")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { ok: false, configured: true, count: null, cap: 432 },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      configured: true,
      count: Number(data?.count ?? 0),
      cap: 432,
      updatedAt: data?.updated_at ?? null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
