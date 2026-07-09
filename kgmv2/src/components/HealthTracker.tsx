import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Heart, Scale, Droplet, Clock, Zap, Plus, Trash2, 
  TrendingDown, TrendingUp, ChevronRight, Activity
} from "lucide-react";
import { HealthEntry, RPGState } from "../types";

interface HealthTrackerProps {
  state: RPGState;
  onAddHealthEntry: (entry: Omit<HealthEntry, "id" | "date">) => void;
  onDeleteHealthEntry: (id: string) => void;
}

export default function HealthTracker({ state, onAddHealthEntry, onDeleteHealthEntry }: HealthTrackerProps) {
  const { health } = state;
  const [form, setForm] = useState({
    weight: "",
    waterIntake: 2.0,
    sleepDuration: 7.5,
    energyLevel: 7
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(form.weight);
    if (isNaN(w) || w <= 0) return;

    onAddHealthEntry({
      weight: w,
      waterIntake: Number(form.waterIntake),
      sleepDuration: Number(form.sleepDuration),
      energyLevel: Number(form.energyLevel)
    });

    setForm({
      weight: "",
      waterIntake: 2.0,
      sleepDuration: 7.5,
      energyLevel: 7
    });
  };

  // Metrics calculation
  const totalEntries = health.length;
  const weights = health.map(h => h.weight);
  const avgSleep = totalEntries > 0 ? (health.reduce((sum, h) => sum + h.sleepDuration, 0) / totalEntries).toFixed(1) : "0";
  const avgWater = totalEntries > 0 ? (health.reduce((sum, h) => sum + h.waterIntake, 0) / totalEntries).toFixed(1) : "0";
  const avgEnergy = totalEntries > 0 ? (health.reduce((sum, h) => sum + h.energyLevel, 0) / totalEntries).toFixed(1) : "0";

  let weightChange = 0;
  let weightStatus = "Değişim yok";
  if (totalEntries >= 2) {
    const firstWeight = weights[0];
    const lastWeight = weights[weights.length - 1];
    weightChange = parseFloat((lastWeight - firstWeight).toFixed(1));
    if (weightChange < 0) {
      weightStatus = `${Math.abs(weightChange)} kg Kaybedildi`;
    } else if (weightChange > 0) {
      weightStatus = `${weightChange} kg Kazanıldı`;
    }
  }

  // Draw SVG Line Chart for Weight
  const drawWeightChart = () => {
    if (health.length < 2) return null;
    
    const width = 500;
    const height = 150;
    const padding = 30;
    
    const minWeight = Math.min(...weights) - 1;
    const maxWeight = Math.max(...weights) + 1;
    const weightRange = maxWeight - minWeight || 1;

    const points = health.map((h, i) => {
      const x = padding + (i / (health.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((h.weight - minWeight) / weightRange) * (height - 2 * padding);
      return { x, y, weight: h.weight, date: h.date };
    });

    const pathD = points.reduce((acc, p, i) => {
      return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
    }, "");

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 bg-slate-950/40 rounded-xl border border-slate-850 p-2">
        <defs>
          <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Area fill */}
        <path
          d={`${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`}
          fill="url(#chart-glow)"
        />

        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="3" strokeWidth="0.5" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#1e293b" strokeDasharray="3" strokeWidth="0.5" />
        
        {/* Connection path */}
        <path d={pathD} fill="none" stroke="#818cf8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        
        {/* Point dots and labels */}
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#4f46e5" stroke="#818cf8" strokeWidth="2" />
            <text x={p.x} y={p.y - 10} fill="#f3f4f6" fontSize="10" fontWeight="bold" textAnchor="middle">
              {p.weight}
            </text>
            <text x={p.x} y={height - 10} fill="#64748b" fontSize="8" textAnchor="middle">
              {p.date.substring(5)}
            </text>
          </g>
        ))}
      </svg>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Overview stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center gap-4 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Scale className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Güncel Kilo</p>
            <p className="text-xl font-black text-white">
              {health.length > 0 ? `${health[health.length - 1].weight} kg` : "Kayıt yok"}
            </p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center gap-4 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Droplet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Ortalama Su</p>
            <p className="text-xl font-black text-white">{avgWater} L / Gün</p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center gap-4 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
          <div className="h-12 w-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Ortalama Uyku</p>
            <p className="text-xl font-black text-white">{avgSleep} Saat</p>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 p-5 rounded-2xl shadow-sm flex items-center gap-4 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
          <div className="h-12 w-12 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <Zap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Ortalama Enerji</p>
            <p className="text-xl font-black text-white">{avgEnergy} / 10</p>
          </div>
        </div>

      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Add Entry Form (5/12) */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-indigo-400" /> Yeni Sağlık Günlüğü
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Disiplinli bir kilo ve yaşam takibi yapmak, RPG'deki Dayanıklılık istatistiğini yükseltmenin en doğrudan yoludur.
            </p>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Güncel Kilo (kg)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  required
                  min="20"
                  max="300"
                  placeholder="örn: 75.8"
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: e.target.value })}
                  className="bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
                <span className="absolute right-4 top-3 text-xs text-slate-500 font-bold">KG</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Su (Litre)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  min="0"
                  max="10"
                  value={form.waterIntake}
                  onChange={(e) => setForm({ ...form, waterIntake: Number(e.target.value) })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Uyku (Saat)</label>
                <input
                  type="number"
                  step="0.5"
                  required
                  min="0"
                  max="24"
                  value={form.sleepDuration}
                  onChange={(e) => setForm({ ...form, sleepDuration: Number(e.target.value) })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Enerji (1-10)</label>
                <select
                  value={form.energyLevel}
                  onChange={(e) => setForm({ ...form, energyLevel: Number(e.target.value) })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  {[...Array(10)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>{i + 1}</option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 text-white font-bold py-3 px-4 rounded-xl text-sm shadow-lg shadow-indigo-600/10 cursor-pointer flex items-center justify-center gap-2 transition-all mt-2"
            >
              Kayıt Ekle (+15 XP)
            </button>
          </form>
        </div>

        {/* Charts and History Log List (7/12) */}
        <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-md space-y-6">
          
          {/* Weight Chart Visual */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Activity className="h-4 w-4 text-indigo-400" /> Kilo Değişim Grafiği
              </h3>

              {weightChange !== 0 && (
                <span className={`text-xs font-bold flex items-center gap-1 ${weightChange < 0 ? "text-indigo-400" : "text-pink-400"}`}>
                  {weightChange < 0 ? <TrendingDown className="h-4 w-4" /> : <TrendingUp className="h-4 w-4" />}
                  {weightStatus}
                </span>
              )}
            </div>

            {health.length < 2 ? (
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-8 text-center text-slate-500 text-xs italic">
                Grafiği çizmek için en az 2 farklı tarihte kilo kaydı girmelisin.
              </div>
            ) : (
              drawWeightChart()
            )}
          </div>

          {/* History List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300">Sağlık & Tartı Kayıtları Geçmişi</h3>
            
            {health.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4">Henüz sağlık günlüğü kaydı girmedin.</p>
            ) : (
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                {health.slice().reverse().map((h) => (
                  <div key={h.id} className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl flex items-center justify-between gap-4 hover:border-indigo-500/10 transition-colors">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      <div>
                        <p className="text-xs text-slate-500 font-mono">{h.date}</p>
                        <p className="text-sm font-bold text-white">{h.weight} kg</p>
                      </div>

                      <div className="flex gap-3 text-xs text-slate-400 border-l border-slate-800 pl-3">
                        <span className="flex items-center gap-0.5"><Droplet className="h-3 w-3 text-indigo-400" /> {h.waterIntake}L</span>
                        <span className="flex items-center gap-0.5"><Clock className="h-3 w-3 text-purple-400" /> {h.sleepDuration}s</span>
                        <span className="flex items-center gap-0.5"><Zap className="h-3 w-3 text-pink-400" /> {h.energyLevel}/10</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteHealthEntry(h.id)}
                      className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-950 transition-colors cursor-pointer"
                      title="Kaydı Sil"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
