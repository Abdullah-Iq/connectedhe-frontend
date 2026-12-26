"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, FileText, LayoutDashboard, Search } from "lucide-react";
import type {
  ApplicationDetail,
  ApplicationStats,
  ApplicationStatus,
  PaginationMeta,
} from "@/types";
import { api, buildQuery } from "@/lib/api";
import { APPLICATION_STATUS_OPTIONS, STATUS_LABELS, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatCard } from "@/components/ui/StatCard";
import { EmptyState } from "@/components/ui/EmptyState";

function UniversityDashboard() {
  const [applications, setApplications] = useState<ApplicationDetail[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [stats, setStats] = useState<ApplicationStats | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ page, limit: 15, search, status });
      const res = await api<{
        applications: ApplicationDetail[];
        stats: ApplicationStats;
        pagination: PaginationMeta;
      }>(`/university/applications${qs}`);
      setApplications(res.applications);
      setStats(res.stats);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load incoming applications.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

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
          <h1>Incoming applications</h1>
          <p>
            Review students who applied to your institution alongside the verified admission agent
            who submitted each application.
          </p>
        </div>
        <Link href="/university/programs" className="btn btn-primary">
          <BookOpen size={16} />
          Manage programs
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total applications"
          value={stats?.total ?? 0}
          hint="Submitted by agents"
          icon={<FileText size={16} className="subtle" />}
        />
        <StatCard
          label="New / Submitted"
          value={stats?.byStatus.SUBMITTED ?? 0}
          hint="Awaiting initial review"
          icon={<LayoutDashboard size={16} className="subtle" />}
        />
        <StatCard
          label="Accepted"
          value={stats?.byStatus.ACCEPTED ?? 0}
          hint="Offers issued"
          icon={<CheckCircle2 size={16} style={{ color: "var(--brand)" }} />}
        />
        <StatCard
          label="Active programs"
          value={stats?.activePrograms ?? 0}
          hint="Open to agents"
          icon={<BookOpen size={16} className="subtle" />}
        />
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by student, email, program, or agent name…"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>

        <select
          className="filter-select"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value as ApplicationStatus | "");
          }}
        >
          <option value="">All statuses</option>
          {APPLICATION_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="card loading-box">Loading applications…</div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<FileText size={22} />}
          title={search || status ? "No matching applications" : "No applications received yet"}
          description={
            search || status
              ? "Try clearing your search or status filter."
              : "Publish active academic programs so admission agents can start submitting students to your university."
          }
          action={
            !search && !status ? (
              <Link href="/university/programs" className="btn btn-primary">
                <BookOpen size={16} />
                Publish a program
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="card card-flush">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Program</th>
                  <th>Applied by (Agent)</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => {
                  const agencyName =
                    app.submittedBy.agentProfile?.agencyName ||
                    app.submittedBy.organizationName ||
                    "Independent Agent";

                  return (
                    <tr key={app.id}>
                      <td>
                        <div className="person-cell">
                          <Avatar
                            src={app.student.avatarUrl}
                            name={app.student.fullName}
                            size={42}
                          />
                          <div>
                            <div className="person-cell-name">{app.student.fullName}</div>
                            <div className="person-cell-sub">{app.student.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="person-cell-name">{app.program.name}</div>
                        <div className="person-cell-sub">
                          {app.program.degree}
                          {app.intake ? ` · ${app.intake}` : ""}
                        </div>
                      </td>
                      <td>
                        <div className="person-cell-name">{app.submittedBy.name}</div>
                        <div className="person-cell-sub">
                          {agencyName} · {app.submittedBy.email}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="text-sm muted">{formatDate(app.submittedAt)}</td>
                      <td style={{ textAlign: "right" }}>
                        <Link
                          href={`/university/applications/${app.id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          Review
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="pagination">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} applications)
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
          )}
        </div>
      )}
    </>
  );
}

export default function UniversityPage() {
  return <AppShell allowedRoles={["UNIVERSITY"]}>{() => <UniversityDashboard />}</AppShell>;
}
