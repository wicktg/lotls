import { NextRequest, NextResponse } from "next/server";
import {
  extractAuthorHandle,
  extractEvmWallet,
  parseTweetUrl,
  stripHtml,
} from "@/lib/fcfs";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function logAudit(
  eventType: string,
  details: { x_handle?: string; wallet?: string; meta?: Record<string, unknown> }
) {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  supabase
    .from("audit_events")
    .insert({
      event_type: eventType,
      x_handle: details.x_handle ?? null,
      wallet: details.wallet ?? null,
      meta: details.meta ?? {},
    })
    .then(() => {});
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const replyUrl = typeof body?.replyUrl === "string" ? body.replyUrl : "";
    const dryRun = body?.dryRun === true;

    const parsed = parseTweetUrl(replyUrl);
    if (!parsed) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Enter a valid X reply URL (like https://x.com/yourhandle/status/...).",
        },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();

    // Pre-check reply_status_id before calling X oEmbed
    if (supabase) {
      const { data: existingReply } = await supabase
        .from("fcfs_applications")
        .select("id")
        .eq("reply_status_id", parsed.statusId)
        .maybeSingle();

      if (existingReply) {
        logAudit("fcfs_duplicate_reply", {
          meta: { statusId: parsed.statusId },
        });
        return NextResponse.json(
          {
            ok: false,
            error: "This X reply link has already been used.",
          },
          { status: 409 }
        );
      }
    }

    // Fetch via X public oEmbed using status ID (no API key needed)
    const oembedUrl = `https://publish.twitter.com/oembed?omit_script=true&dnt=true&url=${encodeURIComponent(
      `https://twitter.com/i/status/${parsed.statusId}`
    )}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    let oembedRes: Response;
    try {
      oembedRes = await fetch(oembedUrl, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "User-Agent": "LotlsFCFS/1.0",
        },
        cache: "no-store",
      });
    } finally {
      clearTimeout(timer);
    }

    if (!oembedRes.ok) {
      logAudit("fcfs_oembed_failed", {
        meta: { status: oembedRes.status, replyUrl: parsed.canonicalUrl },
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "Could not fetch that reply from X. Make sure the account is public and the link is exact.",
        },
        { status: 422 }
      );
    }

    const data = (await oembedRes.json()) as {
      html?: string;
      author_name?: string;
      author_url?: string;
    };

    if (!data?.html || !data?.author_url) {
      return NextResponse.json(
        {
          ok: false,
          error: "Reply details could not be read. Please double-check the link.",
        },
        { status: 422 }
      );
    }

    // Always use the real author handle returned by X oEmbed (prevents URL spoofing)
    const handle = extractAuthorHandle(data.author_url);
    if (!handle) {
      return NextResponse.json(
        {
          ok: false,
          error: "Could not verify the X account that posted this reply.",
        },
        { status: 422 }
      );
    }

    const canonicalUrl = `https://x.com/${handle.slice(1)}/status/${parsed.statusId}`;
    const handleNormalized = handle.toLowerCase();

    const plainText = stripHtml(data.html);
    const wallet = extractEvmWallet(plainText);

    if (!wallet) {
      logAudit("fcfs_wallet_missing", {
        x_handle: handle,
        meta: { replyUrl: canonicalUrl },
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            "No valid EVM wallet (0x...) was found in that reply. Reply with your full 0x address and try again.",
        },
        { status: 422 }
      );
    }

    const walletNormalized = wallet.toLowerCase();
    const verifiedAt = new Date().toISOString();

    // Persist to Supabase with real-time duplicate handle + wallet detection
    if (supabase) {
      const [{ data: existingHandle }, { data: existingWallet }] =
        await Promise.all([
          supabase
            .from("fcfs_applications")
            .select("id")
            .ilike("x_handle", handleNormalized)
            .maybeSingle(),
          supabase
            .from("fcfs_applications")
            .select("id")
            .ilike("wallet", walletNormalized)
            .maybeSingle(),
        ]);

      if (existingHandle) {
        logAudit("fcfs_duplicate_handle", {
          x_handle: handle,
          meta: { replyUrl: canonicalUrl },
        });
        return NextResponse.json(
          {
            ok: false,
            error: `This X account (${handle}) has already submitted an application.`,
          },
          { status: 409 }
        );
      }

      if (existingWallet) {
        if (!dryRun) {
          logAudit("fcfs_duplicate_wallet", {
            x_handle: handle,
            wallet,
            meta: { replyUrl: canonicalUrl },
          });
        }
        return NextResponse.json(
          {
            ok: false,
            error: "This EVM wallet is already registered for FCFS.",
          },
          { status: 409 }
        );
      }

      if (dryRun) {
        return NextResponse.json(
          {
            ok: true,
            dryRun: true,
            handle,
            wallet,
            replyUrl: canonicalUrl,
          },
          { status: 200 }
        );
      }

      const { error: insertError } = await supabase
        .from("fcfs_applications")
        .insert({
          x_handle: handle,
          wallet,
          reply_url: canonicalUrl,
          reply_status_id: parsed.statusId,
          status: "verified",
          source: "web",
          verified_at: verifiedAt,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          logAudit("fcfs_duplicate_race", {
            x_handle: handle,
            wallet,
            meta: { detail: insertError.details },
          });
          return NextResponse.json(
            {
              ok: false,
              error:
                "This X account, reply link, or wallet has already been submitted.",
            },
            { status: 409 }
          );
        }

        return NextResponse.json(
          {
            ok: false,
            error: "Could not save your application right now. Please try again.",
          },
          { status: 500 }
        );
      }

      logAudit("fcfs_verified", {
        x_handle: handle,
        wallet,
        meta: { replyUrl: canonicalUrl },
      });
    }

    if (dryRun) {
      return NextResponse.json(
        {
          ok: true,
          dryRun: true,
          handle,
          wallet,
          replyUrl: canonicalUrl,
        },
        { status: 200 }
      );
    }

    const payload = {
      ok: true,
      handle,
      wallet,
      replyUrl: canonicalUrl,
      verifiedAt,
      stored: Boolean(supabase),
    };

    const webhook = process.env.FCFS_WEBHOOK_URL;
    if (webhook) {
      fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }

    return NextResponse.json(payload, { status: 200 });
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: isAbort
          ? "Verification timed out. Please try again."
          : "Verification failed. Please check the link and try again.",
      },
      { status: 500 }
    );
  }
}
