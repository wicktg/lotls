"use client";

import { useState, type FormEvent } from "react";

const EVM_RE = /^0x[0-9a-fA-F]{40}$/;

type CheckResult =
  | { eligible: true; address: string; spot: string }
  | { eligible: false; address: string };

function trimAddress(addr: string): string {
  if (addr.length < 12) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function WalletChecker() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CheckResult | null>(null);

  const trimmed = input.trim();
  const isValid = EVM_RE.test(trimmed);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;

    if (!isValid) {
      setError("Enter a valid EVM address.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/check-wallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: trimmed }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok) {
        setError(
          typeof data?.error === "string"
            ? data.error
            : "Could not check eligibility right now."
        );
        return;
      }

      if (data.eligible) {
        setResult({
          eligible: true,
          address: typeof data.address === "string" ? data.address : trimmed.toLowerCase(),
          spot: typeof data.spot === "string" ? data.spot : "Eligible",
        });
      } else {
        setResult({
          eligible: false,
          address: typeof data.address === "string" ? data.address : trimmed.toLowerCase(),
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isGtd =
    result?.eligible && result.spot.toLowerCase().includes("gtd");
  const eligibleColor = isGtd ? "#5ef2c2" : "#ffda3e";

  return (
    <div
      style={{
        minHeight: "100dvh",
        width: "100%",
        background: "#6d30eb",
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          height: "76px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <span
          className="font-display lotls-gradient-text"
          style={{ fontSize: "30px", letterSpacing: "0.06em" }}
        >
          LOTLS
        </span>
      </header>

      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "24px 20px 64px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: "440px",
            textAlign: "center",
          }}
        >
          <h1
            className="font-display text-[40px] sm:text-[56px]"
            style={{
              margin: "0 0 28px",
              lineHeight: 1.05,
              color: "#ffda3e",
            }}
          >
            Wallet checker
          </h1>

          <div
            style={{
              background: "rgba(20, 16, 24, 0.18)",
              border: "2px solid #141018",
              borderRadius: "24px",
            }}
            className="p-6 sm:p-7"
          >
            {result ? (
              <div
                style={{
                  padding: result.eligible ? "22px 0" : "26px 0",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily:
                      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "rgba(255, 255, 255, 0.72)",
                  }}
                >
                  {trimAddress(result.address)}
                </div>

                <div
                  className="font-display text-[34px] sm:text-[38px]"
                  style={{
                    marginTop: "6px",
                    lineHeight: 1.1,
                    color: result.eligible ? eligibleColor : "#ffffff",
                  }}
                >
                  {result.eligible ? "Eligible" : "Not eligible"}
                </div>

                {result.eligible && (
                  <div
                    style={{
                      marginTop: "8px",
                      fontSize: "14px",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: "#ffffff",
                    }}
                  >
                    {result.spot}
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="0x..."
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  disabled={loading}
                  aria-label="EVM wallet address"
                  className="text-base sm:text-sm"
                  style={{
                    width: "100%",
                    borderRadius: "14px",
                    padding: "15px 16px",
                    fontFamily:
                      "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                    color: "#ffffff",
                    background: "rgba(20, 16, 24, 0.28)",
                    border: error
                      ? "1.5px solid #ffda3e"
                      : "1.5px solid rgba(255, 255, 255, 0.20)",
                    outline: "none",
                  }}
                />

                {error && (
                  <p
                    role="alert"
                    style={{
                      margin: "10px 0 0",
                      fontSize: "13px",
                      color: "#ffda3e",
                      fontWeight: 500,
                      textAlign: "left",
                    }}
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !trimmed}
                  style={{
                    marginTop: "14px",
                    width: "100%",
                    borderRadius: "999px",
                    padding: "14px 20px",
                    fontSize: "13px",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    cursor: loading || !trimmed ? "default" : "pointer",
                    background: isValid
                      ? "#ffda3e"
                      : "rgba(255, 255, 255, 0.16)",
                    color: isValid
                      ? "#141018"
                      : "rgba(255, 255, 255, 0.52)",
                    border: isValid
                      ? "2px solid #141018"
                      : "2px solid transparent",
                    transition:
                      "background-color 140ms ease, color 140ms ease, transform 140ms ease",
                  }}
                >
                  {loading ? "Checking..." : "Check eligibility"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
