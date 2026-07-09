import React from "react";
import { motion } from "motion/react";
import { 
  Trophy, Sparkles, Footprints, ShieldAlert, Flame, Coins, Heart, Sword, ShieldCheck, Star
} from "lucide-react";
import { Achievement, RPGState } from "../types";

interface AchievementsListProps {
  state: RPGState;
}

export default function AchievementsList({ state }: AchievementsListProps) {
  const { achievements, profile } = state;

  const getAchievementIcon = (iconName: string, unlocked: boolean) => {
    const cls = `h-6 w-6 ${unlocked ? "text-yellow-400" : "text-slate-500"}`;
    switch (iconName) {
      case "Footprints": return <Footprints className={cls} />;
      case "ShieldAlert": return <ShieldAlert className={cls} />;
      case "Flame": return <Flame className={cls} />;
      case "Sparkles": return <Sparkles className={cls} />;
      case "Trophy": return <Trophy className={cls} />;
      case "Coins": return <Coins className={cls} />;
      case "Heart": return <Heart className={cls} />;
      case "Sword": return <Sword className={cls} />;
      default: return <Star className={cls} />;
    }
  };

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const progressPercent = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  return (
    <div className="space-y-6">
      
      {/* Overview Block */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Trophy className="h-5 w-5 text-indigo-400" /> Şeref Holü (Başarımlar)
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Disiplinli yaşam mücadelende kazandığın başarıların ve kilitleri açılan unvanların.
            </p>
          </div>

          <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex items-center gap-4 shrink-0 min-w-[200px]">
            <div className="h-10 w-10 bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center rounded-lg text-indigo-400">
              <Trophy className="h-5.5 w-5.5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-bold">TAMAMLANAN BAŞARIM</p>
              <p className="text-xl font-black text-white">{unlockedCount} / {totalCount}</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6 space-y-2">
          <div className="flex justify-between items-center text-xs text-slate-400">
            <span>Kilit Açma Seviyesi</span>
            <span className="font-bold text-indigo-400">{Math.round(progressPercent)}%</span>
          </div>
          <div className="h-2 w-full bg-slate-950/80 rounded-full overflow-hidden border border-slate-900 p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.6 }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            ></motion.div>
          </div>
        </div>
      </div>

      {/* Grid of Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.map((ach) => (
          <div 
            key={ach.id} 
            className={`p-5 rounded-2xl border transition-all flex gap-4 items-start ${
              ach.unlocked 
                ? "bg-slate-900/40 border-slate-800 shadow-md hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)]" 
                : "bg-slate-950/10 border-slate-950 opacity-40"
            }`}
          >
            <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 border ${
              ach.unlocked 
                ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" 
                : "bg-slate-950 border-slate-900 text-slate-600"
            }`}>
              {getAchievementIcon(ach.icon, ach.unlocked)}
            </div>

            <div className="space-y-1 flex-1">
              <div className="flex items-center justify-between">
                <h4 className={`font-bold text-base ${ach.unlocked ? "text-white" : "text-slate-500"}`}>
                  {ach.title}
                </h4>
                {ach.unlocked && (
                  <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-black tracking-wider uppercase">
                    AÇILDI
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">{ach.description}</p>
              
              <div className="flex justify-between items-center pt-2">
                <span className="text-[10px] text-indigo-400 font-bold font-mono">+{ach.xpReward} BAŞARI XP</span>
                {ach.unlockedAt && (
                  <span className="text-[9px] text-slate-500 font-mono">Açılma: {ach.unlockedAt.split("T")[0]}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
