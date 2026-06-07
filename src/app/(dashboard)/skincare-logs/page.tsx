"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Modal from "@/components/ui/Modal";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import EmptyState from "@/components/ui/EmptyState";
import type { SkincareLog, SkincareProduct } from "@/types";

const emptyForm = {
  productId: "",
  session: "" as "MORNING" | "EVENING" | "",
  usageDate: new Date().toISOString().split("T")[0],
  notes: "",
};

export default function SkincareLogsPage() {
  const [logs, setLogs] = useState<SkincareLog[]>([]);
  const [products, setProducts] = useState<SkincareProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, id: "", name: "" });
  const [formData, setFormData] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [logsRes, productsRes] = await Promise.all([
        fetch("/api/skincare-logs"),
        fetch("/api/products"),
      ]);
      const [logsData, productsData] = await Promise.all([
        logsRes.json(),
        productsRes.json(),
      ]);
      setLogs(logsData);
      setProducts(productsData);
    } catch {
      toast.error("Gagal memuat data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openAdd = () => {
    setEditId(null);
    setFormData(emptyForm);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (log: SkincareLog) => {
    setEditId(log.id);
    setFormData({
      productId: log.productId,
      session: log.session,
      usageDate: new Date(log.usageDate).toISOString().split("T")[0],
      notes: log.notes || "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.productId) e.productId = "Produk wajib dipilih";
    if (!formData.session) e.session = "Sesi wajib dipilih";
    if (!formData.usageDate) e.usageDate = "Tanggal wajib diisi";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const url = editId ? `/api/skincare-logs/${editId}` : "/api/skincare-logs";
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
      fetchData();
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/skincare-logs/${deleteModal.id}`, { method: "DELETE" });
      if (!res.ok) { toast.error("Gagal menghapus catatan"); return; }
      toast.success("Catatan berhasil dihapus");
      setDeleteModal({ open: false, id: "", name: "" });
      fetchData();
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
          <h1 className="text-2xl font-display font-bold text-slate-800">Catatan Pemakaian</h1>
          <p className="text-slate-500 text-sm mt-0.5">Rekam rutinitas skincare harian</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <span>+</span> Tambah Catatan
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-4">
              <div className="w-10 h-10 bg-slate-200 rounded-xl" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-slate-100 rounded w-1/4" />
              </div>
            </div>
          ))}
        </div>
      ) : logs.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="📝"
            title="Belum ada catatan pemakaian"
            description="Mulai catat rutinitas skincare harianmu!"
            action={<button onClick={openAdd} className="btn-primary">+ Tambah Catatan</button>}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="card p-4 hover:shadow-md transition-all animate-slide-up flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center text-lg flex-shrink-0">
                {log.session === "MORNING" ? "☀️" : "🌙"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-slate-800 text-sm truncate">
                    {log.product?.productName}
                  </p>
                  <span className={log.session === "MORNING" ? "badge-morning" : "badge-evening"}>
                    {log.session === "MORNING" ? "Morning" : "Evening"}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  {format(new Date(log.usageDate), "EEEE, dd MMMM yyyy", { locale: id })}
                </p>
                {log.notes && (
                  <p className="text-xs text-slate-500 mt-1 truncate">{log.notes}</p>
                )}
              </div>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => openEdit(log)}
                  className="p-1.5 rounded-lg hover:bg-primary-50 text-slate-400 hover:text-primary-600 transition-colors"
                >
                  ✏️
                </button>
                <button
                  onClick={() => setDeleteModal({ open: true, id: log.id, name: log.product?.productName || "" })}
                  className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editId ? "Edit Catatan" : "Tambah Catatan Pemakaian"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Produk Skincare *</label>
            {products.length === 0 ? (
              <p className="text-sm text-slate-500 bg-amber-50 p-3 rounded-xl border border-amber-100">
                ⚠️ Belum ada produk. Tambahkan produk terlebih dahulu.
              </p>
            ) : (
              <select
                value={formData.productId}
                onChange={(e) => setFormData((p) => ({ ...p, productId: e.target.value }))}
                className={`input-field ${errors.productId ? "border-rose-400" : ""}`}
              >
                <option value="">Pilih produk...</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.productName} ({p.brand})
                  </option>
                ))}
              </select>
            )}
            {errors.productId && <p className="text-rose-500 text-xs mt-1">{errors.productId}</p>}
          </div>

          <div>
            <label className="label">Sesi *</label>
            <div className="grid grid-cols-2 gap-3">
              {(["MORNING", "EVENING"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setFormData((p) => ({ ...p, session: s }))}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all ${
                    formData.session === s
                      ? "border-primary-500 bg-primary-50 text-primary-700"
                      : "border-slate-200 hover:border-primary-300 text-slate-600"
                  }`}
                >
                  {s === "MORNING" ? "☀️ Morning" : "🌙 Evening"}
                </button>
              ))}
            </div>
            {errors.session && <p className="text-rose-500 text-xs mt-1">{errors.session}</p>}
          </div>

          <div>
            <label className="label">Tanggal Pemakaian *</label>
            <input
              type="date"
              value={formData.usageDate}
              onChange={(e) => setFormData((p) => ({ ...p, usageDate: e.target.value }))}
              className={`input-field ${errors.usageDate ? "border-rose-400" : ""}`}
            />
            {errors.usageDate && <p className="text-rose-500 text-xs mt-1">{errors.usageDate}</p>}
          </div>

          <div>
            <label className="label">Catatan Tambahan</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData((p) => ({ ...p, notes: e.target.value }))}
              className="input-field resize-none"
              rows={3}
              placeholder="Reaksi kulit, hal yang perlu dicatat..."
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
        message={`Yakin ingin menghapus catatan pemakaian "${deleteModal.name}"?`}
        loading={submitting}
      />
    </div>
  );
}
