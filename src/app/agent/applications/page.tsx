"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, Search } from "lucide-react";
import type { ApplicationDetail, ApplicationStatus, PaginationMeta } from "@/types";
import { api, buildQuery } from "@/lib/api";
import { APPLICATION_STATUS_OPTIONS, STATUS_LABELS, formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { EmptyState } from "@/components/ui/EmptyState";

function AgentApplicationsView() {
  const [applications, setApplications] = useState<ApplicationDetail[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "">("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ page, limit: 15, search, status });
      const res = await api<{
        applications: ApplicationDetail[];
        pagination: PaginationMeta;
      }>(`/agent/applications${qs}`);
      setApplications(res.applications);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadApplications();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadApplications]);

  return (
    <>
      <div className="page-header">
        <div>
          <h1>All submitted applications</h1>
          <p>Track every student application across partner universities and status updates.</p>
        </div>
        <Link href="/agent" className="btn btn-secondary">
          Back to students
        </Link>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={16} />
          <input
            placeholder="Search by ref, student, program, or university…"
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
          title="No applications found"
          description="Open any student in your directory to submit an application to a university program."
          action={
            <Link href="/agent" className="btn btn-primary">
              Go to student directory
            </Link>
          }
        />
      ) : (
        <div className="card card-flush">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Reference</th>
                  <th>University &amp; program</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th style={{ textAlign: "right" }}>History</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="person-cell">
                        <Avatar src={app.student.avatarUrl} name={app.student.fullName} size={38} />
                        <div>
                          <div className="person-cell-name">{app.student.fullName}</div>
                          <div className="person-cell-sub">{app.student.email || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold muted">
                        {app.referenceCode || "—"}
                      </span>
                    </td>
                    <td>
                      <div className="person-cell-name">{app.program.name}</div>
                      <div className="person-cell-sub">
                        {app.university.name} · {app.university.country}
                      </div>
                    </td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="text-sm muted">{formatDate(app.submittedAt)}</td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        href={`/agent/students/${app.student.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        View history
                      </Link>
                    </td>
                  </tr>
                ))}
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

export default function AgentApplicationsPage() {
  return <AppShell allowedRoles={["AGENT"]}>{() => <AgentApplicationsView />}</AppShell>;
}
