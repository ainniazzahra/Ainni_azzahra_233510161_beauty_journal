"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/ui/Modal";
import ConfirmDeleteModal from "@/components/ui/ConfirmDeleteModal";
import EmptyState from "@/components/ui/EmptyState";
import { PRODUCT_CATEGORIES } from "@/types";
import type { SkincareProduct } from "@/types";

const emptyForm = {
  productName: "",
  brand: "",
  category: "",
  ingredients: "",
  description: "",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<SkincareProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [deleteModal, setDeleteModal] = useState<{ open: boolean; id: string; name: string }>({
    open: false, id: "", name: "",
  });
  const [formData, setFormData] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/products${search ? `?search=${encodeURIComponent(search)}` : ""}`);
      const data = await res.json();
      setProducts(data);
    } catch {
      toast.error("Gagal memuat produk");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const openAdd = () => {
    setEditId(null);
    setFormData(emptyForm);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (p: SkincareProduct) => {
    setEditId(p.id);
    setFormData({
      productName: p.productName,
      brand: p.brand,
      category: p.category,
      ingredients: p.ingredients || "",
      description: p.description || "",
    });
    setErrors({});
    setFormOpen(true);
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!formData.productName.trim()) e.productName = "Nama produk wajib diisi";
    if (!formData.brand.trim()) e.brand = "Brand wajib diisi";
    if (!formData.category) e.category = "Kategori wajib dipilih";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSubmitting(true);
    try {
      const url = editId ? `/api/products/${editId}` : "/api/products";
      const method = editId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const d = await res.json();
        toast.error(d.message || "Gagal menyimpan produk");
        return;
      }

      toast.success(editId ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");
      setFormOpen(false);
      fetchProducts();
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/products/${deleteModal.id}`, { method: "DELETE" });
      if (!res.ok) { toast.error("Gagal menghapus produk"); return; }
      toast.success("Produk berhasil dihapus");
      setDeleteModal({ open: false, id: "", name: "" });
      fetchProducts();
    } catch {
      toast.error("Terjadi kesalahan");
    } finally {
      setSubmitting(false);
    }
  };

  const categoryColors: Record<string, string> = {
    Cleanser: "bg-blue-100 text-blue-700",
    Toner: "bg-cyan-100 text-cyan-700",
    Serum: "bg-purple-100 text-purple-700",
    Moisturizer: "bg-green-100 text-green-700",
    Sunscreen: "bg-amber-100 text-amber-700",
    Treatment: "bg-rose-100 text-rose-700",
    "Eye Cream": "bg-indigo-100 text-indigo-700",
    Mask: "bg-fuchsia-100 text-fuchsia-700",
    Exfoliator: "bg-orange-100 text-orange-700",
    Other: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-800">Produk Skincare</h1>
          <p className="text-slate-500 text-sm mt-0.5">Kelola koleksi skincare-mu</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <span>+</span> Tambah Produk
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari produk, brand, atau kategori..."
          className="input-field pl-10"
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-2" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="🧴"
            title="Belum ada produk"
            description={search ? "Produk tidak ditemukan. Coba kata kunci lain." : "Tambahkan produk skincare pertamamu!"}
            action={
              !search ? (
                <button onClick={openAdd} className="btn-primary">
                  + Tambah Produk
                </button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="card p-5 hover:shadow-md transition-all hover:-translate-y-0.5 animate-slide-up"
            >
              <div className="flex items-start justify-between mb-3">
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    categoryColors[p.category] || "bg-slate-100 text-slate-600"
                  }`}
                >
                  {p.category}
                </span>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEdit(p)}
                    className="p-1.5 rounded-lg hover:bg-primary-50 text-slate-400 hover:text-primary-600 transition-colors text-sm"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  <button
                    onClick={() => setDeleteModal({ open: true, id: p.id, name: p.productName })}
                    className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors text-sm"
                    title="Hapus"
                  >
                    🗑️
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-slate-800 mb-1">{p.productName}</h3>
              <p className="text-sm text-slate-500 mb-3">{p.brand}</p>
              {p.ingredients && (
                <p className="text-xs text-slate-400 line-clamp-2">
                  <span className="font-medium text-slate-500">Kandungan: </span>
                  {p.ingredients}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editId ? "Edit Produk" : "Tambah Produk Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Nama Produk *</label>
            <input
              type="text"
              value={formData.productName}
              onChange={(e) => setFormData((p) => ({ ...p, productName: e.target.value }))}
              className={`input-field ${errors.productName ? "border-rose-400" : ""}`}
              placeholder="Contoh: Gentle Foam Cleanser"
            />
            {errors.productName && <p className="text-rose-500 text-xs mt-1">{errors.productName}</p>}
          </div>

          <div>
            <label className="label">Brand *</label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData((p) => ({ ...p, brand: e.target.value }))}
              className={`input-field ${errors.brand ? "border-rose-400" : ""}`}
              placeholder="Contoh: CeraVe, The Ordinary"
            />
            {errors.brand && <p className="text-rose-500 text-xs mt-1">{errors.brand}</p>}
          </div>

          <div>
            <label className="label">Kategori *</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
              className={`input-field ${errors.category ? "border-rose-400" : ""}`}
            >
              <option value="">Pilih kategori...</option>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            {errors.category && <p className="text-rose-500 text-xs mt-1">{errors.category}</p>}
          </div>

          <div>
            <label className="label">Kandungan Utama</label>
            <input
              type="text"
              value={formData.ingredients}
              onChange={(e) => setFormData((p) => ({ ...p, ingredients: e.target.value }))}
              className="input-field"
              placeholder="Contoh: Niacinamide, Hyaluronic Acid"
            />
          </div>

          <div>
            <label className="label">Deskripsi</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
              className="input-field resize-none"
              rows={3}
              placeholder="Catatan tambahan tentang produk ini..."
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
              {editId ? "Simpan Perubahan" : "Tambah Produk"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <ConfirmDeleteModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, id: "", name: "" })}
        onConfirm={handleDelete}
        title="Hapus Produk"
        message={`Yakin ingin menghapus "${deleteModal.name}"? Semua catatan pemakaian terkait juga akan terhapus.`}
        loading={submitting}
      />
    </div>
  );
}
