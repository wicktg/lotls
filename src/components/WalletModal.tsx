"use client";

import { useEffect } from "react";

export function WalletModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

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
          textAlign: "center",
        }}
      >
        <h3
          id="fcfs-modal-title"
          className="font-display"
          style={{
            margin: 0,
            padding: "20px 0",
            fontSize: 32,
            lineHeight: 1.15,
            color: "#ffda3e",
          }}
        >
          Applications are closed
        </h3>
      </div>
    </div>
  );
}
