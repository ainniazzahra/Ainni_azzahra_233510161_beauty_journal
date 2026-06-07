import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { id } from "date-fns/locale";

async function getDashboardStats(userId: string) {
  const [totalProducts, totalLogs, totalConditions, recentLogs, recentConditions] =
    await Promise.all([
      prisma.skincareProduct.count({ where: { userId } }),
      prisma.skincareLog.count({ where: { userId } }),
      prisma.skinCondition.count({ where: { userId } }),
      prisma.skincareLog.findMany({
        where: { userId },
        include: { product: true },
        orderBy: { usageDate: "desc" },
        take: 5,
      }),
      prisma.skinCondition.findMany({
        where: { userId },
        orderBy: { conditionDate: "desc" },
        take: 3,
      }),
    ]);

  return { totalProducts, totalLogs, totalConditions, recentLogs, recentConditions };
}

const ratingColor = {
  GOOD: "bg-emerald-100 text-emerald-700",
  FAIR: "bg-amber-100 text-amber-700",
  POOR: "bg-rose-100 text-rose-700",
};

const ratingLabel = {
  GOOD: "Baik",
  FAIR: "Cukup",
  POOR: "Kurang",
};

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user!.id!;
  const stats = await getDashboardStats(userId);

  const cards = [
    {
      label: "Total Produk",
      value: stats.totalProducts,
      icon: "🧴",
      color: "from-primary-500 to-primary-600",
      bg: "bg-primary-50",
      text: "text-primary-600",
    },
    {
      label: "Catatan Pemakaian",
      value: stats.totalLogs,
      icon: "📝",
      color: "from-accent-500 to-accent-600",
      bg: "bg-accent-50",
      text: "text-accent-600",
    },
    {
      label: "Kondisi Kulit",
      value: stats.totalConditions,
      icon: "✨",
      color: "from-rose-400 to-rose-500",
      bg: "bg-rose-50",
      text: "text-rose-500",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl lg:text-3xl font-display font-bold text-slate-800">
          Halo, {session?.user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Pantau perjalanan skincare-mu hari ini
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="card p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center text-xl`}>
                {card.icon}
              </div>
            </div>
            <p className="text-3xl font-display font-bold text-slate-800">
              {card.value}
            </p>
            <p className={`text-sm font-medium mt-1 ${card.text}`}>{card.label}</p>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Logs */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-slate-800 text-lg mb-4">
            Pemakaian Terakhir
          </h2>
          {stats.recentLogs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-3xl mb-2">📝</p>
              <p className="text-slate-400 text-sm">Belum ada catatan pemakaian</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-base shadow-sm">
                    🧴
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      {log.product.productName}
                    </p>
                    <p className="text-xs text-slate-400">
                      {format(new Date(log.usageDate), "dd MMM yyyy", { locale: id })}
                    </p>
                  </div>
                  <span className={log.session === "MORNING" ? "badge-morning" : "badge-evening"}>
                    {log.session === "MORNING" ? "☀️" : "🌙"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Conditions */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-slate-800 text-lg mb-4">
            Kondisi Kulit Terakhir
          </h2>
          {stats.recentConditions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-3xl mb-2">✨</p>
              <p className="text-slate-400 text-sm">Belum ada catatan kondisi kulit</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentConditions.map((cond) => (
                <div
                  key={cond.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-primary-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-base shadow-sm">
                    🌿
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">
                      {format(new Date(cond.conditionDate), "dd MMM yyyy", { locale: id })}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {cond.description || "Tidak ada deskripsi"}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      ratingColor[cond.overallRating]
                    }`}
                  >
                    {ratingLabel[cond.overallRating]}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
