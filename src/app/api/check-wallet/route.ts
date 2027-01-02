import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const EVM_RE = /^0x[0-9a-f]{40}$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const raw = typeof body?.address === "string" ? body.address : "";
    const address = raw.trim().toLowerCase();

    if (!EVM_RE.test(address)) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid EVM wallet address." },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Checker is temporarily unavailable." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase
      .from("eligible_wallets")
      .select("address, spot")
      .eq("address", address)
      .maybeSingle();

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Could not check eligibility right now." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        {
          ok: true,
          address,
          eligible: false,
          spot: null,
        },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        address: data.address,
        eligible: true,
        spot: data.spot,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 }
    );
  }
}
