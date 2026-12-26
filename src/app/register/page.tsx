"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@/types";
import { api } from "@/lib/api";
import { getHomePathForRole, setSession } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<"AGENT" | "UNIVERSITY">("AGENT");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [country, setCountry] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api<{ accessToken: string; user: User }>("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          organizationName,
          country: country || undefined,
        }),
      });
      setSession(data.accessToken, data.user);
      router.replace(getHomePathForRole(data.user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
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

        <h1>Create your account</h1>
        <p className="muted text-sm">
          Choose your role to launch the right B2B workspace.
        </p>

        <div className="role-toggle" role="radiogroup" aria-label="Account role">
          <button
            type="button"
            className={`role-option ${role === "AGENT" ? "active" : ""}`}
            onClick={() => setRole("AGENT")}
          >
            <strong>Admission Agent</strong>
            <small>Manage &amp; apply students</small>
          </button>
          <button
            type="button"
            className={`role-option ${role === "UNIVERSITY" ? "active" : ""}`}
            onClick={() => setRole("UNIVERSITY")}
          >
            <strong>University / College</strong>
            <small>Review applicants &amp; agents</small>
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 13, marginTop: 14 }}>
          <div className="field">
            <label htmlFor="reg-name">Full name</label>
            <input
              id="reg-name"
              required
              minLength={2}
              placeholder={role === "AGENT" ? "e.g. Daniel Mercer" : "e.g. Dr. Hannah Reed"}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="reg-org">
              {role === "AGENT" ? "Agency / consultancy name" : "University / college name"}
            </label>
            <input
              id="reg-org"
              required
              minLength={2}
              placeholder={
                role === "AGENT" ? "e.g. Global Pathways Education" : "e.g. Northbridge University"
              }
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="reg-email">Work email</label>
              <input
                id="reg-email"
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-country">Country</label>
              <input
                id="reg-country"
                placeholder="e.g. United Kingdom"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: 4 }} disabled={loading}>
            {loading ? "Creating account…" : "Create account & continue"}
          </button>

          {error && <div className="alert alert-error" style={{ marginTop: 0 }}>{error}</div>}
        </form>

        <p className="muted text-sm" style={{ marginTop: 20, textAlign: "center" }}>
          Already have an account?{" "}
          <Link href="/login" style={{ color: "var(--brand)", fontWeight: 600 }}>
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
