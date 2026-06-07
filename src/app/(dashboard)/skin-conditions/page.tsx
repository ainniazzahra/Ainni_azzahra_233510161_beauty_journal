"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Modal from "@/components/ui/Modal";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import EmptyState from "@/components/ui/EmptyState";
import type { SkinCondition } from "@/types";

const emptyForm = {
  conditionDate: new Date().toISOString().split("T")[0],
  overallRating: "" as "GOOD" | "FAIR" | "POOR" | "",
  description: "",
};

const ratingConfig = {
  GOOD: { label: "Baik", emoji: "😊", color: "border-emerald-500 bg-emerald-50 text-emerald-700" },
  FAIR: { label: "Cukup", emoji: "😐", color: "border-amber-400 bg-amber-50 text-amber-700" },
  POOR: { label: "Kurang", emoji: "😟", color: "border-rose-400 bg-rose-50 text-rose-600" },
};

const badgeClass = {
  GOOD: "badge-good",
  FAIR: "badge-fair",
  POOR: "badge-poor",
};

export default function SkinConditionsPage() {
  const [conditions, setConditions] = useState<SkinCondition[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: "", name: "" });
  const [formData, setFormData] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchConditions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/skin-conditions");
      const data = await res.json();
      setConditions(data);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchConditions(); }, [fetchConditions]);

  const openAdd = () => {
    setEditId(null);
    setFormData(emptyForm);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (cond: SkinCondition) => {
    setEditId(cond.id);
    setFormData({
      conditionDate: new Date(cond.conditionDate).toISOString().split("T")[0],
      overallRating: cond.overallRating,
      description: cond.description || "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.conditionDate) e.conditionDate = "Tanggal wajib diisi";
    if (!formData.overallRating) e.overallRating = "Rating wajib dipilih";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const url = editId ? `/api/skin-conditions/${editId}` : "/api/skin-conditions";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const d = await res.json();
        toast.error(d.message || "Gagal menyimpan catatan");
        return;
      }

      toast.success(editId ? "Catatan berhasil diperbarui" : "Catatan berhasil ditambahkan");
      setFormOpen(false);
      fetchConditions();
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/skin-conditions/${deleteModal.id}`, { method: "DELETE" });
      if (!res.ok) { toast.error("Gagal menghapus catatan"); return; }
      toast.success("Catatan berhasil dihapus");
      setDeleteModal({ open: false, id: "", name: "" });
      fetchConditions();
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">Kondisi Kulit</h1>
          <p className="text-slate-500 text-sm mt-0.5">Pantau kondisi kulit setiap hari</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <span>+</span> Tambah Catatan
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/2 mb-3" />
              <div className="h-8 bg-slate-100 rounded w-1/3 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : conditions.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="✨"
            title="Belum ada catatan kondisi kulit"
            description="Catat bagaimana kondisi kulitmu hari ini!"
            action={<button onClick={openAdd} className="btn-primary">+ Tambah Catatan</button>}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {conditions.map((cond) => {
            const rating = ratingConfig[cond.overallRating];
            return (
              <div
                key={cond.id}
                className="card p-5 hover:shadow-md transition-all animate-slide-up"
              >
                <div className="flex items-start justify-between mb-3">
                  <p className="text-sm font-medium text-slate-500">
                    {format(new Date(cond.conditionDate), "EEEE, dd MMMM yyyy", { locale: id })}
                  </p>
                  <div className="flex gap-1">
                    <button
                      onClick={() => openEdit(cond)}
                      className="p-1.5 rounded-lg hover:bg-primary-50 text-slate-400 hover:text-primary-600 transition-colors text-sm"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => setDeleteModal({
                        open: true, id: cond.id,
                        name: format(new Date(cond.conditionDate), "dd MMM yyyy"),
                      })}
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors text-sm"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-2xl">{rating.emoji}</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${badgeClass[cond.overallRating]}`}>
                    {rating.label}
                  </span>
                </div>

                {cond.description && (
                  <p className="text-sm text-slate-500 line-clamp-2">{cond.description}</p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editId ? "Edit Kondisi Kulit" : "Tambah Catatan Kondisi Kulit"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Tanggal *</label>
            <input
              type="date"
              value={formData.conditionDate}
              onChange={(e) => setFormData((p) => ({ ...p, conditionDate: e.target.value }))}
              className={`input-field ${errors.conditionDate ? "border-rose-400" : ""}`}
            />
            {errors.conditionDate && <p className="text-rose-500 text-xs mt-1">{errors.conditionDate}</p>}
          </div>

          <div>
            <label className="label">Rating Kondisi *</label>
            <div className="grid grid-cols-3 gap-3">
              {(Object.entries(ratingConfig) as [keyof typeof ratingConfig, typeof ratingConfig[keyof typeof ratingConfig]][]).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, overallRating: key }))}
                  className={`flex flex-col items-center gap-1 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    formData.overallRating === key
                      ? cfg.color + " border-2"
                      : "border-slate-200 hover:border-slate-300 text-slate-600"
                  }`}
                >
                  <span className="text-xl">{cfg.emoji}</span>
                  <span>{cfg.label}</span>
                </button>
              ))}
            </div>
            {errors.overallRating && <p className="text-rose-500 text-xs mt-1">{errors.overallRating}</p>}
          </div>

          <div>
            <label className="label">Deskripsi Kondisi</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              className="input-field resize-none"
              rows={3}
              placeholder="Contoh: Kulit terasa lembap, ada jerawat di pipi kiri..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
              Batal
            </button>
            <button type="submit" disabled={submitting} className="btn-primary flex items-center gap-2">
              {submitting && (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {editId ? "Simpan Perubahan" : "Tambah Catatan"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDeleteModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: "", name: "" })}
        onConfirm={handleDelete}
        title="Hapus Catatan"
        message={`Yakin ingin menghapus catatan kondisi kulit tanggal "${deleteModal.name}"?`}
        loading={submitting}
      />
    </div>
  );
}
