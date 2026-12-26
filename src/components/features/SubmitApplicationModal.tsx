"use client";

import { useEffect, useState } from "react";
import type { Program } from "@/types";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";

interface SubmitApplicationModalProps {
  open: boolean;
  studentId: string;
  studentName: string;
  onClose: () => void;
  onSubmitted: () => void;
}

export function SubmitApplicationModal({
  open,
  studentId,
  studentName,
  onClose,
  onSubmitted,
}: SubmitApplicationModalProps) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(false);
  const [programId, setProgramId] = useState("");
  const [intake, setIntake] = useState("");
  const [personalStatement, setPersonalStatement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setProgramId("");
    setIntake("");
    setPersonalStatement("");
    setLoadingPrograms(true);

    api<{ programs: Program[] }>("/programs?limit=100")
      .then((res) => {
        setPrograms(res.programs);
        if (res.programs.length > 0) {
          setProgramId(res.programs[0].id);
          setIntake(res.programs[0].intake || "");
        }
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not load available programs.");
      })
      .finally(() => setLoadingPrograms(false));
  }, [open]);

  const selectedProgram = programs.find((p) => p.id === programId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!programId) {
      setError("Please select a university program.");
      return;
    }
    setError("");
    setSubmitting(true);

    try {
      await api("/applications", {
        method: "POST",
        body: JSON.stringify({
          studentId,
          programId,
          intake,
          personalStatement,
        }),
      });
      onSubmitted();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Submit university application"
      subtitle={`Applying on behalf of ${studentName}. Your agency details will be attached for the university.`}
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          {loadingPrograms ? (
            <div className="loading-box">Loading active university programs…</div>
          ) : programs.length === 0 ? (
            <div className="alert alert-error">
              No active university programs are available yet. A university needs to publish a program first.
            </div>
          ) : (
            <div className="form-grid">
              <div className="field field-full">
                <label htmlFor="app-program">University &amp; program *</label>
                <select
                  id="app-program"
                  required
                  value={programId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setProgramId(nextId);
                    const found = programs.find((p) => p.id === nextId);
                    if (found?.intake) setIntake(found.intake);
                  }}
                >
                  {programs.map((program) => (
                    <option key={program.id} value={program.id}>
                      {program.university.name} — {program.name} ({program.degree})
                    </option>
                  ))}
                </select>
              </div>

              {selectedProgram && (
                <div
                  className="field-full"
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    background: "var(--surface-alt)",
                    fontSize: 13,
                    color: "var(--muted)",
                  }}
                >
                  <strong style={{ color: "var(--ink)" }}>{selectedProgram.university.name}</strong>
                  {" · "}
                  {selectedProgram.university.country}
                  {selectedProgram.university.city ? `, ${selectedProgram.university.city}` : ""}
                  <br />
                  {formatCurrency(selectedProgram.tuitionFee, selectedProgram.currency)}
                  {selectedProgram.duration ? ` · ${selectedProgram.duration}` : ""}
                  {selectedProgram.intake ? ` · Default intake: ${selectedProgram.intake}` : ""}
                </div>
              )}

              <div className="field field-full">
                <label htmlFor="app-intake">Preferred intake</label>
                <input
                  id="app-intake"
                  placeholder="e.g. Fall 2027"
                  value={intake}
                  onChange={(e) => setIntake(e.target.value)}
                />
              </div>

              <div className="field field-full">
                <label htmlFor="app-statement">Personal statement / Agent cover note</label>
                <textarea
                  id="app-statement"
                  placeholder="Summarize academic strengths, English proficiency, and motivation…"
                  value={personalStatement}
                  onChange={(e) => setPersonalStatement(e.target.value)}
                />
              </div>
            </div>
          )}

          {error && <div className="alert alert-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || programs.length === 0 || loadingPrograms}
          >
            {submitting ? "Submitting…" : "Submit application"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
