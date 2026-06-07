"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import EmptyState from "@/components/ui/EmptyState";
import type { SkincareLog, SkinCondition } from "@/types";

interface HistoryData {
  logs: SkincareLog[];
  conditions: SkinCondition[];
}

const ratingLabel = { GOOD: "Baik", FAIR: "Cukup", POOR: "Kurang" };
const ratingBadge = {
  GOOD: "badge-good",
  FAIR: "badge-fair",
  POOR: "badge-poor",
};

export default function TreatmentHistoryPage() {
  const [data, setData] = useState<HistoryData>({ logs: [], conditions: [] });
  const [loading, setLoading] = useState(true);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [activeTab, setActiveTab] = useState<"all" | "logs" | "conditions">("all");

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.set("startDate", startDate);
      if (endDate) params.set("endDate", endDate);
      const res = await fetch(`/api/treatment-history?${params.toString()}`);
      const result = await res.json();
      setData(result);
    } catch {
      toast.error("Gagal memuat riwayat");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => { fetchHistory(); }, [fetchHistory]);

  const clearFilter = () => {
    setStartDate("");
    setEndDate("");
  };

  const hasFilter = startDate || endDate;

  // Merge and sort all items by date
  type HistoryItem =
    | { type: "log"; date: Date; data: SkincareLog }
    | { type: "condition"; date: Date; data: SkinCondition };

  const allItems: HistoryItem[] = [
    ...data.logs.map((log) => ({
      type: "log" as const,
      date: new Date(log.usageDate),
      data: log,
    })),
    ...data.conditions.map((cond) => ({
      type: "condition" as const,
      date: new Date(cond.conditionDate),
      data: cond,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const filteredItems = allItems.filter((item) => {
    if (activeTab === "logs") return item.type === "log";
    if (activeTab === "conditions") return item.type === "condition";
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">Riwayat Perawatan</h1>
        <p className="text-slate-500 text-sm mt-0.5">Semua catatan perawatan kulitmu</p>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-end">
          <div className="flex-1">
            <label className="label text-xs">Dari Tanggal</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="input-field text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="label text-xs">Sampai Tanggal</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="input-field text-sm"
            />
          </div>
          {hasFilter && (
            <button
              onClick={clearFilter}
              className="btn-secondary text-xs px-4 py-2.5 flex-shrink-0"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-slate-100 rounded-xl p-1 w-fit">
        {([
          { key: "all", label: "Semua" },
          { key: "logs", label: "📝 Pemakaian" },
          { key: "conditions", label: "✨ Kondisi" },
        ] as const).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.key
                ? "bg-white text-primary-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 flex items-center gap-3">
          <span className="text-2xl">📝</span>
          <div>
            <p className="text-2xl font-display font-bold text-slate-800">{data.logs.length}</p>
            <p className="text-xs text-slate-500">Catatan Pemakaian</p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3">
          <span className="text-2xl">✨</span>
          <div>
            <p className="text-2xl font-display font-bold text-slate-800">{data.conditions.length}</p>
            <p className="text-xs text-slate-500">Catatan Kondisi</p>
          </div>
        </div>
      </div>

      {/* Timeline */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card p-4 animate-pulse flex gap-4">
              <div className="w-10 h-10 bg-slate-200 rounded-xl flex-shrink-0" />
              <div className="flex-1">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="📊"
            title="Belum ada riwayat"
            description={hasFilter ? "Tidak ada data pada rentang tanggal yang dipilih." : "Mulai catat skincare-mu untuk melihat riwayat di sini."}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item, idx) => (
            <div
              key={`${item.type}-${item.type === "log" ? (item.data as SkincareLog).id : (item.data as SkinCondition).id}`}
              className="card p-4 hover:shadow-md transition-all animate-slide-up flex items-center gap-4"
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${
                  item.type === "log" ? "bg-primary-50" : "bg-rose-50"
                }`}
              >
                {item.type === "log"
                  ? (item.data as SkincareLog).session === "MORNING"
                    ? "☀️"
                    : "🌙"
                  : "🌿"}
              </div>

              <div className="flex-1 min-w-0">
                {item.type === "log" ? (
                  <>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-slate-800 text-sm">
                        {(item.data as SkincareLog).product?.productName}
                      </p>
                      <span
                        className={
                          (item.data as SkincareLog).session === "MORNING"
                            ? "badge-morning"
                            : "badge-evening"
                        }
                      >
                        {(item.data as SkincareLog).session === "MORNING" ? "Morning" : "Evening"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {format(item.date, "EEEE, dd MMMM yyyy", { locale: id })}
                    </p>
                    {(item.data as SkincareLog).notes && (
                      <p className="text-xs text-slate-500 mt-1 truncate">
                        {(item.data as SkincareLog).notes}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-slate-800 text-sm">Kondisi Kulit</p>
                      <span className={ratingBadge[(item.data as SkinCondition).overallRating]}>
                        {ratingLabel[(item.data as SkinCondition).overallRating]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {format(item.date, "EEEE, dd MMMM yyyy", { locale: id })}
                    </p>
                    {(item.data as SkinCondition).description && (
                      <p className="text-xs text-slate-500 mt-1 truncate">
                        {(item.data as SkinCondition).description}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div
                className={`text-xs font-medium px-2.5 py-1 rounded-full flex-shrink-0 ${
                  item.type === "log"
                    ? "bg-primary-50 text-primary-600"
                    : "bg-rose-50 text-rose-500"
                }`}
              >
                {item.type === "log" ? "Pemakaian" : "Kondisi"}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
