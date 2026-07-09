import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, Heart, Activity, Droplet, Clock, RefreshCw, Compass, MessageSquare } from "lucide-react";
import { RPGState } from "../types";

interface AIRecommendationsProps {
  state: RPGState;
  onGenerateRecommendations: () => Promise<void>;
}

export default function AIRecommendations({ state, onGenerateRecommendations }: AIRecommendationsProps) {
  const [loading, setLoading] = useState(false);
  const recommendation = state.aiRecommendations;

  const handleGenerate = async () => {
    setLoading(true);
    await onGenerateRecommendations();
    setLoading(false);
  };

  // Custom parser to split sections and format them beautifully in Turkish gamified cards
  const renderFormattedRecommendation = (text: string) => {
    if (!text) return null;

    // Split text by lines
    const lines = text.split("\n");
    let currentSection: string | null = null;
    let sectionContent: string[] = [];
    const sections: { title: string; content: string[] }[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (trimmed.startsWith("###") || trimmed.startsWith("##") || trimmed.startsWith("**")) {
        // New section
        if (currentSection) {
          sections.push({ title: currentSection, content: [...sectionContent] });
        }
        currentSection = trimmed.replace(/[#*]/g, "").trim();
        sectionContent = [];
      } else if (trimmed) {
        sectionContent.push(trimmed);
      }
    });

    if (currentSection) {
      sections.push({ title: currentSection, content: [...sectionContent] });
    }

    // If parsing failed to identify sections, just print lines
    if (sections.length === 0) {
      return (
        <div className="space-y-4 text-slate-300 text-sm leading-relaxed p-4 bg-slate-950/60 rounded-xl border border-slate-850">
          {lines.map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {sections.map((sec, idx) => {
          // Identify icons based on section titles
          let IconComponent = Compass;
          let iconColor = "text-indigo-400";
          let bgGradient = "from-indigo-500/5 to-transparent";
          let borderCls = "border-indigo-500/10";

          const titleLower = sec.title.toLowerCase();
          if (titleLower.includes("form") || titleLower.includes("kilo") || titleLower.includes("simya") || titleLower.includes("bmi")) {
            IconComponent = Activity;
            iconColor = "text-indigo-400";
            bgGradient = "from-indigo-500/5 to-transparent";
            borderCls = "border-indigo-500/10 hover:border-indigo-500/20";
          } else if (titleLower.includes("can") || titleLower.includes("enerji") || titleLower.includes("su") || titleLower.includes("uyku")) {
            IconComponent = Droplet;
            iconColor = "text-purple-400";
            bgGradient = "from-purple-500/5 to-transparent";
            borderCls = "border-purple-500/10 hover:border-purple-500/20";
          } else if (titleLower.includes("görev") || titleLower.includes("harita") || titleLower.includes("hafta") || titleLower.includes("tavsiye")) {
            IconComponent = Clock;
            iconColor = "text-pink-400";
            bgGradient = "from-pink-500/5 to-transparent";
            borderCls = "border-pink-500/10 hover:border-pink-500/20";
          } else if (titleLower.includes("analiz") || titleLower.includes("durum") || titleLower.includes("istatistik")) {
            IconComponent = Heart;
            iconColor = "text-indigo-400";
            bgGradient = "from-indigo-500/5 to-transparent";
            borderCls = "border-indigo-500/10 hover:border-indigo-500/20";
          }

          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={idx}
              className={`p-5 rounded-2xl bg-gradient-to-b ${bgGradient} border ${borderCls} space-y-3 shadow-sm`}
            >
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-slate-950 flex items-center justify-center border border-slate-800">
                  <IconComponent className={`h-5 w-5 ${iconColor}`} />
                </div>
                <h3 className="font-black text-white text-base tracking-tight font-rpg">
                  {sec.title}
                </h3>
              </div>

              <div className="space-y-2 pl-2 border-l border-slate-800">
                {sec.content.map((item, cIdx) => {
                  const isBullet = item.trim().startsWith("-") || item.trim().startsWith("*");
                  const contentClean = item.replace(/^[-*]\s*/, "");
                  
                  // Highlight bold patterns
                  const parts = contentClean.split(/(\*\*.*?\*\*)/g);

                  return (
                    <div key={cIdx} className={`text-sm leading-relaxed text-slate-300 ${isBullet ? "flex items-start gap-2 py-0.5" : "py-1"}`}>
                      {isBullet && <span className={`text-base ${iconColor} select-none leading-none mt-0.5`}>•</span>}
                      <span className="flex-1">
                        {parts.map((part, pIdx) => {
                          if (part.startsWith("**") && part.endsWith("**")) {
                            return (
                              <strong key={pIdx} className="text-white font-bold">
                                {part.substring(2, part.length - 2)}
                              </strong>
                            );
                          }
                          return part;
                        })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Intro and Generate wisdom card */}
      <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 relative z-10">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Compass className="h-5 w-5 text-indigo-400" /> Şaman Tapınağı (Kişiselleştirilmiş Öneriler)
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
              Yapay zeka şamanı; boy, kilo, su, uyku verilerinizi ve gelişim istatistiklerinizi analiz ederek size özel simyacı formülleri ve disiplin önerileri sunar.
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-extrabold py-3 px-5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-indigo-500/10"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                Şaman Kehaneti Okunuyor...
              </>
            ) : (
              <>
                <Sparkles className="h-4.5 w-4.5 animate-pulse text-white" />
                Şaman Önerilerini Güncelle
              </>
            )}
          </button>
        </div>
      </div>

      {/* Output Display */}
      {recommendation ? (
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs text-slate-500 font-mono pl-1">
              <span>Raporlama Tarihi: {recommendation.date.split("T")[0]}</span>
              {recommendation.isOffline ? (
                <span className="text-amber-400 font-bold flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-lg text-[10px]">
                  🧙‍♂️ Kadim Şaman Kütüphanesi Aktif (Yedek Sistem)
                </span>
              ) : (
                <span className="text-indigo-400 font-bold flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-indigo-400" /> Can Puanı & Güç Dengesi Stabil
                </span>
              )}
            </div>

            {renderFormattedRecommendation(recommendation.content)}
          </div>

          {/* Shaman's Assigned Quests list */}
          {recommendation.quests && recommendation.quests.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-slate-900/30 border border-slate-800/80 p-5 rounded-2xl space-y-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="space-y-0.5">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-400" /> Atanan Şaman Görevleri
                  </h3>
                  <p className="text-[11px] text-slate-500">Raporla birlikte karakterinizin gelişimi için tanımlanan hedefler.</p>
                </div>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-lg font-bold font-mono">
                  AKTİF GÖREVLERİNİZE EKLENDİ
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendation.quests.map((q: any, i: number) => (
                  <div key={i} className="p-4 bg-slate-950/50 border border-slate-850 rounded-xl flex flex-col justify-between space-y-3 hover:border-indigo-500/20 transition-all">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">
                          {q.category}
                        </span>
                        <span className="text-[9px] font-mono text-slate-500 font-bold uppercase">
                          {q.difficulty === 'easy' ? 'Kolay' : q.difficulty === 'hard' ? 'Zor' : 'Orta'}
                        </span>
                      </div>
                      <h4 className="font-bold text-white text-xs leading-snug line-clamp-1">{q.title}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{q.description}</p>
                    </div>
                    
                    <div className="flex items-center justify-between pt-2 border-t border-slate-850/60 text-[10px] font-mono text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <span className="text-amber-400 font-bold">★ {q.xpReward} XP</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-yellow-500 font-bold">🪙 {q.goldReward} G</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      ) : (
        <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-12 text-center space-y-4">
          <MessageSquare className="h-12 w-12 text-slate-500 mx-auto opacity-40" />
          <div className="space-y-1">
            <h4 className="font-bold text-white text-base">Henüz Şaman Raporu Alınmadı</h4>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Sağlıklı yaşam önerileri, kilo analizi, uyku, su tüketimi ve haftalık hedefler içeren yapay zeka analiz raporunuzu oluşturmak için yukarıdaki butona tıklayın.
            </p>
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-slate-900/60 hover:bg-slate-900/90 text-white border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            {loading ? "Şaman Çağırılıyor..." : "İlk Şaman Raporunu Al"}
          </button>
        </div>
      )}

    </div>
  );
}
