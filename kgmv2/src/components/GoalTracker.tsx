import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Target, Plus, CheckCircle, Calendar, Trash2, 
  TrendingUp, Award, Clock, Star, HelpCircle,
  Edit2, X, Check
} from "lucide-react";
import { Goal, RPGState } from "../types";

interface GoalTrackerProps {
  state: RPGState;
  onAddGoal: (goal: Omit<Goal, "id" | "currentValue" | "completed">) => void;
  onDeleteGoal: (id: string) => void;
  onIncrementGoal: (id: string) => void;
  onEditGoal: (id: string, updatedFields: Partial<Goal>) => void;
}

export default function GoalTracker({ state, onAddGoal, onDeleteGoal, onIncrementGoal, onEditGoal }: GoalTrackerProps) {
  const { goals, categories } = state;
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGoal, setNewGoal] = useState({
    title: "",
    category: categories[0]?.id || "spor",
    type: "weekly" as "weekly" | "monthly",
    targetValue: 4,
    unit: "kere",
    deadline: ""
  });

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    title: "",
    category: "",
    type: "weekly" as "weekly" | "monthly",
    currentValue: 0,
    targetValue: 4,
    unit: "kere",
    deadline: ""
  });

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.title.trim() || newGoal.targetValue <= 0) return;

    // Default deadline if empty (end of current week or month)
    let finalDeadline = newGoal.deadline;
    if (!finalDeadline) {
      const d = new Date();
      if (newGoal.type === "weekly") {
        d.setDate(d.getDate() + (7 - d.getDay())); // end of current week (Sunday)
      } else {
        d.setMonth(d.getMonth() + 1);
        d.setDate(0); // last day of current month
      }
      finalDeadline = d.toISOString().split("T")[0];
    }

    onAddGoal({
      title: newGoal.title,
      category: categories.find(c => c.id === newGoal.category)?.name || "Genel",
      type: newGoal.type,
      targetValue: Number(newGoal.targetValue),
      unit: newGoal.unit,
      deadline: finalDeadline
    });

    setNewGoal({
      title: "",
      category: categories[0]?.id || "spor",
      type: "weekly",
      targetValue: 4,
      unit: "kere",
      deadline: ""
    });
    setShowAddForm(false);
  };

  const startEditing = (g: Goal) => {
    const matchedCat = categories.find(c => c.name === g.category);
    setEditingId(g.id);
    setEditFields({
      title: g.title,
      category: matchedCat?.id || categories[0]?.id || "",
      type: g.type,
      currentValue: g.currentValue,
      targetValue: g.targetValue,
      unit: g.unit,
      deadline: g.deadline
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editFields.title.trim()) return;

    onEditGoal(editingId, {
      title: editFields.title,
      category: categories.find(c => c.id === editFields.category)?.name || "Genel",
      type: editFields.type,
      currentValue: Number(editFields.currentValue),
      targetValue: Number(editFields.targetValue),
      unit: editFields.unit,
      deadline: editFields.deadline,
      completed: Number(editFields.currentValue) >= Number(editFields.targetValue)
    });

    setEditingId(null);
  };

  const activeGoals = goals.filter(g => !g.completed);
  const completedGoals = goals.filter(g => g.completed);

  return (
    <div className="space-y-6">
      
      {/* Header and Add Action */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Target className="h-5 w-5 text-indigo-400" /> Kategori Bazlı Hedefler
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Haftalık veya aylık periyotlarda gerçekleştirmek istediğin somut hedefler koy ve ilerlemesini takip et.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 text-white font-semibold py-3 px-5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all shrink-0 shadow-lg shadow-indigo-500/10"
        >
          <Plus className="h-4.5 w-4.5" /> Yeni Hedef Belirle
        </button>
      </div>

      {/* Goal Add Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-lg space-y-4"
        >
          <h3 className="font-bold text-white text-base">Yeni Gelişim Hedefi Ekle</h3>
          
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Hedef Tanımı</label>
                <input
                  type="text"
                  required
                  placeholder="örn: Kitap Okuma Alışkanlığı, Haftalık Egzersizler"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
                  className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori</label>
                <select
                  value={newGoal.category}
                  onChange={(e) => setNewGoal({ ...newGoal, category: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Dönem</label>
                <select
                  value={newGoal.type}
                  onChange={(e) => setNewGoal({ ...newGoal, type: e.target.value as "weekly" | "monthly" })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  <option value="weekly">Haftalık</option>
                  <option value="monthly">Aylık</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Hedef Değer</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="1000"
                  value={newGoal.targetValue}
                  onChange={(e) => setNewGoal({ ...newGoal, targetValue: Number(e.target.value) })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Birim</label>
                <input
                  type="text"
                  required
                  placeholder="örn: kere, dakika, sayfa"
                  value={newGoal.unit}
                  onChange={(e) => setNewGoal({ ...newGoal, unit: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Bitiş Tarihi (Opsiyonel)</label>
                <input
                  type="date"
                  value={newGoal.deadline}
                  onChange={(e) => setNewGoal({ ...newGoal, deadline: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 w-full text-slate-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-950 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                İptal
              </button>
              <button
                type="submit"
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white hover:opacity-90 px-5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                Hedefi Başlat
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Goal Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Goals (8/12) */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-indigo-400" /> Aktif Gelişim Hedefleri ({activeGoals.length})
          </h3>

          {activeGoals.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
              <Star className="h-10 w-10 text-slate-600 mx-auto" />
              <h4 className="font-semibold text-slate-300">Henüz Bir Hedef Koymadın</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Kendini geliştirmek istediğin kategoriler için haftalık veya aylık periyotlarda hedefler belirleyip disiplin seviyeni yukarılara taşı!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeGoals.map((goal) => {
                const percent = Math.min(100, (goal.currentValue / goal.targetValue) * 100);
                return (
                  <div key={goal.id} className="bg-slate-900/40 border border-slate-855 rounded-xl p-5 shadow-sm space-y-4 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
                    
                    {editingId === goal.id ? (
                      /* INLINE EDIT GOAL FORM */
                      <form onSubmit={handleEditSubmit} className="space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <span className="text-xs font-bold text-indigo-400">Hedefi Düzenle</span>
                          <button 
                            type="button" 
                            onClick={() => setEditingId(null)}
                            className="text-slate-400 hover:text-white"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Hedef Adı</label>
                            <input
                              type="text"
                              required
                              value={editFields.title}
                              onChange={(e) => setEditFields({ ...editFields, title: e.target.value })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs w-full focus:outline-none focus:border-indigo-500"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Kategori</label>
                            <select
                              value={editFields.category}
                              onChange={(e) => setEditFields({ ...editFields, category: e.target.value })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            >
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Dönem</label>
                            <select
                              value={editFields.type}
                              onChange={(e) => setEditFields({ ...editFields, type: e.target.value as any })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            >
                              <option value="weekly">Haftalık</option>
                              <option value="monthly">Aylık</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mevcut</label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={editFields.currentValue}
                              onChange={(e) => setEditFields({ ...editFields, currentValue: Number(e.target.value) })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Hedef</label>
                            <input
                              type="number"
                              required
                              min="1"
                              value={editFields.targetValue}
                              onChange={(e) => setEditFields({ ...editFields, targetValue: Number(e.target.value) })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Birim</label>
                            <input
                              type="text"
                              required
                              value={editFields.unit}
                              onChange={(e) => setEditFields({ ...editFields, unit: e.target.value })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bitiş</label>
                            <input
                              type="date"
                              value={editFields.deadline}
                              onChange={(e) => setEditFields({ ...editFields, deadline: e.target.value })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full text-slate-400"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="bg-slate-850 hover:bg-slate-800 text-slate-300 px-3 py-1 text-xs font-semibold rounded-lg"
                          >
                            İptal
                          </button>
                          <button
                            type="submit"
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" /> Kaydet
                          </button>
                        </div>
                      </form>
                    ) : (
                      /* NORMAL VIEW ACTIVE GOAL */
                      <>
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] bg-slate-950/40 text-slate-400 border border-slate-850 px-2 py-0.5 rounded font-mono font-bold uppercase">
                                {goal.category}
                              </span>
                              <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-bold">
                                {goal.type === "weekly" ? "Haftalık" : "Aylık"}
                              </span>
                            </div>
                            <h4 className="font-bold text-white text-base tracking-tight mt-1.5">{goal.title}</h4>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onIncrementGoal(goal.id)}
                              className="bg-indigo-600/80 hover:bg-indigo-600 text-white font-bold px-3 py-1.5 rounded-lg text-xs cursor-pointer flex items-center gap-1 border border-indigo-500/30 transition-all"
                            >
                              +1 İlerleme
                            </button>

                            <button
                              onClick={() => startEditing(goal)}
                              className="text-slate-500 hover:text-indigo-400 p-1.5 rounded-lg hover:bg-slate-950 transition-colors cursor-pointer border border-transparent"
                              title="Hedefi Düzenle"
                            >
                              <Edit2 className="h-4.5 w-4.5" />
                            </button>

                            <button
                              onClick={() => {
                                if (confirm("Bu hedefi silmek istediğinizden emin misiniz?")) {
                                  onDeleteGoal(goal.id);
                                }
                              }}
                              className="text-slate-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-950 transition-colors cursor-pointer border border-transparent"
                              title="Hedefi Sil"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          </div>
                        </div>

                        {/* Progress Bar and text */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold">
                            <span className="text-indigo-400">Gelişim: {goal.currentValue} / {goal.targetValue} {goal.unit}</span>
                            <span className="text-slate-400">%{Math.round(percent)}</span>
                          </div>
                          <div className="h-2 w-full bg-slate-950/80 border border-slate-900 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${percent}%` }}
                              transition={{ duration: 0.5 }}
                              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full"
                            ></motion.div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                          <span>Bitiş Tarihi: {goal.deadline}</span>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Completed Goals (4/12) */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-lg font-bold text-slate-400 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-400" /> Başarıyla Tamamlananlar ({completedGoals.length})
          </h3>

          {completedGoals.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4 bg-slate-950/40 p-4 border border-slate-900/60 rounded-xl text-center">
              Henüz tamamlanan hedef yok.
            </p>
          ) : (
            <div className="space-y-3">
              {completedGoals.map((goal) => (
                <div key={goal.id} className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-lg text-xs space-y-1 opacity-80 hover:opacity-100 transition-opacity relative group">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>{goal.category}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-emerald-500 font-bold">TAMAMLANDI (+50 XP)</span>
                      <button
                        onClick={() => {
                          if (confirm("Bu tamamlanmış hedef kaydını silmek istediğinize emin misiniz?")) {
                            onDeleteGoal(goal.id);
                          }
                        }}
                        title="Hedef Kaydını Sil"
                        className="text-slate-500 hover:text-rose-500 p-0.5 rounded cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <h5 className="font-bold text-slate-300 line-through">{goal.title}</h5>
                  <p className="text-[10px] text-slate-500 font-mono">{goal.targetValue} {goal.unit} hedefine ulaşıldı.</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
