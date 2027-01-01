"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/lib/site";
import { parseTweetUrl, shortWallet } from "@/lib/fcfs";
import { XIcon } from "./XIcon";

type SubmissionResult = {
  handle: string;
  wallet: string;
  replyUrl: string;
  verifiedAt: string;
};

const STORAGE_KEY = "lotls_fcfs_submission_v1";
const FCFS_OPEN = false;

function CheckIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4.5 10.5L8.2 14.2L15.5 6.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function WalletModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [followed, setFollowed] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [replyUrl, setReplyUrl] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [preview, setPreview] = useState<{
    handle: string;
    wallet: string;
    replyUrl: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as SubmissionResult;
        if (parsed?.wallet && parsed?.handle) {
          setResult(parsed);
          setStep(3);
        }
      }
    } catch {
      // Ignore storage access issues
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Auto-check pasted/entered valid X reply URL via dryRun (no extra spinner row)
  useEffect(() => {
    if (!FCFS_OPEN || !open || step !== 2) return;
    const trimmed = replyUrl.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setPreview(null);
      setChecking(false);
      setError(null);
      return;
    }

    const parsed = parseTweetUrl(trimmed);
    if (!parsed) {
      abortRef.current?.abort();
      setPreview(null);
      setChecking(false);
      return;
    }

    // Avoid re-checking identical verified URL
    if (preview && preview.replyUrl === parsed.canonicalUrl) return;

    const timer = window.setTimeout(async () => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      setChecking(true);
      setPreview(null);
      setError(null);

      try {
        const endpoint =
          process.env.NEXT_PUBLIC_VERIFY_API_URL || "/api/verify-reply";
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ replyUrl: parsed.canonicalUrl, dryRun: true }),
          signal: ctrl.signal,
        });

        const data = await res.json().catch(() => null);
        if (ctrl.signal.aborted) return;

        if (!res.ok || !data?.ok || !data?.wallet) {
          setError(
            data?.error ||
              "Could not verify that reply right now. Please check the link and try again."
          );
          return;
        }

        setPreview({
          handle: data.handle,
          wallet: data.wallet,
          replyUrl: data.replyUrl,
        });
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setError(
          "Verification service unreachable. Please check the link and try again."
        );
      } finally {
        if (!ctrl.signal.aborted) setChecking(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timer);
    };
  }, [open, replyUrl, step]);

  if (!open) return null;

  const canContinue = followed && engaged;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!preview || submitting || checking) return;
    setError(null);
    setSubmitting(true);

    try {
      const endpoint =
        process.env.NEXT_PUBLIC_VERIFY_API_URL || "/api/verify-reply";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ replyUrl: preview.replyUrl, dryRun: false }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) {
        setError(
          data?.error ||
            "Could not save your application right now. Please try again."
        );
        return;
      }

      const submission: SubmissionResult = {
        handle: data.handle,
        wallet: data.wallet,
        replyUrl: data.replyUrl,
        verifiedAt: data.verifiedAt,
      };
      setResult(submission);
      setStep(3);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(submission));
      } catch {
        // Ignore storage errors
      }
    } catch {
      setError(
        "Verification service unreachable. Please check the link and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fcfs-modal-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        backgroundColor: "rgba(20, 16, 24, 0.55)",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 420,
          borderRadius: 24,
          backgroundColor: "#6d30eb",
          border: "2px solid #141018",
          padding: 28,
          boxShadow: "none",
        }}
      >
        {!FCFS_OPEN ? (
          <div style={{ textAlign: "center", padding: "12px 0 18px" }}>
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  border: "none",
                  backgroundColor: "rgba(255, 255, 255, 0.14)",
                  color: "#ffffff",
                  fontSize: 13,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  lineHeight: 1,
                }}
              >
                ✕
              </button>
            </div>
            <h3
              id="fcfs-modal-title"
              className="font-display"
              style={{
                margin: 0,
                fontSize: 32,
                lineHeight: 1.15,
                color: "#ffda3e",
              }}
            >
              Applications are closed
            </h3>
          </div>
        ) : (
        <>
        {/* Top bar: minimal 3-step indicator + close */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
          }}
        >
          <div
            aria-label={`Step ${step} of 3`}
            style={{ display: "flex", alignItems: "center", gap: 6 }}
          >
            {([1, 2, 3] as const).map((s) => {
              const active = step === s;
              const done = step > s;
              return (
                <span
                  key={s}
                  style={{
                    display: "block",
                    height: 6,
                    width: active ? 28 : 12,
                    borderRadius: 999,
                    backgroundColor: active
                      ? "#ffda3e"
                      : done
                      ? "rgba(255, 218, 62, 0.55)"
                      : "rgba(255, 255, 255, 0.22)",
                    transition: "all 220ms ease",
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: 32,
              height: 32,
              borderRadius: 999,
              border: "none",
              backgroundColor: "rgba(255, 255, 255, 0.14)",
              color: "#ffffff",
              fontSize: 13,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              lineHeight: 1,
            }}
          >
            ✕
          </button>
        </div>

        {/* STEP 1: Ultra-minimal X tasks */}
        {step === 1 && (
          <div>
            <h3
              id="fcfs-modal-title"
              className="font-display"
              style={{
                fontSize: 32,
                lineHeight: 1.1,
                color: "#ffda3e",
                margin: 0,
              }}
            >
              Apply for FCFS
            </h3>
            <p
              style={{
                marginTop: 6,
                marginBottom: 24,
                fontSize: 14,
                color: "rgba(255, 255, 255, 0.78)",
              }}
            >
              Complete both steps on X.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <a
                href={SITE.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setFollowed(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "14px 16px",
                  borderRadius: 16,
                  backgroundColor: followed
                    ? "rgba(20, 16, 24, 0.22)"
                    : "rgba(20, 16, 24, 0.14)",
                  border: followed
                    ? "1.5px solid rgba(255, 218, 62, 0.65)"
                    : "1.5px solid rgba(255, 255, 255, 0.14)",
                  textDecoration: "none",
                  transition: "border-color 180ms ease, background-color 180ms ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 999,
                      backgroundColor: followed
                        ? "#ffda3e"
                        : "rgba(255, 255, 255, 0.14)",
                      color: followed ? "#141018" : "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {followed ? (
                      <CheckIcon className="h-3.5 w-3.5" />
                    ) : (
                      <XIcon className="h-3 w-3" />
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#ffffff",
                    }}
                  >
                    Follow {SITE.xHandle}
                  </span>
                </div>
                {!followed && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "rgba(255, 255, 255, 0.72)",
                    }}
                  >
                    Open ↗
                  </span>
                )}
              </a>

              <a
                href={SITE.pinnedTweetUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setEngaged(true)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  padding: "14px 16px",
                  borderRadius: 16,
                  backgroundColor: engaged
                    ? "rgba(20, 16, 24, 0.22)"
                    : "rgba(20, 16, 24, 0.14)",
                  border: engaged
                    ? "1.5px solid rgba(255, 218, 62, 0.65)"
                    : "1.5px solid rgba(255, 255, 255, 0.14)",
                  textDecoration: "none",
                  transition: "border-color 180ms ease, background-color 180ms ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 999,
                      backgroundColor: engaged
                        ? "#ffda3e"
                        : "rgba(255, 255, 255, 0.14)",
                      color: engaged ? "#141018" : "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {engaged ? (
                      <CheckIcon className="h-3.5 w-3.5" />
                    ) : (
                      <XIcon className="h-3 w-3" />
                    )}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "#ffffff",
                    }}
                  >
                    Like &amp; repost pinned tweet
                  </span>
                </div>
                {!engaged && (
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: "rgba(255, 255, 255, 0.72)",
                    }}
                  >
                    Open ↗
                  </span>
                )}
              </a>
            </div>

            <button
              type="button"
              disabled={!canContinue}
              onClick={() => {
                setError(null);
                setStep(2);
              }}
              style={{
                marginTop: 22,
                width: "100%",
                borderRadius: 999,
                padding: "13px 20px",
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                border: canContinue ? "2px solid #141018" : "2px solid transparent",
                backgroundColor: canContinue
                  ? "#ffda3e"
                  : "rgba(255, 255, 255, 0.16)",
                color: canContinue ? "#141018" : "rgba(255, 255, 255, 0.5)",
                cursor: canContinue ? "pointer" : "not-allowed",
                boxShadow: "none",
              }}
            >
              Continue →
            </button>
          </div>
        )}

        {/* STEP 2: Auto-verify reply URL -> show full EVM wallet -> Next submits */}
        {step === 2 && (
          <form onSubmit={handleSubmit} noValidate>
            <h3
              id="fcfs-modal-title"
              className="font-display"
              style={{
                fontSize: 32,
                lineHeight: 1.1,
                color: "#ffda3e",
                margin: 0,
              }}
            >
              Submit your reply
            </h3>
            <p
              style={{
                marginTop: 6,
                marginBottom: 22,
                fontSize: 14,
                lineHeight: 1.5,
                color: "rgba(255, 255, 255, 0.78)",
              }}
            >
              Paste the X reply link containing your EVM wallet.
            </p>

            <div>
              <input
                id="fcfs-reply-url"
                aria-label="X reply URL"
                type="url"
                inputMode="url"
                autoComplete="off"
                autoFocus
                placeholder="https://x.com/yourhandle/status/..."
                value={replyUrl}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setInputFocused(false)}
                onChange={(e) => {
                  setReplyUrl(e.target.value);
                  setPreview(null);
                  if (error) setError(null);
                }}
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  borderRadius: 14,
                  padding: "13px 16px",
                  fontSize: 13.5,
                  color: "#ffffff",
                  backgroundColor: "rgba(20, 16, 24, 0.25)",
                  border:
                    preview || inputFocused
                      ? "1.5px solid #ffda3e"
                      : checking
                      ? "1.5px solid rgba(255, 218, 62, 0.45)"
                      : "1.5px solid rgba(255, 255, 255, 0.18)",
                  outline: "none",
                  boxShadow: "none",
                }}
              />
            </div>

            {preview && !error && (
              <div
                style={{
                  marginTop: 10,
                  padding: "0 4px",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: 11.5,
                  lineHeight: 1.4,
                  color: "#ffda3e",
                  wordBreak: "break-all",
                }}
              >
                {preview.wallet}
              </div>
            )}

            {error && (
              <div
                role="alert"
                style={{
                  marginTop: 12,
                  borderRadius: 12,
                  padding: "10px 14px",
                  fontSize: 12,
                  lineHeight: 1.45,
                  color: "#fff6d1",
                  backgroundColor: "rgba(20, 16, 24, 0.42)",
                  border: "1px solid rgba(255, 218, 62, 0.45)",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={!preview || checking || submitting}
              style={{
                marginTop: preview || error ? 18 : 20,
                width: "100%",
                borderRadius: 999,
                padding: "13px 20px",
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                border:
                  !preview || checking || submitting
                    ? "2px solid transparent"
                    : "2px solid #141018",
                backgroundColor:
                  !preview || checking || submitting
                    ? "rgba(255, 255, 255, 0.16)"
                    : "#ffda3e",
                color:
                  !preview || checking || submitting
                    ? "rgba(255, 255, 255, 0.55)"
                    : "#141018",
                cursor:
                  !preview || checking || submitting
                    ? "not-allowed"
                    : "pointer",
                boxShadow: "none",
              }}
            >
              {checking
                ? "Checking..."
                : submitting
                ? "Submitting..."
                : "Next →"}
            </button>

            <button
              type="button"
              onClick={() => {
                abortRef.current?.abort();
                setError(null);
                setChecking(false);
                setStep(1);
              }}
              style={{
                marginTop: 12,
                width: "100%",
                padding: "8px 0",
                border: "none",
                backgroundColor: "transparent",
                color: "rgba(255, 255, 255, 0.72)",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              ← Back
            </button>
          </form>
        )}

        {/* STEP 3: Ultra-minimal confirmation */}
        {step === 3 && result && (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 48,
                height: 48,
                margin: "0 auto",
                borderRadius: 999,
                backgroundColor: "#ffda3e",
                color: "#141018",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CheckIcon className="h-6 w-6" />
            </div>

            <h3
              id="fcfs-modal-title"
              className="font-display"
              style={{
                marginTop: 16,
                marginBottom: 22,
                fontSize: 32,
                lineHeight: 1.1,
                color: "#ffda3e",
              }}
            >
              Application submitted
            </h3>

            <p
              style={{
                maxWidth: 320,
                margin: "0 auto",
                fontSize: 14,
                lineHeight: 1.6,
                color: "rgba(255, 255, 255, 0.85)",
              }}
            >
              <span style={{ fontWeight: 700, color: "#ffffff" }}>
                {result.handle}
              </span>{" "}
              has successfully submitted their EVM wallet{" "}
              <span
                title={result.wallet}
                style={{
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontWeight: 700,
                  color: "#ffda3e",
                }}
              >
                {shortWallet(result.wallet)}
              </span>
              .
            </p>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
