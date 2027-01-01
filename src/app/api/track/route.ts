import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set([
  "page_view",
  "fcfs_click",
  "explore_click",
  "x_click",
  "lotl_inspect",
  "faq_open",
]);

function sanitizeMeta(raw: unknown): Record<string, string | number | boolean> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, string | number | boolean> = {};
  const entries = Object.entries(raw as Record<string, unknown>).slice(0, 8);
  for (const [k, v] of entries) {
    if (!/^[a-zA-Z0-9_]{1,32}$/.test(k)) continue;
    if (typeof v === "string") out[k] = v.slice(0, 120);
    else if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean") out[k] = v;
  }
  return out;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const event = typeof body?.event === "string" ? body.event : "";

    if (!ALLOWED_EVENTS.has(event)) {
      return NextResponse.json(
        { ok: false, error: "Invalid event" },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return NextResponse.json({ ok: true, stored: false }, { status: 200 });
    }

    const meta = sanitizeMeta(body?.meta);
    const country = req.headers.get("x-vercel-ip-country");
    if (country) meta.country = country.slice(0, 8);

    const { error } = await supabase.from("audit_events").insert({
      event_type: event,
      meta,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: "Failed to log event" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, stored: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request" },
      { status: 400 }
    );
  }
}
