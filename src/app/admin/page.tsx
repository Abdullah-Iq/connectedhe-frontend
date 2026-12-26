"use client";

import { useEffect, useState } from "react";
import { BookOpen, Building2, FileText, Users } from "lucide-react";
import type { ApplicationStatus } from "@/types";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Avatar } from "@/components/ui/Avatar";

interface AdminOverview {
  stats: {
    agentsCount: number;
    universitiesCount: number;
    studentsCount: number;
    programsCount: number;
    applicationsCount: number;
  };
  recentApplications: Array<{
    id: string;
    referenceCode: string | null;
    status: ApplicationStatus;
    submittedAt: string;
    student: { id: string; fullName: string; email: string | null; avatarUrl: string | null };
    university: { id: string; name: string };
    program: { id: string; name: string };
    submittedBy: { id: string; name: string; organizationName: string | null; email: string };
  }>;
}

function AdminDashboard() {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<AdminOverview>("/admin/overview")
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : "Could not load overview."));
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <div className="card loading-box">Loading platform overview…</div>;

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Platform overview</h1>
          <p>Read-only operational snapshot across all admission agents and universities.</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Admission agents"
          value={data.stats.agentsCount}
          icon={<Users size={16} className="subtle" />}
        />
        <StatCard
          label="Universities"
          value={data.stats.universitiesCount}
          icon={<Building2 size={16} className="subtle" />}
        />
        <StatCard
          label="Active programs"
          value={data.stats.programsCount}
          icon={<BookOpen size={16} className="subtle" />}
        />
        <StatCard
          label="Applications"
          value={data.stats.applicationsCount}
          hint={`${data.stats.studentsCount} total students`}
          icon={<FileText size={16} className="subtle" />}
        />
      </div>

      <div className="card card-flush">
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--line)" }}>
          <h2 style={{ fontSize: 17 }}>Recent submissions</h2>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>University &amp; program</th>
                <th>Agent</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {data.recentApplications.map((app) => (
                <tr key={app.id}>
                  <td>
                    <div className="person-cell">
                      <Avatar src={app.student.avatarUrl} name={app.student.fullName} size={36} />
                      <div>
                        <div className="person-cell-name">{app.student.fullName}</div>
                        <div className="person-cell-sub">{app.student.email || "—"}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="person-cell-name">{app.program.name}</div>
                    <div className="person-cell-sub">{app.university.name}</div>
                  </td>
                  <td>
                    <div className="person-cell-name">{app.submittedBy.name}</div>
                    <div className="person-cell-sub">
                      {app.submittedBy.organizationName || app.submittedBy.email}
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="text-sm muted">{formatDate(app.submittedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export default function AdminPage() {
  return <AppShell allowedRoles={["SUPER_ADMIN"]}>{() => <AdminDashboard />}</AppShell>;
}
