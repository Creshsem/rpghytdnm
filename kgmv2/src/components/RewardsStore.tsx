import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Coins, Plus, ShoppingBag, Gift, Flame, Info, Check, Sparkles, Trash2,
  Edit2, X
} from "lucide-react";
import { Reward, RPGState } from "../types";

interface RewardsStoreProps {
  state: RPGState;
  onAddCustomReward: (reward: Omit<Reward, "id" | "purchasedCount">) => void;
  onPurchaseReward: (rewardId: string, cost: number) => void;
  onDeleteReward: (rewardId: string) => void;
  onEditReward: (rewardId: string, updatedFields: Partial<Reward>) => void;
}

export default function RewardsStore({ state, onAddCustomReward, onPurchaseReward, onDeleteReward, onEditReward }: RewardsStoreProps) {
  const { rewards, profile } = state;
  const [showAddForm, setShowAddForm] = useState(false);
  const [newReward, setNewReward] = useState({
    title: "",
    description: "",
    cost: 50
  });

  // Inline editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFields, setEditFields] = useState({
    title: "",
    description: "",
    cost: 50
  });

  const handleCreateReward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReward.title.trim() || newReward.cost <= 0) return;

    onAddCustomReward({
      title: newReward.title,
      description: newReward.description,
      cost: Number(newReward.cost),
      isCustom: true
    });

    setNewReward({
      title: "",
      description: "",
      cost: 50
    });
    setShowAddForm(false);
  };

  const startEditing = (r: Reward) => {
    setEditingId(r.id);
    setEditFields({
      title: r.title,
      description: r.description || "",
      cost: r.cost
    });
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId || !editFields.title.trim() || editFields.cost <= 0) return;

    onEditReward(editingId, {
      title: editFields.title,
      description: editFields.description,
      cost: Number(editFields.cost)
    });

    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header and Balance */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-md">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-indigo-400" /> Motivasyon ve Ödül Mağazası
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Görevlerden kazandığın altınları, suçluluk duymadan keyif alabileceğin kişisel ödüller için harca!
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-5 py-3 rounded-xl w-full sm:w-auto">
            <Coins className="h-6 w-6 text-indigo-400 animate-bounce" />
            <div>
              <p className="text-[10px] text-indigo-450 font-bold tracking-wider">CÜZDANDAKİ ALTIN</p>
              <p className="text-xl font-black text-white leading-none mt-0.5">{profile.gold} <span className="text-xs text-indigo-455 font-bold">ALTIN</span></p>
            </div>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="bg-slate-900/60 hover:bg-slate-900/90 text-white font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer border border-slate-800 transition-colors shrink-0"
          >
            <Plus className="h-4.5 w-4.5" /> Özel Ödül Ekle
          </button>
        </div>
      </div>

      {/* Custom Reward Creation Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-lg space-y-4"
        >
          <h3 className="font-bold text-white text-base flex items-center gap-2">
            <Gift className="h-5 w-5 text-indigo-400" /> Kendi Motivasyon Ödülünü Tasarla
          </h3>

          <form onSubmit={handleCreateReward} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Ödül İsmi</label>
                <input
                  type="text"
                  required
                  placeholder="örn: 1 Saat Netflix Keyfi, Çikolata Ye"
                  value={newReward.title}
                  onChange={(e) => setNewReward({ ...newReward, title: e.target.value })}
                  className="bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Açıklama</label>
                <input
                  type="text"
                  placeholder="örn: Suçluluk hissetmeden favori dizinden 1 bölüm izle"
                  value={newReward.description}
                  onChange={(e) => setNewReward({ ...newReward, description: e.target.value })}
                  className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Altın Maliyeti</label>
                <div className="relative">
                  <input
                     type="number"
                     required
                     min="10"
                     max="1000"
                     value={newReward.cost}
                     onChange={(e) => setNewReward({ ...newReward, cost: Number(e.target.value) })}
                     className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                   />
                  <Coins className="absolute right-3 top-2.5 h-4.5 w-4.5 text-indigo-400" />
                </div>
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
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white px-5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all"
              >
                Ödülü Kaydet
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rewards.map((reward) => {
          const canAfford = profile.gold >= reward.cost;
          const isEditing = editingId === reward.id;

          return (
            <div 
              key={reward.id} 
              className="bg-slate-900/40 border border-slate-850 rounded-2xl p-5 shadow-sm hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all flex flex-col justify-between gap-4 relative overflow-hidden"
            >
              {reward.purchasedCount > 0 && !isEditing && (
                <div className="absolute top-0 right-0 bg-indigo-500/10 text-indigo-400 border-b border-l border-indigo-500/20 px-3 py-1 rounded-bl-xl text-[10px] font-bold">
                  {reward.purchasedCount} Kez Alındı
                </div>
              )}

              {isEditing ? (
                /* INLINE EDIT REWARD FORM */
                <form onSubmit={handleEditSubmit} className="space-y-3 w-full">
                  <div className="flex justify-between items-center pb-1 border-b border-slate-800">
                    <span className="text-xs font-bold text-indigo-450">Ödülü Düzenle</span>
                    <button 
                      type="button" 
                      onClick={() => setEditingId(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Ödül İsmi</label>
                      <input
                        type="text"
                        required
                        value={editFields.title}
                        onChange={(e) => setEditFields({ ...editFields, title: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Açıklama</label>
                      <textarea
                        value={editFields.description}
                        onChange={(e) => setEditFields({ ...editFields, description: e.target.value })}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs w-full h-16 resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Maliyet (Altın)</label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={editFields.cost}
                        onChange={(e) => setEditFields({ ...editFields, cost: Number(e.target.value) })}
                        className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-white text-xs w-full"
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
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 text-xs font-bold rounded-lg cursor-pointer"
                    >
                      Kaydet
                    </button>
                  </div>
                </form>
              ) : (
                /* NORMAL VIEW REWARD */
                <>
                  <div className="space-y-2">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                      <Gift className="h-5 w-5" />
                    </div>
                    
                    <h4 className="font-bold text-white text-base tracking-tight">{reward.title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed min-h-[40px]">{reward.description || "Bu ödül için açıklama girilmemiş."}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-850 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Coins className="h-5 w-5 text-indigo-400" />
                      <span className="text-lg font-black text-white">{reward.cost}</span>
                      <span className="text-[10px] text-indigo-400 font-bold">ALTIN</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onPurchaseReward(reward.id, reward.cost)}
                        disabled={!canAfford}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                          canAfford 
                            ? "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-black hover:opacity-90" 
                            : "bg-slate-950/60 text-slate-600 border border-slate-900 cursor-not-allowed"
                        }`}
                      >
                        <Check className="h-4 w-4" /> Satın Al
                      </button>

                      {reward.isCustom && (
                        <>
                          <button
                            onClick={() => startEditing(reward)}
                            className="text-slate-500 hover:text-indigo-400 p-2 rounded-xl hover:bg-slate-950 transition-colors border border-transparent hover:border-slate-800 cursor-pointer"
                            title="Ödülü Düzenle"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("Bu özel ödülü silmek istediğinize emin misiniz?")) {
                                onDeleteReward(reward.id);
                              }
                            }}
                            className="text-slate-500 hover:text-red-400 p-2 rounded-xl hover:bg-slate-950 transition-colors border border-transparent hover:border-slate-800 cursor-pointer"
                            title="Ödülü Sil"
                          >
                            <Trash2 className="h-4.5 w-4.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
}
