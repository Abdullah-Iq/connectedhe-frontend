"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Mail, Phone } from "lucide-react";
import type { ApplicationDetail, ApplicationStatus } from "@/types";
import { api } from "@/lib/api";
import {
  APPLICATION_STATUS_OPTIONS,
  STATUS_LABELS,
  formatCurrency,
  formatDate,
} from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timeline } from "@/components/ui/Timeline";

function UniversityApplicationDetailView() {
  const params = useParams<{ id: string }>();
  const applicationId = params.id;

  const [application, setApplication] = useState<ApplicationDetail | null>(null);
  const [status, setStatus] = useState<ApplicationStatus>("UNDER_REVIEW");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const loadApplication = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<{ application: ApplicationDetail }>(`/applications/${applicationId}`);
      setApplication(res.application);
      setStatus(res.application.status);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not load application.",
      });
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    void loadApplication();
  }, [loadApplication]);

  async function handleUpdateStatus(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await api<{ application: ApplicationDetail }>(
        `/applications/${applicationId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status, remarks }),
        }
      );
      setApplication(res.application);
      setRemarks("");
      setFeedback({
        type: "success",
        text: `Status updated to ${STATUS_LABELS[res.application.status]}. The agent can now see this update.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Could not update status.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Link href="/university" className="back-link">
        <ArrowLeft size={15} />
        Back to incoming applications
      </Link>

      {loading ? (
        <div className="card loading-box">Loading application details…</div>
      ) : !application ? (
        <div className="alert alert-error">{feedback?.text || "Application not found."}</div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <h1>{application.student.fullName}</h1>
                <StatusBadge status={application.status} />
              </div>
              <p>
                {application.program.name} ({application.program.degree})
                {application.referenceCode ? ` · Ref: ${application.referenceCode}` : ""}
                {" · Submitted "}
                {formatDate(application.submittedAt)}
              </p>
            </div>
          </div>

          <div className="detail-grid">
            {/* Left column: Student profile + Submitting Agent Card */}
            <aside style={{ display: "grid", gap: 16 }}>
              <div className="card">
                <div className="detail-profile-head">
                  <Avatar
                    src={application.student.avatarUrl}
                    name={application.student.fullName}
                    size={88}
                  />
                  <h2>{application.student.fullName}</h2>
                  <p className="muted text-sm" style={{ marginTop: 4 }}>
                    {application.student.email || "No email provided"}
                  </p>
                </div>

                <div className="info-list">
                  <div className="info-item">
                    <span className="info-label">Phone</span>
                    <span className="info-value">{application.student.phone || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Nationality</span>
                    <span className="info-value">{application.student.nationality || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Passport number</span>
                    <span className="info-value">{application.student.passportNo || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Date of birth</span>
                    <span className="info-value">{formatDate(application.student.dateOfBirth)}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Highest education</span>
                    <span className="info-value">
                      {application.student.highestEducation || "—"}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">GPA / Grade</span>
                    <span className="info-value">{application.student.gpa || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Address</span>
                    <span className="info-value">{application.student.address || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Submitting Agent Attribution Card */}
              <div className="agent-spotlight">
                <div className="agent-spotlight-tag">Submitted by Admission Agent</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <Avatar
                    src={application.submittedBy.avatarUrl}
                    name={application.submittedBy.name}
                    size={46}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 15 }}>
                      {application.submittedBy.name}
                    </div>
                    <div className="text-xs muted" style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <Building2 size={12} />
                      {application.submittedBy.agentProfile?.agencyName ||
                        application.submittedBy.organizationName ||
                        "Independent Agent"}
                    </div>
                  </div>
                </div>

                <div className="info-list" style={{ gap: 8 }}>
                  <div className="text-xs" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <Mail size={13} className="muted" />
                    <span>{application.submittedBy.email}</span>
                  </div>
                  {application.submittedBy.agentProfile?.phone && (
                    <div className="text-xs" style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Phone size={13} className="muted" />
                      <span>{application.submittedBy.agentProfile.phone}</span>
                    </div>
                  )}
                  {application.submittedBy.agentProfile?.country && (
                    <div className="text-xs muted">
                      Country: {application.submittedBy.agentProfile.country}
                    </div>
                  )}
                  {application.submittedBy.agentProfile?.licenseNumber && (
                    <div className="text-xs muted">
                      License: {application.submittedBy.agentProfile.licenseNumber}
                    </div>
                  )}
                </div>
              </div>
            </aside>

            {/* Right column: Program info, Decision form, History timeline */}
            <section style={{ display: "grid", gap: 16 }}>
              <div className="card">
                <h2 style={{ fontSize: 18, marginBottom: 12 }}>Application details</h2>
                <div className="form-grid" style={{ marginBottom: 14 }}>
                  <div className="info-item">
                    <span className="info-label">Program</span>
                    <span className="info-value font-semibold">{application.program.name}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Degree</span>
                    <span className="info-value">{application.program.degree}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Intake</span>
                    <span className="info-value">{application.intake || application.program.intake || "—"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Tuition</span>
                    <span className="info-value">
                      {formatCurrency(application.program.tuitionFee, application.program.currency)}
                    </span>
                  </div>
                </div>

                {application.personalStatement && (
                  <div style={{ paddingTop: 12, borderTop: "1px solid var(--line)" }}>
                    <span className="info-label">Personal statement / Agent cover note</span>
                    <p className="text-sm" style={{ marginTop: 6, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>
                      {application.personalStatement}
                    </p>
                  </div>
                )}
              </div>

              <div className="card">
                <h2 style={{ fontSize: 18, marginBottom: 4 }}>Update application decision</h2>
                <p className="muted text-sm" style={{ marginBottom: 16 }}>
                  Every update is appended to the permanent audit trail visible to the submitting
                  agent.
                </p>

                <form onSubmit={handleUpdateStatus} style={{ display: "grid", gap: 14 }}>
                  <div className="field">
                    <label htmlFor="decision-status">Status</label>
                    <select
                      id="decision-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ApplicationStatus)}
                    >
                      {APPLICATION_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {STATUS_LABELS[opt]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="decision-remarks">Admissions remarks / message to agent</label>
                    <textarea
                      id="decision-remarks"
                      placeholder="e.g. Please upload certified IELTS score report or congrats on your conditional offer…"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                    />
                  </div>

                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? "Saving update…" : "Save status update"}
                    </button>
                  </div>

                  {feedback && (
                    <div
                      className={`alert ${
                        feedback.type === "success" ? "alert-success" : "alert-error"
                      }`}
                      style={{ marginTop: 0 }}
                    >
                      {feedback.text}
                    </div>
                  )}
                </form>
              </div>

              <div className="card">
                <h2 style={{ fontSize: 18, marginBottom: 16 }}>Application history timeline</h2>
                <Timeline items={application.history} />
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}

export default function UniversityApplicationDetailPage() {
  return (
    <AppShell allowedRoles={["UNIVERSITY"]}>{() => <UniversityApplicationDetailView />}</AppShell>
  );
}
