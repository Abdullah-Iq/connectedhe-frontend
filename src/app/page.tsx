import Link from "next/link";
import { Building2, History, ShieldCheck, Users } from "lucide-react";

export default function HomePage() {
  return (
    <div>
      <nav className="container landing-nav">
        <Link className="brand" href="/">
          <span className="brand-mark">C</span>
          <span>
            Connected<span className="accent">HE</span>
          </span>
        </Link>
        <div className="landing-nav-actions">
          <Link className="btn btn-ghost" href="/login">
            Sign in
          </Link>
          <Link className="btn btn-primary" href="/register">
            Get started →
          </Link>
        </div>
      </nav>

      <section className="container hero">
        <div className="eyebrow">B2B Higher Education Admission Network</div>
        <h1>
          One connected network.
          <br />
          <em>Transparent admissions.</em>
        </h1>
        <p>
          Empowering admission agencies and university teams with shared student profiles, verified
          agent attribution on every application, and complete submission histories from intake to
          decision.
        </p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/register">
            Create an account →
          </Link>
          <Link className="btn btn-secondary" href="/login">
            Sign in to workspace
          </Link>
        </div>
        <div className="muted text-sm">
          ● Built for admission agents, colleges, and university admissions offices
        </div>
      </section>

      <section className="container features">
        <div className="features-head">
          <div className="eyebrow">Role-Based B2B Workflow</div>
          <h2>Everything needed for accountable admissions.</h2>
        </div>

        <div className="features-grid">
          <article className="feature-card">
            <div className="feature-icon">
              <Users size={20} />
            </div>
            <h3>Agent workspace</h3>
            <p>
              Maintain student cards with profile picture, name, email, and academic credentials.
              Click any student to submit applications and review their full submission history.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <Building2 size={20} />
            </div>
            <h3>University workspace</h3>
            <p>
              See every applicant alongside the exact admission agent and agency who applied for
              them. Publish programs, update statuses, and record remarks with one click.
            </p>
          </article>

          <article className="feature-card">
            <div className="feature-icon">
              <History size={20} />
            </div>
            <h3>Auditable history</h3>
            <p>
              Every submission, document request, and decision is logged chronologically with user
              attribution and backed by indexed PostgreSQL tables on Supabase.
            </p>
          </article>
        </div>

        <div
          className="card"
          style={{
            marginTop: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="feature-icon" style={{ marginBottom: 0 }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: 16 }}>Strict tenant &amp; role isolation</h3>
              <p className="muted text-sm">
                Agents access only their own students. Universities review only applications routed
                to their institution.
              </p>
            </div>
          </div>
          <Link className="btn btn-secondary" href="/register">
            Join ConnectedHE
          </Link>
        </div>
      </section>
    </div>
  );
}
