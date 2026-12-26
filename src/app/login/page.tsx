"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@/types";
import { api } from "@/lib/api";
import { getHomePathForRole, setSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{ accessToken: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(data.accessToken, data.user);
      router.replace(getHomePathForRole(data.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <Link href="/" className="brand">
          <span className="brand-mark">C</span>
          <span>
            Connected<span className="accent">HE</span>
          </span>
        </Link>

        <h1>Welcome back</h1>
        <p className="muted text-sm" style={{ marginBottom: 22 }}>
          Sign in to your admission agent or university workspace.
        </p>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <div className="field">
            <label htmlFor="login-email">Work email</label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@organization.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 4 }} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>

          {error && <div className="alert alert-error" style={{ marginTop: 0 }}>{error}</div>}
        </form>

        <p className="muted text-sm" style={{ marginTop: 22, textAlign: "center" }}>
          New to ConnectedHE?{" "}
          <Link href="/register" style={{ color: "var(--brand)", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
