"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { getSupabasePublic } from "@/lib/supabase";

const ALLOCATION = [
  {
    label: "Team",
    pct: 5,
    count: "62",
    price: "Reserved",
    color: "#c7b5ff",
    highlight: false,
  },
  {
    label: "WL",
    pct: 5,
    count: "62",
    price: "Free",
    color: "#5ef2c2",
    highlight: false,
  },
  {
    label: "FCFS",
    pct: 35,
    count: "432",
    price: "Free",
    color: "#ffda3e",
    highlight: false,
  },
  {
    label: "Public",
    pct: 55,
    count: "678",
    price: "0.0001 ETH",
    color: "#fff6d1",
    highlight: true,
  },
] as const;

export function MintSection() {
  const [liveCount, setLiveCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    // Initial live snapshot
    fetch("/api/fcfs-stats", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.configured && typeof data.count === "number") {
          setLiveCount(data.count);
        }
      })
      .catch(() => {});

    // Zero-delay Supabase Realtime subscription on aggregate counter
    const supabase = getSupabasePublic();
    if (!supabase) return () => { active = false; };

    const channel = supabase
      .channel("lotls-fcfs-counter")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "site_metrics",
          filter: "key=eq.fcfs_applications",
        },
        (payload) => {
          const next = (payload.new as { count?: number | string })?.count;
          if (active && next !== undefined && next !== null) {
            setLiveCount(Number(next));
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <section
      id="mint"
      style={{
        position: "relative",
        backgroundColor: "#531ec7",
        borderTop: "4px solid #141018",
        padding: "88px 24px",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <h2
            className="font-display"
            style={{
              margin: 0,
              fontSize: "clamp(2.5rem, 6vw, 3.75rem)",
              lineHeight: 1.08,
              color: "#ffda3e",
            }}
          >
            Mint details
          </h2>
          <p
            style={{
              marginTop: 10,
              marginBottom: 0,
              fontSize: 15,
              color: "rgba(255, 255, 255, 0.8)",
            }}
          >
            {SITE.supply} total supply on {SITE.chain}
          </p>
          {liveCount !== null && (
            <p
              style={{
                marginTop: 8,
                marginBottom: 0,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "#ffda3e",
              }}
            >
              {liveCount.toLocaleString()} / 432 FCFS applied
            </p>
          )}
        </div>

        {/* Proportional supply allocation bar */}
        <div
          aria-label="Supply allocation bar"
          style={{
            display: "flex",
            width: "100%",
            height: 18,
            borderRadius: 999,
            overflow: "hidden",
            border: "2px solid #141018",
            backgroundColor: "#141018",
            marginBottom: 28,
          }}
        >
          {ALLOCATION.map((item, idx) => (
            <div
              key={item.label}
              title={`${item.label}: ${item.pct}% (${item.count})`}
              style={{
                width: `${item.pct}%`,
                backgroundColor: item.color,
                borderRight:
                  idx < ALLOCATION.length - 1 ? "2px solid #141018" : "none",
              }}
            />
          ))}
        </div>

        {/* Clean 4-card breakdown grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))",
            gap: 14,
          }}
        >
          {ALLOCATION.map((item) => (
            <div
              key={item.label}
              style={{
                borderRadius: 20,
                padding: "22px 20px",
                backgroundColor: "rgba(20, 16, 24, 0.22)",
                border: "2px solid #141018",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "rgba(255, 255, 255, 0.85)",
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "rgba(255, 255, 255, 0.55)",
                  }}
                >
                  {item.count}
                </span>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <span
                  className="font-display"
                  style={{
                    fontSize: 38,
                    lineHeight: 1,
                    color: item.color,
                  }}
                >
                  {item.pct}%
                </span>
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: item.highlight ? "#ffda3e" : "#ffffff",
                  }}
                >
                  {item.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
