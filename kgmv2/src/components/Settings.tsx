import React, { useState } from "react";
import { 
  Key, RefreshCw, User, Dumbbell, Trash2, Copy, Check, Eye, EyeOff, 
  Database, AlertTriangle, Save, Settings as SettingsIcon, Code, ShieldCheck
} from "lucide-react";
import { RPGState, Stats } from "../types";

interface SettingsProps {
  state: RPGState;
  onUpdateState: (newState: RPGState | ((prev: RPGState) => RPGState)) => void;
  onResetState: () => void;
}

export default function Settings({ state, onUpdateState, onResetState }: SettingsProps) {
  // 1. API Key State
  const [apiKey, setApiKey] = useState(state.customGeminiApiKey || "");
  const [showApiKey, setShowApiKey] = useState(false);
  const [apiKeySaved, setApiKeySaved] = useState(false);

  // 2. Profile Visual States
  const [name, setName] = useState(state.profile.name);
  const [level, setLevel] = useState(state.profile.level);
  const [xp, setXp] = useState(state.profile.xp);
  const [xpToNextLevel, setXpToNextLevel] = useState(state.profile.xpToNextLevel);
  const [gold, setGold] = useState(state.profile.gold);
  const [streak, setStreak] = useState(state.profile.streak);
  const [height, setHeight] = useState(state.profile.height || 175);

  // 3. Stats Visual States
  const [strength, setStrength] = useState(state.stats.strength);
  const [endurance, setEndurance] = useState(state.stats.endurance);
  const [intelligence, setIntelligence] = useState(state.stats.intelligence);
  const [focus, setFocus] = useState(state.stats.focus);
  const [charisma, setCharisma] = useState(state.stats.charisma);
  const [creativity, setCreativity] = useState(state.stats.creativity);
  const [finance, setFinance] = useState(state.stats.finance);

  const [visualSaved, setVisualSaved] = useState(false);

  // 4. JSON Editor States
  const [jsonString, setJsonString] = useState(JSON.stringify(state, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [jsonSuccess, setJsonSuccess] = useState(false);
  const [copied, setCopied] = useState(false);

  // 5. Reset confirmation
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Handles Saving API Key
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateState((prev) => {
      const updated = {
        ...prev,
        customGeminiApiKey: apiKey.trim() || undefined
      };
      // Keep JSON editor in sync
      setJsonString(JSON.stringify(updated, null, 2));
      return updated;
    });
    setApiKeySaved(true);
    setTimeout(() => setApiKeySaved(false), 3000);
  };

  // Handles Saving Visual Profile/Stats Edits
  const handleSaveVisual = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateState((prev) => {
      const updated = {
        ...prev,
        profile: {
          ...prev.profile,
          name,
          level: Number(level),
          xp: Number(xp),
          xpToNextLevel: Number(xpToNextLevel),
          gold: Number(gold),
          streak: Number(streak),
          height: Number(height),
        },
        stats: {
          strength: Number(strength),
          endurance: Number(endurance),
          intelligence: Number(intelligence),
          focus: Number(focus),
          charisma: Number(charisma),
          creativity: Number(creativity),
          finance: Number(finance),
        }
      };
      setJsonString(JSON.stringify(updated, null, 2));
      return updated;
    });
    setVisualSaved(true);
    setTimeout(() => setVisualSaved(false), 3000);
  };

  // Handles JSON State Import
  const handleUpdateJson = () => {
    try {
      setJsonError(null);
      const parsed = JSON.parse(jsonString) as RPGState;
      
      // Basic structures check
      if (!parsed.profile || typeof parsed.profile !== "object") {
        throw new Error("Geçersiz profil yapısı.");
      }
      if (!parsed.stats || typeof parsed.stats !== "object") {
        throw new Error("Geçersiz istatistikler yapısı.");
      }
      if (!Array.isArray(parsed.categories)) {
        throw new Error("Kategoriler listesi (categories) bir dizi olmalıdır.");
      }
      
      onUpdateState(parsed);
      
      // Update visual form fields to match imported JSON
      setName(parsed.profile.name);
      setLevel(parsed.profile.level);
      setXp(parsed.profile.xp);
      setXpToNextLevel(parsed.profile.xpToNextLevel);
      setGold(parsed.profile.gold);
      setStreak(parsed.profile.streak);
      setHeight(parsed.profile.height || 175);
      
      setStrength(parsed.stats.strength);
      setEndurance(parsed.stats.endurance);
      setIntelligence(parsed.stats.intelligence);
      setFocus(parsed.stats.focus);
      setCharisma(parsed.stats.charisma);
      setCreativity(parsed.stats.creativity);
      setFinance(parsed.stats.finance);

      if (parsed.customGeminiApiKey) {
        setApiKey(parsed.customGeminiApiKey);
      }

      setJsonSuccess(true);
      setTimeout(() => setJsonSuccess(false), 3000);
    } catch (err: any) {
      setJsonError(err.message || "Geçersiz JSON formatı.");
    }
  };

  // Copy current JSON to clipboard
  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Format current state to JSON string on demand
  const handleSyncJson = () => {
    setJsonString(JSON.stringify(state, null, 2));
  };

  return (
    <div className="space-y-8" id="settings-view">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-850 pb-5">
        <div>
          <h2 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-indigo-400" /> GELİŞMİŞ AYARLAR & KONTROL PANELİ
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Gemini API anahtarınızı yapılandırın, RPG durumunuzu düzenleyin veya verilerinizi sıfırlayın.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: API Key and Reset */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* 1. Gemini API Key Configuration */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black text-white flex items-center gap-2 tracking-wide">
              <Key className="h-4 w-4 text-indigo-400" /> KİŞİSEL GEMINI API ANAHTARI
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              Uygulamanın şaman tavsiyeleri, görev oluşturma ve otomatik analiz gibi tüm yapay zeka özelliklerinde 
              <strong> kendi ücretsiz Gemini API anahtarınızı</strong> kullanabilirsiniz. Böylece sistem kotasından 
              bağımsız, sınırsız bir deneyim elde edersiniz.
            </p>

            <form onSubmit={handleSaveApiKey} className="space-y-3">
              <label className="block text-[10px] text-slate-500 font-bold uppercase font-mono">
                Gemini API Key (API Anahtarı)
              </label>
              <div className="relative">
                <input 
                  type={showApiKey ? "text" : "password"} 
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 pr-10 text-xs font-mono text-slate-200 placeholder:text-slate-700 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="text-[10px] font-mono flex items-center gap-1">
                  {state.customGeminiApiKey ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <ShieldCheck className="h-3 w-3" /> Kişisel Anahtar Aktif
                    </span>
                  ) : (
                    <span className="text-amber-500">
                      ⚠️ Varsayılan Sistem Anahtarı Aktif
                    </span>
                  )}
                </span>
                
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1.5 px-4 rounded-lg text-xs cursor-pointer flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/10"
                >
                  <Save className="h-3.5 w-3.5" /> Kaydet
                </button>
              </div>
            </form>

            {apiKeySaved && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>API anahtarınız başarıyla kaydedildi! Yapay zeka istekleriniz artık bu anahtarla yapılacak.</span>
              </div>
            )}
          </div>

          {/* 2. Danger Zone & Reset */}
          <div className="bg-red-950/10 border border-red-900/30 rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-black text-red-400 flex items-center gap-2 tracking-wide">
              <AlertTriangle className="h-4 w-4 text-red-500" /> TEHLİKELİ BÖLGE (DANGER ZONE)
            </h3>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              Tüm karakter seviyenizi, kazanılan altınları, tamamlanan görevleri, istatistikleri ve 
              giriş yapılan tüm geçmiş verileri tamamen silebilirsiniz. Bu işlem geri alınamaz!
            </p>

            {!showResetConfirm ? (
              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className="w-full bg-red-900/20 hover:bg-red-900/30 border border-red-800/40 text-red-400 font-bold py-2.5 px-4 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-2 transition-all"
              >
                <Trash2 className="h-4 w-4 text-red-400" /> TÜM VERİLERİ SIFIRLA
              </button>
            ) : (
              <div className="bg-red-950/40 border border-red-500/40 p-4 rounded-xl space-y-3">
                <p className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                  <AlertTriangle className="h-4 w-4 shrink-0" /> Emin misiniz?
                </p>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  Tüm ilerlemeniz kalıcı olarak silinecektir. Tarayıcı yerel depolama alanı temizlenecektir.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      onResetState();
                      setShowResetConfirm(false);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-3 rounded-lg text-xs cursor-pointer transition-all"
                  >
                    Evet, Tamamen Sıfırla
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(false)}
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-slate-300 font-bold py-2 px-3 rounded-lg text-xs cursor-pointer transition-all border border-slate-800"
                  >
                    Vazgeç
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Visual State Editor & JSON Editor */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* 3. Character Profile & Stats Form */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h3 className="text-sm font-black text-white flex items-center gap-2 tracking-wide border-b border-slate-850 pb-3">
              <User className="h-4 w-4 text-indigo-400" /> KARAKTER PROFİLİ & NİTELİK EDİTÖRÜ
            </h3>

            <form onSubmit={handleSaveVisual} className="space-y-6">
              
              {/* Profile fields row */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Temel Kimlik Bilgileri</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Karakter Adı</label>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Mevcut Seviye</label>
                    <input 
                      type="number" 
                      value={level} 
                      min="1"
                      onChange={(e) => setLevel(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Deneyim Puanı (XP)</label>
                    <input 
                      type="number" 
                      value={xp} 
                      min="0"
                      onChange={(e) => setXp(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Sonraki Seviye XP</label>
                    <input 
                      type="number" 
                      value={xpToNextLevel} 
                      min="10"
                      onChange={(e) => setXpToNextLevel(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Altın Miktarı</label>
                    <input 
                      type="number" 
                      value={gold} 
                      min="0"
                      onChange={(e) => setGold(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Seri (Streak) Gün</label>
                    <input 
                      type="number" 
                      value={streak} 
                      min="0"
                      onChange={(e) => setStreak(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Stats fields row */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider font-mono">Karakter İstatistikleri</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Güç (STR)</label>
                    <input 
                      type="number" 
                      value={strength} 
                      min="0"
                      onChange={(e) => setStrength(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Dayanıklılık (END)</label>
                    <input 
                      type="number" 
                      value={endurance} 
                      min="0"
                      onChange={(e) => setEndurance(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Zeka (INT)</label>
                    <input 
                      type="number" 
                      value={intelligence} 
                      min="0"
                      onChange={(e) => setIntelligence(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Odak (FOC)</label>
                    <input 
                      type="number" 
                      value={focus} 
                      min="0"
                      onChange={(e) => setFocus(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Karizma (CHA)</label>
                    <input 
                      type="number" 
                      value={charisma} 
                      min="0"
                      onChange={(e) => setCharisma(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Yaratıcılık (CRE)</label>
                    <input 
                      type="number" 
                      value={creativity} 
                      min="0"
                      onChange={(e) => setCreativity(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Finans (FIN)</label>
                    <input 
                      type="number" 
                      value={finance} 
                      min="0"
                      onChange={(e) => setFinance(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[10px] text-slate-500 font-semibold font-mono">Boy (cm)</label>
                    <input 
                      type="number" 
                      value={height} 
                      min="50"
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer flex items-center gap-1.5 transition-all shadow-md shadow-indigo-600/15"
                >
                  <Save className="h-4 w-4" /> Karakteri Güncelle
                </button>
              </div>

            </form>

            {visualSaved && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl flex items-center gap-2 animate-pulse">
                <Check className="h-4 w-4 shrink-0" />
                <span>Karakter profiliniz ve nitelikleriniz başarıyla güncellendi!</span>
              </div>
            )}
          </div>

          {/* 4. Complete JSON State Editor */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-850 pb-3">
              <h3 className="text-sm font-black text-white flex items-center gap-2 tracking-wide">
                <Code className="h-4 w-4 text-purple-400" /> GELİŞMİŞ JSON VERİ EDİTÖRÜ
              </h3>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleSyncJson}
                  className="text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg font-mono flex items-center gap-1 cursor-pointer hover:bg-slate-900 transition-all"
                  title="Mevcut state ile eşitle"
                >
                  <RefreshCw className="h-3 w-3" /> State Eşitle
                </button>
                <button
                  onClick={handleCopyJson}
                  className="text-xs text-slate-400 hover:text-white bg-slate-950 border border-slate-850 px-2 py-1 rounded-lg font-mono flex items-center gap-1 cursor-pointer hover:bg-slate-900 transition-all"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" /> Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" /> Kopyala
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Tüm oyun durumunu JSON formatında dışa aktarabilir, yedekleyebilir veya doğrudan kod biçiminde düzenleyip geri yükleyebilirsiniz. 
              Gelişmiş kullanıcılar ve testler için idealdir.
            </p>

            <div className="space-y-3">
              <textarea
                value={jsonString}
                onChange={(e) => setJsonString(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-[11px] font-mono text-slate-300 h-64 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 leading-relaxed"
                spellCheck="false"
              />

              <div className="flex justify-end">
                <button
                  onClick={handleUpdateJson}
                  className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-5 rounded-xl text-xs cursor-pointer flex items-center gap-1.5 transition-all shadow-md shadow-purple-600/15"
                >
                  <Database className="h-4 w-4" /> JSON Kodunu Uygula & Yükle
                </button>
              </div>
            </div>

            {jsonError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-xs p-3 rounded-xl flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">JSON Hatası</p>
                  <p className="text-slate-400 text-[11px] font-mono">{jsonError}</p>
                </div>
              </div>
            )}

            {jsonSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-3 rounded-xl flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0" />
                <span>JSON verileri başarıyla çözümlendi, doğrulandı ve yüklendi!</span>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
