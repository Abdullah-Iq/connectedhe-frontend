"use client";

import { useEffect, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import type { StudentDetail } from "@/types";
import { api } from "@/lib/api";
import { Modal } from "@/components/ui/Modal";
import { Avatar } from "@/components/ui/Avatar";

interface StudentFormModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (studentId: string) => void;
  initialStudent?: StudentDetail | null;
}

const MAX_IMAGE_BYTES = 350 * 1024;

export function StudentFormModal({
  open,
  onClose,
  onSaved,
  initialStudent,
}: StudentFormModalProps) {
  const isEdit = Boolean(initialStudent);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [nationality, setNationality] = useState("");
  const [passportNo, setPassportNo] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("");
  const [highestEducation, setHighestEducation] = useState("");
  const [gpa, setGpa] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (initialStudent) {
      setFullName(initialStudent.fullName || "");
      setEmail(initialStudent.email || "");
      setPhone(initialStudent.phone || "");
      setAvatarUrl(initialStudent.avatarUrl || "");
      setNationality(initialStudent.nationality || "");
      setPassportNo(initialStudent.passportNo || "");
      setDateOfBirth(initialStudent.dateOfBirth ? initialStudent.dateOfBirth.slice(0, 10) : "");
      setGender(initialStudent.gender || "");
      setHighestEducation(initialStudent.highestEducation || "");
      setGpa(initialStudent.gpa || "");
      setAddress(initialStudent.address || "");
      setNotes(initialStudent.notes || "");
    } else {
      setFullName("");
      setEmail("");
      setPhone("");
      setAvatarUrl("");
      setNationality("");
      setPassportNo("");
      setDateOfBirth("");
      setGender("");
      setHighestEducation("");
      setGpa("");
      setAddress("");
      setNotes("");
    }
  }, [open, initialStudent]);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a PNG, JPG, or WebP image file.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Profile photo must be under 350KB. You can also paste an image URL.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const payload = {
      fullName,
      email,
      phone,
      avatarUrl,
      nationality,
      passportNo,
      dateOfBirth,
      gender,
      highestEducation,
      gpa,
      address,
      notes,
    };

    try {
      if (isEdit && initialStudent) {
        const res = await api<{ student: { id: string } }>(`/students/${initialStudent.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        onSaved(res.student.id);
      } else {
        const res = await api<{ student: { id: string } }>("/students", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        onSaved(res.student.id);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save student profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit student profile" : "Add a new student"}
      subtitle="Create a reusable B2B student profile with photo to submit across universities."
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="avatar-uploader" style={{ marginBottom: 18 }}>
            <Avatar src={avatarUrl || undefined} name={fullName || "Student"} size={64} />
            <div className="avatar-uploader-controls">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} />
                  Upload photo
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setAvatarUrl("")}
                  >
                    <X size={14} />
                    Remove
                  </button>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleFileSelect}
                  hidden
                />
              </div>
              <input
                type="text"
                placeholder="Or paste image URL (https://...)"
                value={avatarUrl.startsWith("data:") ? "" : avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                style={{
                  height: 36,
                  padding: "0 10px",
                  borderRadius: 8,
                  border: "1px solid var(--line-strong)",
                  fontSize: 13,
                }}
              />
              <span className="text-xs subtle">PNG, JPG, or WebP up to 350KB.</span>
            </div>
          </div>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="s-name">Full name *</label>
              <input
                id="s-name"
                required
                minLength={2}
                placeholder="e.g. Amira Hassan"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-email">Student email *</label>
              <input
                id="s-email"
                type="email"
                required
                placeholder="student@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-phone">Phone</label>
              <input
                id="s-phone"
                placeholder="+1 555 019 2834"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-nat">Nationality</label>
              <input
                id="s-nat"
                placeholder="e.g. Pakistan, India, Nigeria"
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-passport">Passport number</label>
              <input
                id="s-passport"
                placeholder="e.g. A9823410"
                value={passportNo}
                onChange={(e) => setPassportNo(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-dob">Date of birth</label>
              <input
                id="s-dob"
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-edu">Highest education</label>
              <input
                id="s-edu"
                placeholder="e.g. A-Levels / BSc Software Eng"
                value={highestEducation}
                onChange={(e) => setHighestEducation(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-gpa">GPA / Grade</label>
              <input
                id="s-gpa"
                placeholder="e.g. 3.8 / 4.0 or 88%"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="s-gender">Gender</label>
              <select id="s-gender" value={gender} onChange={(e) => setGender(e.target.value)}>
                <option value="">Prefer not to specify</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="s-address">City / Address</label>
              <input
                id="s-address"
                placeholder="Current residential address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="field field-full">
              <label htmlFor="s-notes">Counselor notes</label>
              <textarea
                id="s-notes"
                placeholder="Scholarship preferences, IELTS/TOEFL score, visa notes…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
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
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create student profile"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
