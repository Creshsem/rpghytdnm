import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, Calendar, Clock, Award, ShieldAlert, ChevronLeft, 
  ChevronRight, Filter, RefreshCw, BarChart2, PieChart, CheckCircle2 
} from "lucide-react";
import { RPGState, ActivityLog, Category } from "../types";

interface ProgressReportProps {
  state: RPGState;
}

type TimeRange = "weekly" | "monthly" | "yearly";

export default function ProgressReport({ state }: ProgressReportProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("weekly");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("all");

  const todayStr = new Date().toISOString().split("T")[0];
  const today = new Date(todayStr);

  // Helper: Get start of current week (Monday)
  const getStartOfWeek = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    return new Date(date.setDate(diff));
  };

  const startOfWeek = getStartOfWeek(today);

  // Filter activities based on date range and category
  const filteredActivities = useMemo(() => {
    return state.activities.filter(act => {
      // Category filter
      if (selectedCategoryFilter !== "all" && act.category !== selectedCategoryFilter) {
        return false;
      }

      const actDate = new Date(act.date);
      
      if (timeRange === "weekly") {
        // Last 7 days
        const diffTime = today.getTime() - actDate.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        return diffDays >= 0 && diffDays < 7;
      } else if (timeRange === "monthly") {
        // Current month
        return actDate.getMonth() === today.getMonth() && actDate.getFullYear() === today.getFullYear();
      } else {
        // Current year
        return actDate.getFullYear() === today.getFullYear();
      }
    });
  }, [state.activities, timeRange, selectedCategoryFilter]);

  // Aggregate stats: Total hours, count, etc.
  const statsSummary = useMemo(() => {
    let totalMinutes = 0;
    let totalXp = 0;
    let totalGold = 0;
    
    filteredActivities.forEach(act => {
      totalMinutes += act.duration;
      totalXp += act.xpEarned;
      totalGold += act.goldEarned;
    });

    const categoriesCount: Record<string, number> = {};
    const categoriesDuration: Record<string, number> = {};

    filteredActivities.forEach(act => {
      categoriesCount[act.category] = (categoriesCount[act.category] || 0) + 1;
      categoriesDuration[act.category] = (categoriesDuration[act.category] || 0) + act.duration;
    });

    // Find most active category
    let topCategory = "Yok";
    let maxDuration = 0;
    Object.entries(categoriesDuration).forEach(([cat, dur]) => {
      if (dur > maxDuration) {
        maxDuration = dur;
        topCategory = cat;
      }
    });

    return {
      totalMinutes,
      totalXp: Math.round(totalXp),
      totalGold: Math.round(totalGold),
      count: filteredActivities.length,
      topCategory,
      categoriesCount,
      categoriesDuration
    };
  }, [filteredActivities]);

  // Weekly daily breakdown (Mon - Sun)
  const weeklyDayData = useMemo(() => {
    const days = [
      { name: "Pazartesi", short: "Pzt", duration: 0, count: 0, dateStr: "" },
      { name: "Salı", short: "Sal", duration: 0, count: 0, dateStr: "" },
      { name: "Çarşamba", short: "Çar", duration: 0, count: 0, dateStr: "" },
      { name: "Perşembe", short: "Per", duration: 0, count: 0, dateStr: "" },
      { name: "Cuma", short: "Cum", duration: 0, count: 0, dateStr: "" },
      { name: "Cumartesi", short: "Cmt", duration: 0, count: 0, dateStr: "" },
      { name: "Pazar", short: "Paz", duration: 0, count: 0, dateStr: "" },
    ];

    // Populate dates
    const startOfWeekTime = startOfWeek.getTime();
    for (let i = 0; i < 7; i++) {
      const d = new Date(startOfWeekTime + i * 24 * 60 * 60 * 1000);
      days[i].dateStr = d.toISOString().split("T")[0];
    }

    // Accumulate durations from activities logged in current week
    state.activities.forEach(act => {
      const idx = days.findIndex(d => d.dateStr === act.date);
      if (idx !== -1) {
        days[idx].duration += act.duration;
        days[idx].count += 1;
      }
    });

    return days;
  }, [state.activities, startOfWeek]);

  // Monthly weekly breakdown (Week 1, Week 2, Week 3, Week 4, Week 5)
  const monthlyWeekData = useMemo(() => {
    const weeks = [
      { label: "1. Hafta (1-7)", duration: 0, count: 0 },
      { label: "2. Hafta (8-14)", duration: 0, count: 0 },
      { label: "3. Hafta (15-21)", duration: 0, count: 0 },
      { label: "4. Hafta (22-28)", duration: 0, count: 0 },
      { label: "5. Hafta (29-31)", duration: 0, count: 0 },
    ];

    state.activities.forEach(act => {
      const actDate = new Date(act.date);
      // Check if it belongs to current month and year
      if (actDate.getMonth() === today.getMonth() && actDate.getFullYear() === today.getFullYear()) {
        const dayOfMonth = actDate.getDate();
        if (dayOfMonth <= 7) {
          weeks[0].duration += act.duration;
          weeks[0].count += 1;
        } else if (dayOfMonth <= 14) {
          weeks[1].duration += act.duration;
          weeks[1].count += 1;
        } else if (dayOfMonth <= 21) {
          weeks[2].duration += act.duration;
          weeks[2].count += 1;
        } else if (dayOfMonth <= 28) {
          weeks[3].duration += act.duration;
          weeks[3].count += 1;
        } else {
          weeks[4].duration += act.duration;
          weeks[4].count += 1;
        }
      }
    });

    return weeks;
  }, [state.activities]);

  const maxWeeklyDuration = Math.max(...weeklyDayData.map(d => d.duration), 1);
  const maxMonthlyWeekDuration = Math.max(...monthlyWeekData.map(w => w.duration), 1);

  return (
    <div className="space-y-6">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
        <div>
          <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-indigo-400" /> Serüven Gelişim Raporu
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Haftalık, aylık gelişim süreçlerini, aktivite sürelerini ve stat gerileme geçmişini analiz et.
          </p>
        </div>

        {/* Time filters */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 self-start md:self-auto">
          <button
            onClick={() => setTimeRange("weekly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              timeRange === "weekly" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Haftalık (Son 7 Gün)
          </button>
          <button
            onClick={() => setTimeRange("monthly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              timeRange === "monthly" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Aylık Görünüm
          </button>
          <button
            onClick={() => setTimeRange("yearly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
              timeRange === "yearly" ? "bg-indigo-600 text-white shadow" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Yıllık Gelişim
          </button>
        </div>
      </div>

      {/* Grid: Core Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Toplam Odak Süresi</p>
            <h3 className="text-lg font-black text-white mt-0.5">
              {statsSummary.totalMinutes >= 60 
                ? `${Math.floor(statsSummary.totalMinutes / 60)} sa ${statsSummary.totalMinutes % 60} dk` 
                : `${statsSummary.totalMinutes} dk`
              }
            </h3>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Kazanılan Toplam XP</p>
            <h3 className="text-lg font-black text-white mt-0.5">+{statsSummary.totalXp} XP</h3>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">Yapılan Aktivite Sayısı</p>
            <h3 className="text-lg font-black text-white mt-0.5">{statsSummary.count} Sefer</h3>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 p-5 rounded-2xl flex items-center gap-4">
          <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">En Aktif Odak Alanı</p>
            <h3 className="text-lg font-black text-white mt-0.5 truncate max-w-[150px]">
              {statsSummary.topCategory}
            </h3>
          </div>
        </div>
      </div>

      {/* Main Charts & Distribution Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Interactive SVG/CSS Graphs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Weekly / Monthly Chart Card */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <BarChart2 className="h-4.5 w-4.5 text-indigo-400" /> 
                {timeRange === "weekly" ? "Bu Haftanın Günlük Dağılımı (Dakika)" : "Bu Ayın Haftalık Dağılımı (Dakika)"}
              </h3>
              <span className="text-[10px] font-mono text-slate-500 bg-slate-950 px-2 py-1 rounded-md">
                {timeRange === "weekly" ? "Pzt - Paz" : `Bu Ay: ${today.toLocaleDateString("tr-TR", { month: "long" })}`}
              </span>
            </div>

            {timeRange === "weekly" ? (
              /* Weekly chart */
              <div className="h-56 flex items-end justify-between gap-2 pt-6 pb-2 px-2 border-b border-slate-800/80">
                {weeklyDayData.map((day, idx) => {
                  const percentage = (day.duration / maxWeeklyDuration) * 100;
                  const isToday = day.dateStr === todayStr;
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center group h-full justify-end relative">
                      {/* Tooltip on hover */}
                      <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition duration-150 bg-slate-900 border border-slate-700 text-white text-[10px] font-bold px-2 py-1 rounded-md pointer-events-none z-10 whitespace-nowrap shadow-xl">
                        {day.duration} dakika ({day.count} aktivite)
                      </div>
                      
                      {/* Bar Fill */}
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(percentage, day.duration > 0 ? 5 : 2)}%` }}
                        transition={{ type: "spring", stiffness: 60, delay: idx * 0.05 }}
                        className={`w-full rounded-t-lg transition-colors cursor-pointer relative ${
                          day.duration === 0 
                            ? "bg-slate-800/20 hover:bg-slate-800/40" 
                            : isToday 
                              ? "bg-gradient-to-t from-pink-500 to-indigo-500 shadow-lg shadow-indigo-500/10" 
                              : "bg-gradient-to-t from-indigo-600 to-indigo-400 hover:from-indigo-500 hover:to-indigo-300"
                        }`}
                      >
                        {day.duration > 0 && (
                          <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold text-indigo-300">
                            {day.duration}
                          </span>
                        )}
                      </motion.div>

                      {/* Day Name */}
                      <span className={`text-[10px] font-semibold mt-3 ${isToday ? "text-indigo-400 font-black" : "text-slate-500"}`}>
                        {day.short}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Monthly week-by-week chart */
              <div className="space-y-4 pt-4">
                {monthlyWeekData.map((week, idx) => {
                  const widthPercentage = (week.duration / maxMonthlyWeekDuration) * 100;
                  return (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400 font-semibold">{week.label}</span>
                        <span className="font-mono text-slate-300 font-bold">{week.duration} dk ({week.count} odak)</span>
                      </div>
                      <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-850">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(widthPercentage, week.duration > 0 ? 3 : 0)}%` }}
                          transition={{ duration: 0.6, delay: idx * 0.1 }}
                          className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activities List for Period */}
          <div className="bg-slate-900/40 border border-slate-850 p-6 rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 text-indigo-400" />
                Döneme Ait Aktivite Detayları ({filteredActivities.length})
              </h3>

              {/* Category Filter dropdown */}
              <div className="flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5 text-slate-500" />
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="all">Tüm Kategoriler</option>
                  {state.categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {filteredActivities.length === 0 ? (
              <div className="text-center py-10 bg-slate-950/20 rounded-xl border border-dashed border-slate-850">
                <p className="text-xs text-slate-500">Seçili dönemde filtreye uygun aktivite günlüğü bulunamadı.</p>
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2.5 pr-1.5">
                {filteredActivities.slice().reverse().map((act) => {
                  return (
                    <div key={act.id} className="bg-slate-950/60 border border-slate-850/80 p-3.5 rounded-xl hover:border-slate-800 transition text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{act.description}</span>
                        <span className="text-[10px] font-mono text-slate-500">{act.date} • {act.time}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span className="bg-slate-900/80 text-indigo-400 px-2 py-0.5 rounded-md font-bold text-[10px]">
                          {act.category}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono font-bold text-amber-500">{act.duration} dk</span>
                          <span className="font-mono text-emerald-400 font-bold">+{Math.round(act.xpEarned)} XP</span>
                          <span className="font-mono text-amber-400 font-bold">+{Math.round(act.goldEarned)} Altın</span>
                        </div>
                      </div>
                      {act.aiNote && (
                        <p className="text-[10px] text-slate-500 italic bg-slate-900/30 p-1.5 rounded border border-slate-850">
                          🤖 {act.aiNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Right Col: Category Distribution & Decay Logs */}
        <div className="space-y-6">
          
          {/* Category distribution radial list */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <PieChart className="h-4.5 w-4.5 text-indigo-400" />
              Alanlara Göre Dağılım
            </h3>

            <div className="space-y-3.5">
              {state.categories.map((cat) => {
                const duration = statsSummary.categoriesDuration[cat.name] || 0;
                const percentage = statsSummary.totalMinutes > 0 
                  ? (duration / statsSummary.totalMinutes) * 100 
                  : 0;

                return (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500" />
                        <span className="font-bold text-slate-200">{cat.name}</span>
                        <span className="text-[10px] text-slate-500 bg-slate-950 px-1.5 py-0.5 rounded">
                          Lv.{cat.level || 1}
                        </span>
                      </div>
                      <span className="font-mono text-slate-400">
                        {duration} dk ({Math.round(percentage)}%)
                      </span>
                    </div>

                    <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 0.5 }}
                        className="h-full bg-indigo-500"
                      />
                    </div>
                  </div>
                );
              })}

              {statsSummary.totalMinutes === 0 && (
                <p className="text-xs text-slate-500 text-center py-4">Bu dönemde henüz odaklanma aktivitesi kaydedilmedi.</p>
              )}
            </div>
          </div>

          {/* Skill/Stat Decay Notifications Drawer */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-pink-500" />
                Nitelik & Beceri Gerileme Logu
              </h3>
              <span className="text-[9px] bg-pink-500/10 border border-pink-500/20 text-pink-400 px-2 py-0.5 rounded-full font-black">
                Aktif Sistem
              </span>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              Gerçek hayattaki gibi, belirli süreler boyunca ilgilenmediğin odak alanlarında beceri seviyelerin ve bağlı niteliklerin gerilemeye başlar. Günlük egzersizlerini aksatmayarak bu kayıpları engelle!
            </p>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {!(state.profile.decayNotifications) || state.profile.decayNotifications.length === 0 ? (
                <div className="text-center py-6 bg-slate-950/20 rounded-xl border border-dashed border-slate-850">
                  <p className="text-[11px] text-slate-500">🛡️ Şu ana kadar hiçbir nitelik gerilemesi yaşanmadı. Tebrikler, harika formdasın!</p>
                </div>
              ) : (
                state.profile.decayNotifications.slice().reverse().map((notice, idx) => (
                  <div key={idx} className="bg-slate-950/80 border border-slate-900 p-3 rounded-xl text-[11px] leading-relaxed text-slate-300 relative overflow-hidden">
                    <div className="absolute top-0 left-0 bottom-0 w-1 bg-pink-500" />
                    <p>{notice.replace(/\*\*/g, "")}</p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
