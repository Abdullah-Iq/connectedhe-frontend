"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, Plus, Search, Users } from "lucide-react";
import type { ApplicationStats, PaginationMeta, StudentSummary } from "@/types";
import { api, buildQuery } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudentFormModal } from "@/components/features/StudentFormModal";

function AgentDashboard() {
  const [students, setStudents] = useState<StudentSummary[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ page, limit: 12, search });
      const [studentsRes, appsRes] = await Promise.all([
        api<{ students: StudentSummary[]; pagination: PaginationMeta }>(`/students${qs}`),
        api<{ stats: ApplicationStats }>("/agent/applications?limit=1"),
      ]);
      setStudents(studentsRes.students);
      setPagination(studentsRes.pagination);
      setStats(appsRes.stats);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load student directory.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadData]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Student directory</h1>
          <p>
            Manage student profiles with photo, name, and email. Select any student to view their
            submitted application history.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
          <Plus size={16} />
          Add student
        </button>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total students"
          value={stats?.totalStudents ?? students.length}
          hint="Profiles in your portfolio"
          icon={<Users size={16} className="subtle" />}
        />
        <StatCard
          label="Applications submitted"
          value={stats?.total ?? 0}
          hint="Across all universities"
          icon={<FileText size={16} className="subtle" />}
        />
        <StatCard
          label="In review / docs"
          value={(stats?.byStatus.UNDER_REVIEW ?? 0) + (stats?.byStatus.DOCUMENTS_REQUIRED ?? 0)}
          hint="Awaiting action or decision"
        />
        <StatCard
          label="Accepted"
          value={stats?.byStatus.ACCEPTED ?? 0}
          hint="Offers received"
          icon={<CheckCircle2 size={16} style={{ color: "var(--brand)" }} />}
        />
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by student name, email, or nationality…"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
        <Link href="/agent/applications" className="btn btn-secondary">
          <FileText size={15} />
          View all applications
        </Link>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="card loading-box">Loading student profiles…</div>
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Users size={22} />}
          title={search ? "No matching students" : "No students yet"}
          description={
            search
              ? "Try a different name, email, or nationality search term."
              : "Add your first student profile with a photo and email to begin submitting applications to universities."
          }
          action={
            !search ? (
              <button type="button" className="btn btn-primary" onClick={() => setModalOpen(true)}>
                <Plus size={16} />
                Add first student
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="student-grid">
            {students.map((student) => {
              const latestApp = student.applications[0];
              return (
                <Link key={student.id} href={`/agent/students/${student.id}`} className="student-card">
                  <div className="student-card-top">
                    <Avatar src={student.avatarUrl} name={student.fullName} size={56} />
                    <div className="student-card-meta">
                      <div className="student-card-name">{student.fullName}</div>
                      <div className="student-card-email">
                        {student.email || "No email provided"}
                      </div>
                      {(student.nationality || student.highestEducation) && (
                        <div className="text-xs subtle" style={{ marginTop: 4 }}>
                          {[student.nationality, student.highestEducation].filter(Boolean).join(" · ")}
                        </div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    {latestApp ? (
                      <>
                        <div style={{ minWidth: 0 }}>
                          <div className="text-xs subtle">Latest submission</div>
                          <div
                            className="text-sm font-semibold"
                            style={{
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: 180,
                            }}
                          >
                            {latestApp.university.name}
                          </div>
                        </div>
                        <StatusBadge status={latestApp.status} />
                      </>
                    ) : (
                      <span className="badge badge-neutral">Not yet submitted</span>
                    )}
                  </div>

                  <div className="student-card-footer">
                    <span>
                      <strong>{student._count.applications}</strong>{" "}
                      {student._count.applications === 1 ? "submission" : "submissions"} · Added{" "}
                      {formatDate(student.createdAt)}
                    </span>
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        color: "var(--brand)",
                        fontWeight: 600,
                      }}
                    >
                      History <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="card" style={{ marginTop: 16, padding: 0 }}>
              <div className="pagination" style={{ borderTop: "none" }}>
                <span>
                  Page {pagination.page} of {pagination.totalPages} ({pagination.total} students)
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pagination.hasPrev}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    disabled={!pagination.hasNext}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      <StudentFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadData()}
      />
    </>
  );
}

export default function AgentPage() {
  return <AppShell allowedRoles={["AGENT"]}>{() => <AgentDashboard />}</AppShell>;
}
