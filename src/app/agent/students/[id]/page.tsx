"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Edit3, FileText, Plus, Trash2 } from "lucide-react";
import type { StudentDetail } from "@/types";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Timeline } from "@/components/ui/Timeline";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudentFormModal } from "@/components/features/StudentFormModal";
import { SubmitApplicationModal } from "@/components/features/SubmitApplicationModal";

function StudentDetailView() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const studentId = params.id;

  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [applyOpen, setApplyOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api<{ student: StudentDetail }>(`/students/${studentId}`);
      setStudent(res.student);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load student details.");
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    void loadStudent();
  }, [loadStudent]);

  async function handleDelete() {
    if (!student) return;
    const confirmed = window.confirm(
      `Remove ${student.fullName} and all associated application records? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await api(`/students/${student.id}`, { method: "DELETE" });
      router.replace("/agent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete student.");
      setDeleting(false);
    }
  }

  return (
    <>
      <Link href="/agent" className="back-link">
        <ArrowLeft size={15} />
        Back to student directory
      </Link>

      {loading ? (
        <div className="card loading-box">Loading student profile and submission history…</div>
      ) : error || !student ? (
        <div className="alert alert-error">{error || "Student not found."}</div>
      ) : (
        <>
          <div className="page-header">
            <div>
              <h1>{student.fullName}</h1>
              <p>Student profile &amp; complete history of submitted university applications.</p>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(true)}>
                <Edit3 size={15} />
                Edit profile
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setApplyOpen(true)}>
                <Plus size={16} />
                Submit new application
              </button>
            </div>
          </div>

          <div className="detail-grid">
            {/* Student Profile Sidebar */}
            <aside className="card">
              <div className="detail-profile-head">
                <Avatar src={student.avatarUrl} name={student.fullName} size={92} />
                <h2>{student.fullName}</h2>
                <p className="muted text-sm" style={{ marginTop: 4 }}>
                  {student.email || "No email provided"}
                </p>
              </div>

              <div className="info-list">
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">{student.phone || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Nationality</span>
                  <span className="info-value">{student.nationality || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Passport number</span>
                  <span className="info-value">{student.passportNo || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Date of birth</span>
                  <span className="info-value">{formatDate(student.dateOfBirth)}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Gender</span>
                  <span className="info-value">{student.gender || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Highest education</span>
                  <span className="info-value">{student.highestEducation || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">GPA / Grade</span>
                  <span className="info-value">{student.gpa || "—"}</span>
                </div>
                <div className="info-item">
                  <span className="info-label">Address</span>
                  <span className="info-value">{student.address || "—"}</span>
                </div>
                {student.notes && (
                  <div className="info-item">
                    <span className="info-label">Counselor notes</span>
                    <span className="info-value" style={{ whiteSpace: "pre-wrap" }}>
                      {student.notes}
                    </span>
                  </div>
                )}
              </div>

              <div style={{ marginTop: 20, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ width: "100%" }}
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  <Trash2 size={14} />
                  {deleting ? "Removing…" : "Remove student"}
                </button>
              </div>
            </aside>

            {/* Submission History Section */}
            <section style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h2 style={{ fontSize: 20 }}>
                  Submitted applications history ({student.applications.length})
                </h2>
              </div>

              {student.applications.length === 0 ? (
                <EmptyState
                  icon={<FileText size={22} />}
                  title="No applications submitted yet"
                  description="Submit this student to any active university program to start tracking their admission timeline."
                  action={
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setApplyOpen(true)}
                    >
                      <Plus size={16} />
                      Submit first application
                    </button>
                  }
                />
              ) : (
                student.applications.map((app) => (
                  <article key={app.id} className="app-history-card">
                    <div className="app-history-header">
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                          <h3 style={{ fontSize: 18 }}>{app.program.name}</h3>
                          <StatusBadge status={app.status} />
                        </div>
                        <p className="muted text-sm" style={{ marginTop: 4 }}>
                          <strong style={{ color: "var(--ink)" }}>{app.university.name}</strong>
                          {" · "}
                          {app.university.country}
                          {app.university.city ? `, ${app.university.city}` : ""}
                        </p>
                        <p className="subtle text-xs" style={{ marginTop: 6 }}>
                          {app.referenceCode ? `Ref: ${app.referenceCode} · ` : ""}
                          {app.program.degree}
                          {app.intake ? ` · Intake: ${app.intake}` : ""}
                          {" · "}
                          {formatCurrency(app.program.tuitionFee, app.program.currency)}
                          {" · Submitted "}
                          {formatDate(app.submittedAt)}
                        </p>
                      </div>
                    </div>

                    <div className="app-history-body">
                      {app.personalStatement && (
                        <div style={{ marginBottom: 16 }}>
                          <div className="info-label" style={{ marginBottom: 4 }}>
                            Personal statement / cover note
                          </div>
                          <p className="text-sm" style={{ lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
                            {app.personalStatement}
                          </p>
                        </div>
                      )}

                      <div className="info-label" style={{ marginBottom: 12 }}>
                        Status timeline
                      </div>
                      <Timeline items={app.history} />
                    </div>
                  </article>
                ))
              )}
            </section>
          </div>

          <StudentFormModal
            open={editOpen}
            initialStudent={student}
            onClose={() => setEditOpen(false)}
            onSaved={() => void loadStudent()}
          />

          <SubmitApplicationModal
            open={applyOpen}
            studentId={student.id}
            studentName={student.fullName}
            onClose={() => setApplyOpen(false)}
            onSubmitted={() => void loadStudent()}
          />
        </>
      )}
    </>
  );
}

export default function StudentDetailPage() {
  return <AppShell allowedRoles={["AGENT"]}>{() => <StudentDetailView />}</AppShell>;
}
