"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Edit3, Plus } from "lucide-react";
import type { Program } from "@/types";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { AppShell } from "@/components/layout/AppShell";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProgramFormModal } from "@/components/features/ProgramFormModal";

function UniversityProgramsView() {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Program | null>(null);

  const loadPrograms = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api<{ programs: Program[] }>("/programs/mine");
      setPrograms(res.programs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load programs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPrograms();
  }, [loadPrograms]);

  async function toggleActive(program: Program) {
    try {
      await api(`/programs/${program.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !program.isActive }),
      });
      await loadPrograms();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update program.");
    }
  }

  return (
    <>
      <Link href="/university" className="back-link">
        <ArrowLeft size={15} />
        Back to incoming applications
      </Link>

      <div className="page-header">
        <div>
          <h1>Academic programs</h1>
          <p>Publish and manage degree programs that admission agents can apply students to.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} />
          Add program
        </button>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="card loading-box">Loading your programs…</div>
      ) : programs.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={22} />}
          title="No programs published yet"
          description="Create your first program so verified admission agents can submit student applications."
          action={
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} />
              Publish first program
            </button>
          }
        />
      ) : (
        <div className="program-grid">
          {programs.map((program) => (
            <article key={program.id} className="card" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                <div>
                  <h3 style={{ fontSize: 17 }}>{program.name}</h3>
                  <p className="muted text-xs" style={{ marginTop: 3 }}>
                    {program.degree}
                    {program.duration ? ` · ${program.duration}` : ""}
                    {program.intake ? ` · ${program.intake}` : ""}
                  </p>
                </div>
                <span className={`badge ${program.isActive ? "badge-accepted" : "badge-neutral"}`}>
                  {program.isActive ? "Active" : "Paused"}
                </span>
              </div>

              {program.description && (
                <p className="muted text-sm" style={{ lineHeight: 1.5 }}>
                  {program.description}
                </p>
              )}

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 12,
                  borderTop: "1px solid var(--line)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <div>
                  <div className="text-sm font-bold">
                    {formatCurrency(program.tuitionFee, program.currency)}
                  </div>
                  <div className="text-xs subtle">
                    {program._count?.applications ?? 0} applications
                  </div>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      setEditing(program);
                      setModalOpen(true);
                    }}
                  >
                    <Edit3 size={13} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void toggleActive(program)}
                  >
                    {program.isActive ? "Pause" : "Activate"}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProgramFormModal
        open={modalOpen}
        initialProgram={editing}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadPrograms()}
      />
    </>
  );
}

export default function UniversityProgramsPage() {
  return <AppShell allowedRoles={["UNIVERSITY"]}>{() => <UniversityProgramsView />}</AppShell>;
}
