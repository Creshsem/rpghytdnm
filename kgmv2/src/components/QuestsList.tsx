import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, Plus, CheckCircle, Calendar, Coins, 
  Trash2, Sword, Clock, AlertTriangle, ShieldCheck,
  Edit2, X, Check
} from "lucide-react";
import { Quest, RPGState, Stats } from "../types";

interface QuestsListProps {
  state: RPGState;
  onAddCustomQuest: (quest: Omit<Quest, "id" | "completed">) => void;
  onCompleteQuest: (questId: string) => void;
  onDeleteQuest: (questId: string) => void;
  onEditQuest: (questId: string, updatedFields: Partial<Quest>) => void;
  onGenerateAiQuests: () => Promise<void>;
}

export default function QuestsList({ state, onAddCustomQuest, onCompleteQuest, onDeleteQuest, onEditQuest, onGenerateAiQuests }: QuestsListProps) {
  const { quests, categories } = state;
  const [generating, setGenerating] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newQuest, setNewQuest] = useState({
    title: "",
    description: "",
    category: categories[0]?.id || "spor",
    primaryStat: "focus" as keyof Stats,
    type: "daily" as "daily" | "weekly" | "monthly",
    difficulty: "medium" as "easy" | "medium" | "hard"
  });

  // Inline editing state for quests
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    title: "",
    description: "",
    category: "",
    primaryStat: "focus" as keyof Stats,
    type: "daily" as "daily" | "weekly" | "monthly",
    difficulty: "medium" as "easy" | "medium" | "hard"
  });

  const handleCreateQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuest.title.trim()) return;

    // Calculate typical rewards based on difficulty
    let xpReward = 30;
    let goldReward = 20;
    if (newQuest.difficulty === "easy") {
      xpReward = 15;
      goldReward = 10;
    } else if (newQuest.difficulty === "hard") {
      xpReward = 80;
      goldReward = 50;
    }

    onAddCustomQuest({
      title: newQuest.title,
      description: newQuest.description,
      category: categories.find(c => c.id === newQuest.category)?.name || "Genel",
      primaryStat: newQuest.primaryStat,
      type: newQuest.type,
      difficulty: newQuest.difficulty,
      xpReward,
      goldReward,
      isAiGenerated: false
    });

    setNewQuest({
      title: "",
      description: "",
      category: categories[0]?.id || "spor",
      primaryStat: "focus",
      type: "daily",
      difficulty: "medium"
    });
    setShowAddForm(false);
  };

  const startEditing = (q: Quest) => {
    const matchedCat = categories.find(c => c.name === q.category);
    setEditingId(q.id);
    setEditFields({
      title: q.title,
      description: q.description,
      category: matchedCat?.id || categories[0]?.id || "",
      primaryStat: q.primaryStat,
      type: q.type,
      difficulty: q.difficulty
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editFields.title.trim()) return;

    // Recalculate rewards based on difficulty
    let xpReward = 30;
    let goldReward = 20;
    if (editFields.difficulty === "easy") {
      xpReward = 15;
      goldReward = 10;
    } else if (editFields.difficulty === "hard") {
      xpReward = 80;
      goldReward = 50;
    }

    onEditQuest(editingId, {
      title: editFields.title,
      description: editFields.description,
      category: categories.find(c => c.id === editFields.category)?.name || "Genel",
      primaryStat: editFields.primaryStat,
      type: editFields.type,
      difficulty: editFields.difficulty,
      xpReward,
      goldReward
    });

    setEditingId(null);
  };

  const handleGenerateAi = async () => {
    setGenerating(true);
    await onGenerateAiQuests();
    setGenerating(false);
  };

  const difficultyLabels = {
    easy: { text: "Kolay", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    medium: { text: "Orta", color: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
    hard: { text: "Zor", color: "bg-rose-500/10 text-rose-400 border-rose-500/20" }
  };

  const statLabels = {
    strength: "Güç",
    endurance: "Dayanıklılık",
    intelligence: "Zeka",
    focus: "Odak",
    charisma: "Karizma",
    creativity: "Yaratıcılık",
    finance: "Finans & Kariyer"
  };

  const activeQuests = quests.filter(q => !q.completed);
  const completedQuests = quests.filter(q => q.completed);

  return (
    <div className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sword className="h-5 w-5 text-indigo-400" /> RPG Macera Görevleri
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Günlük, haftalık veya aylık görevleri tamamlayarak XP ve Altın kazan.
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={handleGenerateAi}
            disabled={generating}
            className="flex-1 sm:flex-none bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-indigo-500/10"
          >
            <Sparkles className="h-4.5 w-4.5 text-white" /> 
            {generating ? "AI Görev Üretiyor..." : "AI'dan Yeni Görevler Al"}
          </button>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex-1 sm:flex-none bg-slate-900/60 hover:bg-slate-900/90 text-white font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer border border-slate-800 transition-colors"
          >
            <Plus className="h-4.5 w-4.5" /> Manuel Görev Ekle
          </button>
        </div>
      </div>

      {/* Manual Add Form Toggle */}
      {showAddForm && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-lg space-y-4"
        >
          <h3 className="font-bold text-white text-base">Yeni Manuel RPG Görevi Oluştur</h3>
          
          <form onSubmit={handleCreateQuest} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Görev Başlığı (RPG Temalı)</label>
                <input
                  type="text"
                  required
                  placeholder="örn: Zihin Sarayını Güçlendir"
                  value={newQuest.title}
                  onChange={(e) => setNewQuest({ ...newQuest, title: e.target.value })}
                  className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Görev Açıklaması</label>
                <input
                  type="text"
                  required
                  placeholder="örn: Bugün 30 sayfa felsefe kitabı oku"
                  value={newQuest.description}
                  onChange={(e) => setNewQuest({ ...newQuest, description: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Kategori</label>
                <select
                  value={newQuest.category}
                  onChange={(e) => setNewQuest({ ...newQuest, category: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Arttıracağı İstatistik</label>
                <select
                  value={newQuest.primaryStat}
                  onChange={(e) => setNewQuest({ ...newQuest, primaryStat: e.target.value as keyof Stats })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  <option value="strength">Güç (Strength)</option>
                  <option value="endurance">Dayanıklılık (Endurance)</option>
                  <option value="intelligence">Zeka (Intelligence)</option>
                  <option value="focus">Odak (Focus)</option>
                  <option value="charisma">Karizma (Charisma)</option>
                  <option value="creativity">Yaratıcılık (Creativity)</option>
                  <option value="finance">Finans & Kariyer (Finance)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Zorluk Seviyesi</label>
                <select
                  value={newQuest.difficulty}
                  onChange={(e) => setNewQuest({ ...newQuest, difficulty: e.target.value as "easy" | "medium" | "hard" })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  <option value="easy">Kolay (Easy)</option>
                  <option value="medium">Orta (Medium)</option>
                  <option value="hard">Zor (Hard)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Dönem</label>
                <select
                  value={newQuest.type}
                  onChange={(e) => setNewQuest({ ...newQuest, type: e.target.value as "daily" | "weekly" | "monthly" })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                >
                  <option value="daily">Günlük (Daily)</option>
                  <option value="weekly">Haftalık (Weekly)</option>
                  <option value="monthly">Aylık (Monthly)</option>
                </select>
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
                Görev Oluştur
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Quests Display */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Quests Column */}
        <div className="lg:col-span-8 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Clock className="h-5 w-5 text-indigo-400" /> Aktif Görevler ({activeQuests.length})
          </h3>

          {activeQuests.length === 0 ? (
            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
              <ShieldCheck className="h-10 w-10 text-indigo-400 mx-auto" />
              <h4 className="font-semibold text-slate-300">Harika! Tüm Görevler Tamamlandı</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Şu an aktif bir görevin kalmadı. "AI'dan Yeni Görevler Al" butonuna basarak yapay zeka tarafından üretilen yeni somut hedefler edinebilirsin!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeQuests.map((quest) => {
                const labelInfo = difficultyLabels[quest.difficulty];
                return (
                  <motion.div
                    key={quest.id}
                    layoutId={quest.id}
                    className="bg-slate-900/40 border border-slate-850 hover:border-indigo-500/20 rounded-xl p-5 shadow-sm hover:shadow-indigo-500/5 transition-all"
                  >
                    {editingId === quest.id ? (
                      /* INLINE QUEST EDITING FORM */
                      <form onSubmit={handleEditSubmit} className="space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                          <span className="text-xs font-bold text-indigo-400">Görevi Düzenle</span>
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
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Görev Adı</label>
                            <input
                              type="text"
                              required
                              value={editFields.title}
                              onChange={(e) => setEditFields({ ...editFields, title: e.target.value })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-xs w-full focus:outline-none focus:border-indigo-500"
                            />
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
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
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

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">RPG Niteliği</label>
                            <select
                              value={editFields.primaryStat}
                              onChange={(e) => setEditFields({ ...editFields, primaryStat: e.target.value as keyof Stats })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            >
                              <option value="strength">Güç (Strength)</option>
                              <option value="endurance">Dayanıklılık (Endurance)</option>
                              <option value="intelligence">Zeka (Intelligence)</option>
                              <option value="focus">Odak (Focus)</option>
                              <option value="charisma">Karizma (Charisma)</option>
                              <option value="creativity">Yaratıcılık (Creativity)</option>
                              <option value="finance">Finans & Kariyer (Finance)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Zorluk</label>
                            <select
                              value={editFields.difficulty}
                              onChange={(e) => setEditFields({ ...editFields, difficulty: e.target.value as any })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            >
                              <option value="easy">Kolay (Easy)</option>
                              <option value="medium">Orta (Medium)</option>
                              <option value="hard">Zor (Hard)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Dönem</label>
                            <select
                              value={editFields.type}
                              onChange={(e) => setEditFields({ ...editFields, type: e.target.value as any })}
                              className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-white text-xs w-full"
                            >
                              <option value="daily">Günlük (Daily)</option>
                              <option value="weekly">Haftalık (Weekly)</option>
                              <option value="monthly">Aylık (Monthly)</option>
                            </select>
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
                      /* NORMAL ACTIVE QUEST CARD */
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-2 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${labelInfo.color}`}>
                              {labelInfo.text}
                            </span>
                            <span className="text-[10px] bg-slate-950/40 border border-slate-850 text-slate-300 px-2 py-0.5 rounded">
                              {quest.type === "daily" ? "Günlük" : quest.type === "weekly" ? "Haftalık" : "Aylık"}
                            </span>
                            <span className="text-[10px] bg-blue-950/40 text-blue-400 border border-blue-900/40 px-2 py-0.5 rounded font-medium">
                              {quest.category}
                            </span>
                            {quest.isAiGenerated && (
                              <span className="text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded font-semibold flex items-center gap-0.5">
                                <Sparkles className="h-3 w-3 text-indigo-400" /> AI Üretimi
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-white text-base tracking-tight">{quest.title}</h4>
                          <p className="text-xs text-slate-400 leading-relaxed">{quest.description}</p>
                          
                          <div className="flex gap-4 text-xs font-mono pt-1 text-slate-400">
                            <span className="flex items-center gap-1 font-semibold text-slate-300">
                              Etki: <span className="text-indigo-400">{statLabels[quest.primaryStat]}</span>
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 border-slate-850 pt-3 md:pt-0">
                          <div className="flex items-center gap-3 font-mono">
                            <div className="text-center bg-slate-950/80 px-2.5 py-1 rounded border border-slate-850">
                              <p className="text-[10px] text-indigo-400 font-bold uppercase">XP</p>
                              <p className="text-xs font-black text-white">+{quest.xpReward}</p>
                            </div>
                            <div className="text-center bg-slate-950/80 px-2.5 py-1 rounded border border-slate-850">
                              <p className="text-[10px] text-yellow-400 flex items-center gap-0.5 justify-center font-bold uppercase"><Coins className="h-3 w-3" /> Gold</p>
                              <p className="text-xs font-black text-white">+{quest.goldReward}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onCompleteQuest(quest.id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold p-2.5 rounded-xl text-xs flex items-center gap-1 cursor-pointer transition-colors"
                              title="Görevi Tamamla"
                            >
                              <CheckCircle className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => startEditing(quest)}
                              className="bg-slate-900 hover:bg-indigo-950/60 hover:text-indigo-400 text-slate-400 p-2.5 rounded-xl text-xs cursor-pointer border border-slate-800 hover:border-indigo-900/40 transition-all"
                              title="Görevi Düzenle"
                            >
                              <Edit2 className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm("Bu görevi silmek istediğinize emin misiniz?")) {
                                  onDeleteQuest(quest.id);
                                }
                              }}
                              className="bg-slate-900 hover:bg-red-950/60 hover:text-red-400 text-slate-400 p-2.5 rounded-xl text-xs cursor-pointer border border-slate-800 hover:border-red-900/40 transition-all"
                              title="Görevi Sil"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* History / Completed Column */}
        <div className="lg:col-span-4 space-y-4">
          <h3 className="text-lg font-bold text-slate-400 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-400" /> Tamamlananlar ({completedQuests.length})
          </h3>

          {completedQuests.length === 0 ? (
            <p className="text-xs text-slate-500 italic py-4 bg-slate-950/40 p-4 border border-slate-900 rounded-xl text-center">
              Henüz tamamlanan görev yok.
            </p>
          ) : (
            <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
              {completedQuests.map((quest) => (
                <div key={quest.id} className="p-3 bg-slate-950/60 border border-slate-900 rounded-lg text-xs space-y-1 relative opacity-80 hover:opacity-100 transition-opacity">
                  <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono">
                    <span>{quest.category}</span>
                    <div className="flex items-center gap-1">
                      <span className="text-emerald-500 font-bold uppercase">TAMAMLANDI</span>
                      <button
                        onClick={() => {
                          if (confirm("Bu tamamlanmış görevi silmek ve kazandığınız tüm ödülleri (XP, Altın, Stat) geri çekmek istediğinizden emin misiniz?")) {
                            onDeleteQuest(quest.id);
                          }
                        }}
                        title="Tamamlanan Görevi Sil ve Ödülü Geri Al"
                        className="text-slate-500 hover:text-rose-500 p-0.5 rounded cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  <h5 className="font-bold text-slate-300 line-through">{quest.title}</h5>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 font-mono">
                    <span>{statLabels[quest.primaryStat]}</span>
                    <span>+{quest.xpReward} XP / +{quest.goldReward} Altın</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
