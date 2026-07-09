import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, Plus, Clock, Dumbbell, BookOpen, Target, 
  Activity, Smile, Flame, Trophy, Coins, MessageSquare, ListCollapse,
  Edit2, Trash2, X, Check
} from "lucide-react";
import { RPGState, Stats } from "../types";

interface ActivitiesLogProps {
  state: RPGState;
  onLogActivity: (categoryId: string, desc: string, duration: number) => Promise<void>;
  onDeleteActivity: (activityId: string) => void;
  onEditActivity: (activityId: string, categoryId: string, desc: string, duration: number) => Promise<void>;
  onAddCategory: (name: string, description: string, primaryStat: keyof Stats) => void;
}

export default function ActivitiesLog({ state, onLogActivity, onDeleteActivity, onEditActivity, onAddCategory }: ActivitiesLogProps) {
  const { activities, categories } = state;
  const [logging, setLogging] = useState(false);
  const [showAddCatForm, setShowAddCatForm] = useState(false);
  const [newCat, setNewCat] = useState({
    name: "",
    description: "",
    primaryStat: "focus" as keyof Stats
  });

  const [newActivity, setNewActivity] = useState({
    description: "",
    duration: 30,
    categoryId: categories[0]?.id || "spor"
  });

  // Inline activity editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    description: "",
    duration: 30,
    categoryId: ""
  });
  const [updating, setUpdating] = useState(false);

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivity.description.trim()) return;
    setLogging(true);
    await onLogActivity(newActivity.categoryId, newActivity.description, Number(newActivity.duration));
    setNewActivity({
      description: "",
      duration: 30,
      categoryId: categories[0]?.id || "spor"
    });
    setLogging(false);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.name.trim()) return;

    onAddCategory(
      newCat.name,
      newCat.description,
      newCat.primaryStat
    );

    setNewCat({
      name: "",
      description: "",
      primaryStat: "focus"
    });
    setShowAddCatForm(false);
  };

  const startEditing = (act: any) => {
    const matchedCat = categories.find(c => c.name === act.category);
    setEditingId(act.id);
    setEditFields({
      description: act.description,
      duration: act.duration,
      categoryId: matchedCat?.id || categories[0]?.id || ""
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editFields.description.trim()) return;
    setUpdating(true);
    await onEditActivity(editingId, editFields.categoryId, editFields.description, Number(editFields.duration));
    setEditingId(null);
    setUpdating(false);
  };

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case "Dumbbell": return Dumbbell;
      case "BookOpen": return BookOpen;
      case "Target": return Target;
      case "Activity": return Activity;
      case "Smile": return Smile;
      default: return Sparkles;
    }
  };

  const statLabels: Record<keyof Stats, string> = {
    strength: "Güç",
    endurance: "Dayanıklılık",
    intelligence: "Zeka",
    focus: "Odak",
    charisma: "Karizma",
    creativity: "Yaratıcılık",
    finance: "Finans & Kariyer"
  };

  return (
    <div className="space-y-6">
      
      {/* Category Management Block */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <ListCollapse className="h-5 w-5 text-indigo-400" /> Kategorilerin ve Gelişim Alanların
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Her aktivite bir kategoriye bağlıdır. Kendi özel gelişim alanlarını ekleyerek RPG simülasyonunu kişiselleştir.
            </p>
          </div>
          
          <button
            onClick={() => setShowAddCatForm(!showAddCatForm)}
            className="bg-slate-900/60 hover:bg-slate-900/90 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer border border-slate-800 transition-all"
          >
            <Plus className="h-4.5 w-4.5" /> Yeni Kategori Ekle
          </button>
        </div>

        {showAddCatForm && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-4"
          >
            <h3 className="text-sm font-bold text-white">Yeni Gelişim Kategorisi Tanımla</h3>
            <form onSubmit={handleCreateCategory} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori Adı</label>
                  <input
                    type="text"
                    required
                    placeholder="örn: Kodlama / Projeler, İspanyolca"
                    value={newCat.name}
                    onChange={(e) => setNewCat({ ...newCat, name: e.target.value })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500 w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Açıklama</label>
                  <input
                    type="text"
                    placeholder="örn: Yazılım geliştirme ve kodlama seansları"
                    value={newCat.description}
                    onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500 w-full"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">Etki Ettiği RPG Niteliği</label>
                  <select
                    value={newCat.primaryStat}
                    onChange={(e) => setNewCat({ ...newCat, primaryStat: e.target.value as keyof Stats })}
                    className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-blue-500 w-full"
                  >
                    <option value="strength">Güç (Physical / Strength)</option>
                    <option value="endurance">Dayanıklılık (Health / Endurance)</option>
                    <option value="intelligence">Zeka (Knowledge / Intelligence)</option>
                    <option value="focus">Odak (Focus / Discipline)</option>
                    <option value="charisma">Karizma (Social / Charisma)</option>
                    <option value="creativity">Yaratıcılık (Creative / Creativity)</option>
                    <option value="finance">Finans & Kariyer (Finance & Career)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddCatForm(false)}
                  className="bg-slate-850 hover:bg-slate-800 text-slate-300 px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Kategoriyi Oluştur
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Existing Categories Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon);
            const level = cat.level || 1;
            const xp = cat.xp || 0;
            const xpProgress = xp % 100;

            return (
              <div key={cat.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3 hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-indigo-400">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">{cat.name}</h4>
                        <span className="text-[10px] bg-slate-900/60 border border-slate-850 text-slate-400 px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                          + {statLabels[cat.primaryStat]}
                        </span>
                      </div>
                    </div>
                    {/* Category Level Badge */}
                    <div className="bg-gradient-to-r from-indigo-500/15 to-purple-500/15 border border-indigo-500/30 text-indigo-300 font-bold px-2 py-1 rounded-lg text-[10px] font-mono shadow-sm">
                      Seviye {level}
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{cat.description || "Açıklama girilmedi."}</p>
                </div>

                {/* Level Progress Bar */}
                <div className="space-y-1 pt-1.5 border-t border-slate-850/40">
                  <div className="flex justify-between text-[9px] font-mono text-slate-500 font-bold">
                    <span>SEVİYE {level}</span>
                    <span>{xpProgress}/100 XP</span>
                  </div>
                  <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-900">
                    <div 
                      className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300" 
                      style={{ width: `${xpProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Logging & History Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Log Activity Form */}
        <div className="lg:col-span-5 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-5 w-5 text-indigo-400" /> Yeni Gelişim Seansı Günlüğü
            </h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Her tamamladığın aktivitede ne yaptığını ve ne kadar sürdüğünü detaylıca buraya kaydet.
            </p>
          </div>

          <form onSubmit={handleLogSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Aktivite Kapsamı (Yapay zeka buraya göre stat atar)</label>
              <textarea
                required
                rows={3}
                placeholder="örn: 45 dakika boyunca Python ile REST API mimarisi tasarladım ve postman testlerini tamamladım."
                value={newActivity.description}
                onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                className="bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori</label>
                <select
                  value={newActivity.categoryId}
                  onChange={(e) => setNewActivity({ ...newActivity, categoryId: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Süre (Dakika)</label>
                <input
                  type="number"
                  required
                  min="1"
                  max="480"
                  value={newActivity.duration}
                  onChange={(e) => setNewActivity({ ...newActivity, duration: Number(e.target.value) })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={logging}
              className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-sm shadow-lg shadow-indigo-500/10 cursor-pointer flex items-center justify-center gap-2 transition-all mt-2"
            >
              {logging ? "AI Aktivitenizi Analiz Ediyor..." : (
                <>Aktiviteyi RPG Günlüğüne Ekle <Sparkles className="h-4 w-4 text-white" /></>
              )}
            </button>
          </form>
        </div>

        {/* History Log with AI Notes */}
        <div className="lg:col-span-7 bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-400" /> Macera Günlüğü (Geçmiş Aktiviteler)
          </h2>

          {activities.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-2">
              <MessageSquare className="h-10 w-10 mx-auto opacity-40 text-slate-400" />
              <p className="text-xs italic">Henüz macera günlüğünüzde bir kayıt yok. Sol taraftaki formu doldurarak ilk aktivitenizi kaydedin!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {activities.slice().reverse().map((act) => (
                <div key={act.id} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-3 relative hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
                  
                  {editingId === act.id ? (
                    /* EDITING INLINE FORM */
                    <form onSubmit={handleEditSubmit} className="space-y-3">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                        <span className="text-xs font-bold text-indigo-400">Aktiviteyi Düzenle</span>
                        <button 
                          type="button" 
                          onClick={() => setEditingId(null)}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Açıklama</label>
                        <input
                          type="text"
                          required
                          value={editFields.description}
                          onChange={(e) => setEditFields({ ...editFields, description: e.target.value })}
                          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs w-full focus:outline-none focus:border-indigo-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Kategori</label>
                          <select
                            value={editFields.categoryId}
                            onChange={(e) => setEditFields({ ...editFields, categoryId: e.target.value })}
                            className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                          >
                            {categories.map((c) => (
                              <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Süre (Dk)</label>
                          <input
                            type="number"
                            required
                            min="1"
                            value={editFields.duration}
                            onChange={(e) => setEditFields({ ...editFields, duration: Number(e.target.value) })}
                            className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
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
                          disabled={updating}
                          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-3 py-1 text-xs font-bold rounded-lg flex items-center gap-1"
                        >
                          {updating ? "Analiz Ediliyor..." : <><Check className="h-3.5 w-3.5" /> Kaydet (Yeniden Hesapla)</>}
                        </button>
                      </div>
                    </form>
                  ) : (
                    /* NORMAL VIEW MODE WITH EDIT & DELETE BUTTONS */
                    <>
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="text-[10px] bg-slate-900 border border-slate-800 text-indigo-400 px-2 py-0.5 rounded font-bold uppercase">
                            {act.category}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono ml-2">{act.date} {act.time}</span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {/* Edit / Delete Actions */}
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => startEditing(act)}
                              title="Düzenle"
                              className="text-slate-500 hover:text-indigo-400 p-1 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("Bu aktiviteyi silmek istediğinizden emin misiniz? Kazanılan tüm XP, Altın ve İstatistikler geri alınacaktır!")) {
                                  onDeleteActivity(act.id);
                                }
                              }}
                              title="Sil"
                              className="text-slate-500 hover:text-rose-500 p-1 rounded hover:bg-slate-900 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300 font-mono bg-slate-900 px-2 py-1 rounded">
                            <Clock className="h-3.5 w-3.5 text-slate-400" /> {act.duration} Dk
                          </div>
                        </div>
                      </div>

                      <p className="text-slate-200 text-sm font-medium leading-relaxed">{act.description}</p>

                      {/* AI Comments Scrollbox */}
                      {act.aiNote && (
                        <div className="bg-gradient-to-r from-indigo-500/5 via-purple-500/5 to-pink-500/5 border border-indigo-500/10 p-3 rounded-lg flex items-start gap-2.5">
                          <Sparkles className="h-4.5 w-4.5 text-indigo-400 mt-0.5 shrink-0 animate-pulse" />
                          <div>
                            <p className="text-[10px] text-indigo-400/80 uppercase font-black tracking-wider flex items-center gap-1 font-sans">
                              GAME MASTER AI NOTU
                            </p>
                            <p className="text-xs text-indigo-200/90 leading-relaxed italic mt-0.5">"{act.aiNote}"</p>
                          </div>
                        </div>
                      )}

                      {/* Stat Allocation Results */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-900/60 text-xs">
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(act.statGains).map(([key, val]) => {
                            if (!val || val === 0) return null;
                            return (
                              <span key={key} className="bg-slate-900 text-slate-300 px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase border border-slate-850">
                                +{val} {statLabels[key as keyof Stats]}
                              </span>
                            );
                          })}
                        </div>

                        <div className="flex items-center gap-3 font-mono font-bold">
                          <span className="text-indigo-400">+{act.xpEarned} XP</span>
                          <span className="text-yellow-400 flex items-center gap-0.5">
                            <Coins className="h-3.5 w-3.5" /> +{act.goldEarned} Altın
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
