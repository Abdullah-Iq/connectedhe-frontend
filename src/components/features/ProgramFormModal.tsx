"use client";

import { useEffect, useState } from "react";
import type { Program } from "@/types";
import { api } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";

interface ProgramFormModalProps {
  open: boolean;
  initialProgram?: Program | null;
  onClose: () => void;
  onSaved: () => void;
}

export function ProgramFormModal({
  open,
  initialProgram,
  onClose,
  onSaved,
}: ProgramFormModalProps) {
  const isEdit = Boolean(initialProgram);
  const [name, setName] = useState("");
  const [degree, setDegree] = useState("Bachelor's");
  const [tuitionFee, setTuitionFee] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [duration, setDuration] = useState("");
  const [intake, setIntake] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (initialProgram) {
      setName(initialProgram.name);
      setDegree(initialProgram.degree);
      setTuitionFee(initialProgram.tuitionFee !== null ? String(initialProgram.tuitionFee) : "");
      setCurrency(initialProgram.currency || "USD");
      setDuration(initialProgram.duration || "");
      setIntake(initialProgram.intake || "");
      setDescription(initialProgram.description || "");
      setIsActive(initialProgram.isActive);
    } else {
      setName("");
      setDegree("Bachelor's");
      setTuitionFee("");
      setCurrency("USD");
      setDuration("");
      setIntake("");
      setDescription("");
      setIsActive(true);
    }
  }, [open, initialProgram]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      name,
      degree,
      tuitionFee: tuitionFee ? Number(tuitionFee) : undefined,
      currency,
      duration,
      intake,
      description,
      isActive,
    };

    try {
      if (isEdit && initialProgram) {
        await api(`/programs/${initialProgram.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await api("/programs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save program.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit academic program" : "Publish new program"}
      subtitle="Active programs appear immediately to verified admission agents."
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field field-full">
              <label htmlFor="p-name">Program name *</label>
              <input
                id="p-name"
                required
                placeholder="e.g. BSc Computer Science"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="p-degree">Degree level *</label>
              <select id="p-degree" value={degree} onChange={(e) => setDegree(e.target.value)}>
                <option value="Foundation">Foundation</option>
                <option value="Diploma">Diploma</option>
                <option value="Bachelor's">Bachelor&apos;s</option>
                <option value="Master's">Master&apos;s</option>
                <option value="PhD">PhD</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="p-intake">Upcoming intake</label>
              <input
                id="p-intake"
                placeholder="e.g. Fall 2027"
                value={intake}
                onChange={(e) => setIntake(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="p-tuition">Annual tuition fee</label>
              <input
                id="p-tuition"
                type="number"
                min="0"
                step="100"
                placeholder="25000"
                value={tuitionFee}
                onChange={(e) => setTuitionFee(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="p-currency">Currency</label>
              <select id="p-currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="EUR">EUR</option>
                <option value="CAD">CAD</option>
                <option value="AUD">AUD</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="p-duration">Duration</label>
              <input
                id="p-duration"
                placeholder="e.g. 3 Years"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="p-status">Visibility</label>
              <select
                id="p-status"
                value={isActive ? "active" : "inactive"}
                onChange={(e) => setIsActive(e.target.value === "active")}
              >
                <option value="active">Active (accepting agents)</option>
                <option value="inactive">Hidden (paused)</option>
              </select>
            </div>

            <div className="field field-full">
              <label htmlFor="p-desc">Description &amp; entry requirements</label>
              <textarea
                id="p-desc"
                placeholder="Overview, English score requirements, prerequisites…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving…" : isEdit ? "Update program" : "Publish program"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
