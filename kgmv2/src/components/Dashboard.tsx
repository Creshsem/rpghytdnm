import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Dumbbell, BookOpen, Target, Activity, Flame, Coins, 
  Sparkles, Award, Scale, HelpCircle, Save, ChevronRight, User,
  MessageSquare, Music, TrendingUp
} from "lucide-react";
import { RPGState, Stats } from "../types";

interface DashboardProps {
  state: RPGState;
  onUpdateHeight: (height: number) => void;
  onQuickLogActivity: (categoryName: string, desc: string, duration: number) => void;
  onQuickLogWeight: (weight: number) => void;
}

export default function Dashboard({ state, onUpdateHeight, onQuickLogActivity, onQuickLogWeight }: DashboardProps) {
  const { profile, stats, categories, health, activities } = state;
  const [height, setHeight] = useState(profile.height?.toString() || "");
  const [isEditingHeight, setIsEditingHeight] = useState(!profile.height);
  const [quickWeight, setQuickWeight] = useState("");
  const [quickActivity, setQuickActivity] = useState({
    desc: "",
    duration: 30,
    categoryId: categories[0]?.id || "spor"
  });
  const [loggingActivity, setLoggingActivity] = useState(false);
  const [loggingWeight, setLoggingWeight] = useState(false);

  // Get most recent weight
  const currentWeight = health.length > 0 ? health[health.length - 1].weight : null;
  
  // Calculate BMI
  let bmi: number | null = null;
  let bmiCategory = "";
  let bmiColor = "text-gray-400";

  if (profile.height && currentWeight) {
    const heightInMeters = profile.height / 100;
    bmi = parseFloat((currentWeight / (heightInMeters * heightInMeters)).toFixed(1));
    if (bmi < 18.5) {
      bmiCategory = "Zayıf";
      bmiColor = "text-yellow-400";
    } else if (bmi < 25) {
      bmiCategory = "Normal Kilo";
      bmiColor = "text-emerald-400";
    } else if (bmi < 30) {
      bmiCategory = "Fazla Kilolu";
      bmiColor = "text-orange-400";
    } else {
      bmiCategory = "Obez";
      bmiColor = "text-red-400";
    }
  }

  const statConfig = [
    { key: "strength" as keyof Stats, name: "Güç", label: "Strength", icon: Dumbbell, color: "from-red-500 to-orange-500", desc: "Fiziksel antrenman, spor, ağırlık ve hareketlilik eylemleri." },
    { key: "endurance" as keyof Stats, name: "Dayanıklılık", label: "Endurance", icon: Activity, color: "from-emerald-500 to-teal-500", desc: "Beslenme, uyku kalitesi, su tüketimi ve genel sağlıklı alışkanlıklar." },
    { key: "intelligence" as keyof Stats, name: "Zeka", label: "Intelligence", icon: BookOpen, color: "from-indigo-500 via-purple-500 to-pink-500", desc: "Kodlama, ders çalışma, kitap okuma, yabancı dil ve yeni fikirler." },
    { key: "focus" as keyof Stats, name: "Odak", label: "Focus", icon: Target, color: "from-purple-500 via-pink-500 to-red-500", desc: "Pomodoro seansları, derin çalışma, meditasyon ve disiplinli iş yönetimi." },
    { key: "charisma" as keyof Stats, name: "Karizma", label: "Charisma", icon: MessageSquare, color: "from-blue-400 to-indigo-500", desc: "Sosyal iletişim, insan ilişkileri, diksiyon, hitabet ve sunumlar." },
    { key: "creativity" as keyof Stats, name: "Yaratıcılık", label: "Creativity", icon: Music, color: "from-fuchsia-500 to-purple-600", desc: "Sanat, müzik, enstrüman çalma (örn. Gitar), resim, tasarım ve yaratıcı projeler." },
    { key: "finance" as keyof Stats, name: "Finans & Kariyer", label: "Finance & Career", icon: TrendingUp, color: "from-amber-500 to-emerald-600", desc: "Bütçe kontrolü, tasarruf, yatırımlar, kariyer gelişimi ve mesleki çalışmalar." }
  ];

  const handleSaveHeight = (e: React.FormEvent) => {
    e.preventDefault();
    const h = parseFloat(height);
    if (h > 50 && h < 250) {
      onUpdateHeight(h);
      setIsEditingHeight(false);
    }
  };

  const handleQuickActivitySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickActivity.desc.trim()) return;
    setLoggingActivity(true);
    const selectedCat = categories.find(c => c.id === quickActivity.categoryId)?.name || "Diğer";
    await onQuickLogActivity(selectedCat, quickActivity.desc, Number(quickActivity.duration));
    setQuickActivity({ ...quickActivity, desc: "" });
    setLoggingActivity(false);
  };

  const handleQuickWeightSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const w = parseFloat(quickWeight);
    if (w > 20 && w < 300) {
      setLoggingWeight(true);
      await onQuickLogWeight(w);
      setQuickWeight("");
      setLoggingWeight(false);
    }
  };

  // Percentages for stats visualization (cap at 100 for visual bars, or keep real value)
  const maxStatVal = Math.max(...Object.values(stats), 50);

  return (
    <div className="space-y-6">
      {/* Profile summary card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-slate-900/40 p-6 border border-slate-800 shadow-xl"
      >
        <div className="absolute top-0 right-0 h-32 w-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 h-24 w-24 bg-purple-500/10 rounded-full blur-2xl"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-[1.5px] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                  <User className="h-8 w-8 text-indigo-400" />
                </div>
              </div>
              <div className="absolute -bottom-1 -right-1 bg-indigo-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-slate-950 shadow-md">
                Lvl {profile.level}
              </div>
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                {profile.name} <Sparkles className="h-4 w-4 text-indigo-400" />
              </h1>
              <p className="text-sm text-slate-400">Hayatının RPG karakterini geliştiriyorsun</p>
            </div>
          </div>

          {/* Quick stats: Streak, Gold */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="bg-slate-900/60 px-4 py-2.5 rounded-xl border border-slate-800 flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500 animate-pulse" />
              <div>
                <p className="text-xs text-slate-400 font-medium">Seri (Streak)</p>
                <p className="text-lg font-bold text-orange-400">{profile.streak} Gün</p>
              </div>
            </div>

            <div className="bg-slate-900/60 px-4 py-2.5 rounded-xl border border-slate-800 flex items-center gap-2">
              <Coins className="h-5 w-5 text-yellow-400" />
              <div>
                <p className="text-xs text-slate-400 font-medium">Kasa (Altın)</p>
                <p className="text-lg font-bold text-yellow-400">{profile.gold} <span className="text-xs font-normal text-amber-200">ALTIN</span></p>
              </div>
            </div>

            <div className="bg-slate-900/60 px-4 py-2.5 rounded-xl border border-slate-800 flex items-center gap-2">
              <Award className="h-5 w-5 text-indigo-400" />
              <div>
                <p className="text-xs text-slate-400 font-medium">Toplam XP</p>
                <p className="text-lg font-bold text-indigo-300">{profile.xp} / {profile.xpToNextLevel}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Level XP Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-slate-400 mb-2 font-mono">
            <span>SEVİYE {profile.level}</span>
            <span>SEVİYE {profile.level + 1}</span>
          </div>
          <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (profile.xp / profile.xpToNextLevel) * 100)}%` }}
              transition={{ duration: 0.8 }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"
            ></motion.div>
          </div>
          <div className="mt-1 flex justify-between items-center text-xs">
            <span className="text-indigo-400 font-medium">Karakter Gelişimi: %{Math.round((profile.xp / profile.xpToNextLevel) * 100)}</span>
            <span className="text-slate-400">{profile.xpToNextLevel - profile.xp} XP Sonra Seviye Atla!</span>
          </div>
        </div>
      </motion.div>

      {/* Main Grid: Stats & Logging panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Stat allocation & values (7/12) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-400" /> Karakter Nitelikleri
              </h2>
              <span className="text-xs font-mono text-slate-400 bg-slate-950/40 border border-slate-850 px-2.5 py-1 rounded">Ana İstatistikler</span>
            </div>

            <div className="space-y-4">
              {statConfig.map((item) => {
                const value = stats[item.key] || 0;
                const percent = Math.min(100, (value / maxStatVal) * 100);
                const IconComponent = item.icon;

                return (
                  <div key={item.key} className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl hover:border-indigo-500/20 hover:shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)] transition-all">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center">
                          <IconComponent className="h-5 w-5 text-indigo-400" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-white text-base">{item.name}</h3>
                            <span className="text-xs text-slate-500 font-mono">({item.label})</span>
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-white font-mono">{value}</span>
                        <span className="text-[10px] text-slate-500 block font-bold tracking-wider">SKILL PTS</span>
                      </div>
                    </div>

                    <div className="h-2 w-full bg-slate-900/60 rounded-full overflow-hidden mt-3">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                      ></motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Health & BMI Section */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-emerald-500" /> Sağlık ve Vücut Formu
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Height Configuration */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                <h3 className="text-sm font-semibold text-slate-300 mb-2">Boy Bilgisi (BMI Hesaplama için)</h3>
                {isEditingHeight ? (
                  <form onSubmit={handleSaveHeight} className="flex gap-2">
                    <input
                      type="number"
                      required
                      placeholder="Boy (cm, örn: 178)"
                      value={height}
                      onChange={(e) => setHeight(e.target.value)}
                      className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                    />
                    <button 
                      type="submit" 
                      className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <Save className="h-4.5 w-4.5" /> Kaydet
                    </button>
                  </form>
                ) : (
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-slate-400">Güncel Boy</p>
                      <p className="text-lg font-bold text-white">{profile.height} cm</p>
                    </div>
                    <button 
                      onClick={() => setIsEditingHeight(true)}
                      className="text-xs text-indigo-400 hover:underline cursor-pointer"
                    >
                      Boyu Düzenle
                    </button>
                  </div>
                )}
              </div>

              {/* BMI Output */}
              <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-855 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-300">Vücut Kitle Endeksi (BMI)</h3>
                  {bmi ? (
                    <div className="mt-1">
                      <p className="text-2xl font-black text-white">{bmi}</p>
                      <p className={`text-xs font-bold ${bmiColor}`}>{bmiCategory}</p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 mt-2">Boy ve kilo kaydı girdikten sonra hesaplanacaktır.</p>
                  )}
                </div>
                <div className="h-12 w-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400">
                  <HelpCircle className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Logging Forms (5/12) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Quick Log Activity Form */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 h-16 w-16 bg-indigo-500/5 rounded-full blur-xl"></div>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-400" /> Pratik Aktivite Kaydı
            </h2>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Az önce ne yaptın? Buraya yaz, yapay zeka analiz etsin ve doğrudan RPG istatistiği, XP ve Altın kazandırsın!
            </p>

            <form onSubmit={handleQuickActivitySubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">Aktivite Açıklaması</label>
                <input
                  type="text"
                  required
                  placeholder="örn: 40 dakika bacak antrenmanı yaptım"
                  value={quickActivity.desc}
                  onChange={(e) => setQuickActivity({ ...quickActivity, desc: e.target.value })}
                  className="bg-slate-950 border border-slate-850 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 w-full focus:ring-1 focus:ring-indigo-500/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 font-sans">Kategori</label>
                  <select
                    value={quickActivity.categoryId}
                    onChange={(e) => setQuickActivity({ ...quickActivity, categoryId: e.target.value })}
                    className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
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
                    value={quickActivity.duration}
                    onChange={(e) => setQuickActivity({ ...quickActivity, duration: Number(e.target.value) })}
                    className="bg-slate-950 border border-slate-855 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 w-full"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loggingActivity}
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded-xl text-sm shadow-lg shadow-indigo-500/10 cursor-pointer flex items-center justify-center gap-2 transition-all mt-2"
              >
                {loggingActivity ? "Aktivite Analiz Ediliyor..." : (
                  <>Aktiviteyi Kaydet <ChevronRight className="h-4 w-4" /></>
                )}
              </button>
            </form>
          </div>

          {/* Quick Log Weight Form */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Scale className="h-5 w-5 text-emerald-400" /> Günlük Kilo Kaydı
            </h2>
            
            <form onSubmit={handleQuickWeightSubmit} className="space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <input
                    type="number"
                    required
                    step="0.1"
                    min="20"
                    max="300"
                    placeholder="Kilo (kg, örn: 74.5)"
                    value={quickWeight}
                    onChange={(e) => setQuickWeight(e.target.value)}
                    className="bg-slate-950 border border-slate-850 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-emerald-500 w-full"
                  />
                  <span className="absolute right-4 top-2.5 text-xs text-slate-500 font-bold">KG</span>
                </div>
                
                <button
                  type="submit"
                  disabled={loggingWeight}
                  className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold px-5 py-2.5 rounded-xl text-sm cursor-pointer transition-colors"
                >
                  {loggingWeight ? "Kayıt..." : "Kaydet"}
                </button>
              </div>
            </form>

            {/* Recent weight updates history brief */}
            <div className="mt-4 pt-4 border-t border-slate-800/80">
              <h3 className="text-xs font-semibold text-slate-400 mb-2">Son Tartı Ölçümleri</h3>
              {health.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Henüz kilo kaydı girmedin.</p>
              ) : (
                <div className="space-y-2">
                  {health.slice(-3).reverse().map((h) => (
                    <div key={h.id} className="flex justify-between items-center text-xs text-slate-300 bg-slate-950/40 p-2 rounded-lg border border-slate-800/50">
                      <span>{h.date}</span>
                      <span className="font-bold text-white">{h.weight} kg</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick activity log history list brief */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 shadow-lg">
            <h2 className="text-lg font-bold text-white mb-3">Son Gelişmeler</h2>
            {activities.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4">Henüz aktivite kaydı bulunmuyor.</p>
            ) : (
              <div className="space-y-3">
                {activities.slice(-3).reverse().map((act) => (
                  <div key={act.id} className="p-3 bg-slate-950/40 border border-slate-850 rounded-lg text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-indigo-400">{act.category}</span>
                      <span className="text-slate-500">{act.date}</span>
                    </div>
                    <p className="text-white text-xs">{act.description}</p>
                    <div className="flex gap-2 text-[10px] text-slate-400 font-semibold pt-1">
                      <span className="text-indigo-400 font-bold">+{act.xpEarned} XP</span>
                      <span className="text-yellow-400 font-bold">+{act.goldEarned} Altın</span>
                    </div>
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
