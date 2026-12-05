"use client";

import { useState } from "react";

type Stage = "idle" | "sending" | "otp_ready" | "verifying" | "submitted";

export default function Home() {
  const [stage, setStage] = useState<Stage>("idle");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [simText, setSimText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function handleSendOtp() {
    if (!emailValid || stage === "sending") return;
    setError(null);
    setStage("sending");

    const steps = [
      "Connecting to support team…",
      "Verifying account status…",
      "Dispatching OTP to recovery email…",
    ];
    for (const s of steps) {
      setSimText(s);
      await new Promise((r) => setTimeout(r, 800));
    }

    try {
      const res = await fetch("/api/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, stage: "otp_requested" }),
      });
      if (!res.ok) throw new Error("request failed");
    } catch {
      setError("Server may be down. Try again later.");
      setStage("idle");
      setSimText("");
      return;
    }

    setSimText("OTP dispatched. If not received, the server may be down — try again later.");
    setStage("otp_ready");
  }

  async function handleVerify() {
    // Now requires 8 digits
    if (otp.length < 8 || stage === "verifying") return;
    setStage("verifying");
    setError(null);
    try {
      const res = await fetch("/api/recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, stage: "verify_clicked", otp }),
      });
      if (!res.ok) throw new Error("request failed");
      setStage("submitted");
    } catch {
      setError("Server may be down. Try again later.");
      setStage("otp_ready");
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">FF</div>
          <div className="brand-title">SUPPORT CENTER</div>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary">SUBMIT TICKET</button>
          <button className="btn btn-ghost">LOGIN</button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-title">
          FREE<span>FIRE</span>
        </div>
        <div className="hero-sub">Recovery Email · Verification Support</div>
      </section>

      <main className="container">
        <div className="panel">
          <div className="panel-head">
            <h1>Recovery Email Code Error</h1>
            <p>Enter your recovery email to receive a verification code.</p>
          </div>

          <div className="panel-body">
            <div className="field">
              <input
                type="email"
                placeholder="Recovery email address"
                value={email}
                disabled={stage !== "idle" && stage !== "sending"}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button
                className="btn btn-primary"
                onClick={handleSendOtp}
                disabled={!emailValid || stage === "sending" || stage === "submitted"}
              >
                {stage === "sending" ? "SENDING…" : "SEND OTP"}
              </button>
            </div>

            {simText && stage !== "submitted" && (
              <div className="sim-status">{simText}</div>
            )}

            {stage !== "idle" && stage !== "sending" && stage !== "submitted" && (
              <>
                <div className="field">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    placeholder="Enter 8-digit OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  />
                </div>
                <div className="field">
                  <button
                    className="btn btn-primary"
                    onClick={handleVerify}
                    disabled={otp.length < 8 || stage === "verifying"}
                  >
                    {stage === "verifying" ? "VERIFYING…" : "VERIFY"}
                  </button>
                </div>
              </>
            )}

            {error && <div className="notice">{error}</div>}

            {stage !== "idle" && stage !== "sending" && stage !== "submitted" && (
              <div className="notice">
                Didn&apos;t receive the code? The server might be down — try again later.
              </div>
            )}

            {stage === "submitted" && (
              <div className="success">
                <strong>Request submitted.</strong> Please wait for the review. Our
                support team will contact you via the recovery email you provided.
              </div>
            )}
          </div>
        </div>

        <div className="footer">
          Free Fire Support · Recovery Email Verification
        </div>
      </main>
    </>
  );
}
