import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const PORT = 3000;
const app = express();

// Enable JSON parsing
app.use(express.json());

// Lazy-initialize Gemini client to prevent crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(req?: Request): GoogleGenAI {
  const customKey = req?.headers["x-gemini-api-key"] as string | undefined;
  const apiKey = customKey || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY bulunamadı. Lütfen Ayarlar sekmesinden kendi API anahtarınızı girin.");
  }
  
  if (customKey) {
    return new GoogleGenAI({
      apiKey: customKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API Routes
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ==========================================
// OFFLINE FALLBACK ENGINES (FOR API FAILURES & QUOTA EXCEEDED / 429)
// ==========================================

function fallbackGenerateQuests(categories: any[], level: number, stats: any, count: number = 3) {
  const pool: any[] = [];

  // Define quest templates per category ID
  const templates: Record<string, any[]> = {
    spor: [
      {
        title: "Kardiyo Muhafızı Ritüeli",
        description: "Bedenini zinde tutmak için 25 dakika tempolu yürüyüş veya koşu yap.",
        category: "Spor & Fitness",
        primaryStat: "strength",
        type: "daily",
        difficulty: "easy",
        xpReward: 20,
        goldReward: 15
      },
      {
        title: "Demir Beden Sınavı",
        description: "Kas gücünü ve mukavemetini artırmak için 3 set şınav, squat ve lunge egzersizlerini tamamla.",
        category: "Spor & Fitness",
        primaryStat: "strength",
        type: "daily",
        difficulty: "medium",
        xpReward: 40,
        goldReward: 30
      },
      {
        title: "Kutsal Dayanıklılık Tapınağı",
        description: "Sınırlarını aşmak için 50 dakikalık yoğun bir spor seansı gerçekleştir.",
        category: "Spor & Fitness",
        primaryStat: "endurance",
        type: "weekly",
        difficulty: "hard",
        xpReward: 80,
        goldReward: 60
      }
    ],
    zeka: [
      {
        title: "Zihin Sarayını Güçlendir",
        description: "En az 20 sayfa kurgusal olmayan veya mesleki kitap oku, önemli kavramları zihnine kazı.",
        category: "Zeka & Öğrenme",
        primaryStat: "intelligence",
        type: "daily",
        difficulty: "easy",
        xpReward: 20,
        goldReward: 15
      },
      {
        title: "Akademi Parşömeni Sentezi",
        description: "Bugün yeni bir teknoloji, yabancı dil veya bilimsel kavram hakkında 30 dakikalık derin araştırma yap.",
        category: "Zeka & Öğrenme",
        primaryStat: "intelligence",
        type: "daily",
        difficulty: "medium",
        xpReward: 35,
        goldReward: 25
      },
      {
        title: "Büyük Kütüphane Keşfi",
        description: "Kendini geliştirmek istediğin karmaşık bir konuda 1.5 saatlik kapsamlı bir çevrimiçi kurs veya ders tamamla.",
        category: "Zeka & Öğrenme",
        primaryStat: "intelligence",
        type: "weekly",
        difficulty: "hard",
        xpReward: 90,
        goldReward: 70
      }
    ],
    odak: [
      {
        title: "Zen Meditasyonu Ritüeli",
        description: "Zihnini gürültülerden arındırmak için 10 dakika sessizce nefesine odaklanarak meditasyon yap.",
        category: "Odak & Disiplin",
        primaryStat: "focus",
        type: "daily",
        difficulty: "easy",
        xpReward: 15,
        goldReward: 12
      },
      {
        title: "Zaman Bükücü Pomodoro Seansı",
        description: "Tüm bildirimleri kapatarak 45 dakika boyunca tek bir önemli işe tam konsantre şekilde odaklan.",
        category: "Odak & Disiplin",
        primaryStat: "focus",
        type: "daily",
        difficulty: "medium",
        xpReward: 40,
        goldReward: 30
      },
      {
        title: "Derin Odaklanma Başarısı",
        description: "Bugün 2 saat boyunca kesintisiz, akışta kalarak (Deep Work) üretkenliğini zirveye taşı.",
        category: "Odak & Disiplin",
        primaryStat: "focus",
        type: "weekly",
        difficulty: "hard",
        xpReward: 85,
        goldReward: 65
      }
    ],
    dayaniklilik: [
      {
        title: "Can İksiri Tüketimi",
        description: "Hücrelerini ve enerjini yenilemek için bugün en az 2.5 Litre su tüket.",
        category: "Sağlık & Beslenme",
        primaryStat: "endurance",
        type: "daily",
        difficulty: "easy",
        xpReward: 15,
        goldReward: 10
      },
      {
        title: "Hafiflik ve Şifa İksiri",
        description: "Bugün işlenmiş gıdalardan, şekerli sıvılardan uzak durup tamamen temiz ve taze beslen.",
        category: "Sağlık & Beslenme",
        primaryStat: "endurance",
        type: "daily",
        difficulty: "medium",
        xpReward: 35,
        goldReward: 25
      },
      {
        title: "Morpheus'un Kutsal Uykusu",
        description: "Büyüme hormonunu ve zihnini yenilemek için bu gece tam 8 saat kaliteli uyku uyu.",
        category: "Sağlık & Beslenme",
        primaryStat: "endurance",
        type: "daily",
        difficulty: "medium",
        xpReward: 30,
        goldReward: 20
      }
    ],
    sosyal: [
      {
        title: "Kolektif Bilinç Bağlantısı",
        description: "Eski bir arkadaşını veya sevdiğin bir yakınını arayıp 15 dakika hatır sor, bağları güçlendir.",
        category: "Sosyal & İletişim",
        primaryStat: "charisma",
        type: "daily",
        difficulty: "easy",
        xpReward: 20,
        goldReward: 15
      },
      {
        title: "Hitabet Sanatı Sınavı",
        description: "Bir toplulukta, toplantıda veya sosyal ortamda fikirlerini cesurca ve akıcı bir şekilde ifade et.",
        category: "Sosyal & İletişim",
        primaryStat: "charisma",
        type: "daily",
        difficulty: "medium",
        xpReward: 40,
        goldReward: 30
      }
    ],
    sanat: [
      {
        title: "Yaratıcı İlham Kıvılcımı",
        description: "Resim, müzik, yazı veya herhangi bir tasarım alanında 20 dakikalık özgür bir eskiz/karalama çalışması yap.",
        category: "Sanat & Yaratıcılık",
        primaryStat: "creativity",
        type: "daily",
        difficulty: "easy",
        xpReward: 20,
        goldReward: 15
      },
      {
        title: "Şaheser Prototipi",
        description: "Yaratıcı bir proje için 45 dakika boyunca tutkuyla çalış, somut bir ilerleme kaydet.",
        category: "Sanat & Yaratıcılık",
        primaryStat: "creativity",
        type: "weekly",
        difficulty: "medium",
        xpReward: 50,
        goldReward: 40
      }
    ],
    finans: [
      {
        title: "Altın Sikke Sayımı",
        description: "Bu haftaki harcamalarını gözden geçir, gereksiz abonelik ve harcamaları kısıtlayarak tasarruf et.",
        category: "Finans & Kariyer",
        primaryStat: "finance",
        type: "daily",
        difficulty: "easy",
        xpReward: 20,
        goldReward: 15
      },
      {
        title: "Portföy Geliştirme Seansı",
        description: "Mesleki becerilerini veya finansal okuryazarlığını artıracak 40 dakikalık bir araştırma gerçekleştir.",
        category: "Finans & Kariyer",
        primaryStat: "finance",
        type: "daily",
        difficulty: "medium",
        xpReward: 45,
        goldReward: 35
      }
    ]
  };

  // Build the list based on user's categories
  categories.forEach(cat => {
    const list = templates[cat.id] || templates["odak"];
    const catLevel = cat.level || 1;
    let preferredDiff = "easy";
    if (catLevel >= 3 && catLevel <= 5) preferredDiff = "medium";
    if (catLevel >= 6) preferredDiff = "hard";

    const match = list.find(t => t.difficulty === preferredDiff) || list[0];
    pool.push({
      ...match,
      category: cat.name,
      primaryStat: cat.primaryStat || match.primaryStat
    });
  });

  // If we don't have enough quests, fill with general ones
  while (pool.length < count) {
    pool.push({
      title: "Bilge Şamanın Günlük Pratiği",
      description: "Sağlıklı ve odaklanmış bir yaşam için bugün kendine 15 dakika ayır ve derin nefes egzersizleri yap.",
      category: "Odak & Disiplin",
      primaryStat: "focus",
      type: "daily",
      difficulty: "easy",
      xpReward: 20,
      goldReward: 15
    });
  }

  return pool.slice(0, count);
}

function fallbackEvaluateQuest(title: string, description: string, categoryName: string, primaryStat: string, categoryLevel: number = 1) {
  const levelBonus = 1 + (categoryLevel - 1) * 0.1;
  
  let difficulty = "medium";
  const lowerTitle = (title + " " + (description || "")).toLowerCase();
  if (lowerTitle.includes("koş") || lowerTitle.includes("ağır") || lowerTitle.includes("proje") || lowerTitle.includes("saat") || lowerTitle.includes("zor")) {
    difficulty = "hard";
  } else if (lowerTitle.includes("su") || lowerTitle.includes("basit") || lowerTitle.includes("oku") || lowerTitle.includes("dakika") || lowerTitle.includes("ufak")) {
    difficulty = "easy";
  }

  let xpReward = 30;
  let goldReward = 20;

  if (difficulty === "easy") {
    xpReward = Math.round(20 * levelBonus);
    goldReward = Math.round(15 * levelBonus);
  } else if (difficulty === "medium") {
    xpReward = Math.round(45 * levelBonus);
    goldReward = Math.round(35 * levelBonus);
  } else {
    xpReward = Math.round(80 * levelBonus);
    goldReward = Math.round(65 * levelBonus);
  }

  const refinedTitle = `⚔️ ${title.toUpperCase()}`;
  const refinedDesc = description || "Şamanın rehberliğinde belirlenen bu kutsal görev, karakter gelişimine doğrudan katkıda bulunacaktır. Azimle tamamla!";

  return {
    aiRefinedTitle: refinedTitle,
    aiRefinedDescription: refinedDesc,
    difficulty,
    primaryStat: primaryStat || "focus",
    xpReward,
    goldReward
  };
}

function fallbackAnalyzeActivity(description: string, duration: number = 30, categoryName: string = "Genel Gelişim", primaryStat: string = "focus") {
  const dur = duration || 30;
  const xp = Math.round(dur * 1.5);
  const gold = Math.round(dur * 0.8);

  const descLower = description.toLowerCase();
  let categoryId = "odak";
  let autoCategoryName = "Odak & Disiplin";
  let stat = "focus";

  if (descLower.includes("koşu") || descLower.includes("şınav") || descLower.includes("squat") || descLower.includes("antrenman") || descLower.includes("spor") || descLower.includes("fitness") || descLower.includes("cardio") || descLower.includes("yürüyüş")) {
    categoryId = "spor";
    autoCategoryName = "Spor & Fitness";
    stat = "strength";
  } else if (descLower.includes("okuma") || descLower.includes("kitap") || descLower.includes("ders") || descLower.includes("öğren") || descLower.includes("algoritma") || descLower.includes("kod") || descLower.includes("yazılım") || descLower.includes("kurs")) {
    categoryId = "zeka";
    autoCategoryName = "Zeka & Öğrenme";
    stat = "intelligence";
  } else if (descLower.includes("su") || descLower.includes("uyku") || descLower.includes("yemek") || descLower.includes("meyve") || descLower.includes("beslenme")) {
    categoryId = "dayaniklilik";
    autoCategoryName = "Sağlık & Beslenme";
    stat = "endurance";
  } else if (descLower.includes("arkadaş") || descLower.includes("aile") || descLower.includes("sohbet") || descLower.includes("tanış") || descLower.includes("buluş")) {
    categoryId = "sosyal";
    autoCategoryName = "Sosyal & İletişim";
    stat = "charisma";
  } else if (descLower.includes("müzik") || descLower.includes("gitar") || descLower.includes("resim") || descLower.includes("çiz") || descLower.includes("tasarım") || descLower.includes("sanat")) {
    categoryId = "sanat";
    autoCategoryName = "Sanat & Yaratıcılık";
    stat = "creativity";
  } else if (descLower.includes("para") || descLower.includes("bütçe") || descLower.includes("yatırım") || descLower.includes("tasarruf") || descLower.includes("kariyer") || descLower.includes("iş")) {
    categoryId = "finans";
    autoCategoryName = "Finans & Kariyer";
    stat = "finance";
  }

  const statGains: Record<string, number> = {
    strength: 0,
    endurance: 0,
    intelligence: 0,
    focus: 0,
    charisma: 0,
    creativity: 0,
    finance: 0
  };

  const mainStatGain = Math.min(5, Math.max(1, Math.round(dur / 15)));
  statGains[stat] = mainStatGain;

  if (stat !== "focus") {
    statGains["focus"] = 1;
  } else {
    statGains["intelligence"] = 1;
  }

  const greetings = [
    "Kadim şamanlar bu kutsal çabanı takdir ediyor!",
    "Harika bir ilerleme! Adımların kaderini şekillendiriyor.",
    "Zorluklar karşısında yılmayan bir irade! Gelişimin göz dolduruyor.",
    "Bedenini ve zihnini eğitiyorsun, bilgece bir hamle!",
    "Disiplin, zaferin anahtarıdır. Şaman fısıldıyor: Doğru yoldasın."
  ];
  const randGreeting = greetings[Math.floor(Math.random() * greetings.length)];
  const aiNote = `🧙‍♂️ ${randGreeting} Entegre edilen '${autoCategoryName}' disiplini sana büyük güç katacak.`;

  return {
    aiNote,
    categoryId,
    categoryName: autoCategoryName,
    statGains,
    xpEarned: xp,
    goldEarned: gold
  };
}

function generateOfflineRecommendations(state: any) {
  const profile = state.profile || {};
  const stats = state.stats || {};
  const health = state.health || [];
  const activities = state.activities || [];

  const recentHealth = health.slice(-5);
  let avgWater = 0;
  let avgSleep = 0;
  let recentWeight = profile.weight || 75;

  if (recentHealth.length > 0) {
    avgWater = recentHealth.reduce((sum: number, h: any) => sum + (Number(h.waterIntake) || 0), 0) / recentHealth.length;
    avgSleep = recentHealth.reduce((sum: number, h: any) => sum + (Number(h.sleepDuration) || 0), 0) / recentHealth.length;
    const lastHealth = recentHealth[recentHealth.length - 1];
    if (lastHealth && lastHealth.weight) {
      recentWeight = Number(lastHealth.weight);
    }
  } else {
    avgWater = 1.8;
    avgSleep = 6.5;
  }

  const height = Number(profile.height) || 175;
  const bmi = (recentWeight / ((height / 100) * (height / 100))).toFixed(1);
  let bmiCategory = "Normal Kilo";
  let bmiAdvice = "Vücut kütle endeksin ideal dengede. Güç ve dayanıklılığını korumak için antrenmanlarına devam et.";
  
  const bmiNum = Number(bmi);
  if (bmiNum < 18.5) {
    bmiCategory = "Zayıf (Düşük Kütle)";
    bmiAdvice = "Kas kütleni ve gücünü ('strength') artırmak için protein ağırlıklı beslenmeli ve direnç egzersizlerine ağırlık vermelisin.";
  } else if (bmiNum >= 25 && bmiNum < 30) {
    bmiCategory = "Hafif Kilolu";
    bmiAdvice = "Dayanıklılığını ('endurance') artırmak ve formunu korumak için kardiyo çalışmalarına ve su tüketimine odaklan.";
  } else if (bmiNum >= 30) {
    bmiCategory = "Kilolu / Obez Seviyesi";
    bmiAdvice = "Sağlık tapınağını korumak için düzenli yürüyüşler, porsiyon kontrolü ve uykuyu dengelemeyi birincil görevin yapmalısın.";
  }

  let waterWarning = "💧 **Can Suyu Analizi:** Son günlerde ortalama **" + avgWater.toFixed(1) + " L** su tükettin. Hücrelerinin canlılığı için bu miktarı **2.5 Litreye** çıkarmayı kutsal bir görev bil!";
  if (avgWater >= 2.5) {
    waterWarning = "💧 **Can Suyu Analizi:** Ortalama **" + avgWater.toFixed(1) + " L** su tüketerek harika bir seviyeye ulaştın! Vücudun adeta bir şifa pınarı gibi akıyor, formunu aynen koru.";
  }

  let sleepWarning = "😴 **Morpheus'un Uykusu:** Son günlerde ortalama **" + avgSleep.toFixed(1) + " saat** uyudun. Derin dinlenme ve hücre yenilenmesi için **7-8 saat** uykuyu aksatmamalısın. Zeka ve odak istatistiklerin uyku kalitene doğrudan bağlıdır.";
  if (avgSleep >= 7) {
    sleepWarning = "😴 **Morpheus'un Uykusu:** Ortalama **" + avgSleep.toFixed(1) + " saat** uyuyarak zihnini ve bedenini mükemmel şekilde yeniliyorsun. Bu yüksek kaliteli dinlenme, 'focus' ve 'intelligence' değerlerini zirvede tutacaktır.";
  }

  const suggestedQuests = [
    {
      title: avgWater < 2.5 ? "💧 Saf Hayat İksiri Tüketimi" : "💧 Kutsal Pınar Ritüeli",
      description: avgWater < 2.5 ? "Bugün can puanlarını artırmak için en az 2.5 Litre su içerek bedenini arındır." : "Alışkanlığını sürdür; bugün de en az 2.5 Litre su tüket ve vücut canlılığını koru.",
      category: "Sağlık & Beslenme",
      primaryStat: "endurance",
      type: "daily",
      difficulty: "easy",
      xpReward: 20,
      goldReward: 15
    },
    {
      title: avgSleep < 7 ? "😴 Şifalı Morpheus Uykusu" : "🧘 Gelişmiş Zihin Meditasyonu",
      description: avgSleep < 7 ? "Hücrelerini yenilemek ve zihnini parlatmak için bu gece tam 8 saat uyaransız, kaliteli bir uyku uyu." : "Zihinsel netliğini pekiştirmek için bugün 15 dakika boyunca sessizce oturup sadece nefesine odaklan.",
      category: avgSleep < 7 ? "Sağlık & Beslenme" : "Odak & Disiplin",
      primaryStat: avgSleep < 7 ? "endurance" : "focus",
      type: "daily",
      difficulty: "medium",
      xpReward: 35,
      goldReward: 25
    },
    {
      title: "⚔️ Şamanın Haftalık Dayanıklılık Sınavı",
      description: "Hafta boyunca zindeliğini korumak için 40 dakika kesintisiz açık hava yürüyüşü veya kardiyo egzersizi tamamla.",
      category: "Spor & Fitness",
      primaryStat: "strength",
      type: "weekly",
      difficulty: "hard",
      xpReward: 75,
      goldReward: 50
    }
  ];

  const contentMarkdown = `
# 🧙‍♂️ BİLGE ŞAMANIN GELİŞİM RAPORU

*Yapay Zeka (Gemini) limitleri aşıldığında kadim kütüphane devreye girdi. Şamanın özenle hazırladığı yerel analiz raporun aşağıda listelenmiştir.*

---

### 1. 🛡️ Karakter Durum Analizi
Karakterin şu an **Seviye ${profile.level || 1}** aşamasında ve aktif yaşam serüvenini **${profile.streak || 0} gündür** büyük bir adanmışlıkla sürdürüyor. 
Gelişim yolculuğundaki mevcut istatistiklerin:
- **Güç (Strength):** ${stats.strength || 10}
- **Dayanıklılık (Endurance):** ${stats.endurance || 10}
- **Zeka (Intelligence):** ${stats.intelligence || 10}
- **Odak (Focus):** ${stats.focus || 10}

Fiziksel güç ile zihinsel berraklık arasındaki dengen harika. Ancak gerçek bir RPG kahramanı olmak için tüm disiplinleri eşit ölçüde parlatmalı ve zanaatını derinleştirmelisin.

---

### 2. ⚖️ Fiziksel Form & Simya Raporu
Fiziksel yapın incelendiğinde, boyun **${height} cm** ve kilon yaklaşık **${recentWeight} kg** olarak ölçülmüştür. 
- **Vücut Kitle Endeksi (BMI):** **${bmi}** (${bmiCategory})
- **Şamanın Tavsiyesi:** ${bmiAdvice}

Formunu korumak ve kilo yönetimini optimize etmek adına antrenman kayıtlarını aksatmadan günlük olarak tutmaya özen göster.

---

### 3. 💧 Can Puanı & Enerji Yönetimi (Su, Uyku, Enerji)
Vücudunun can iksirleri olan uyku ve su tüketim verilerin derinlemesine analiz edildi:

${waterWarning}

${sleepWarning}

---

### 4. 🔥 Gelecek Haftanın Görevleri & Yol Haritası
Önümüzdeki yedi günlük kutsal döngüde, karakterini daha bilge kılacak şu üç temel prensibe odaklanmalısın:
1. **Süreklilik Ritüeli:** Her gün en az 1 basit görevi tamamlayarak streak serini kesintisiz devam ettir.
2. **Hidrasyon Büyüsü:** Sabah uyandığında ilk iş olarak büyük bir bardak ılık su tüketerek güne başla.
3. **Zihin Arındırma:** Akşam uykuya geçmeden en az 30 dakika önce tüm mavi ekranları kapatarak uyku kaliteni artır.

*Kutsal şaman görevleri aktif görevler listenize otomatik olarak eklenmiştir. Onları tamamlayarak bolca XP og Altın kazanabilirsiniz!*
  `.trim();

  return {
    recommendation: contentMarkdown,
    quests: suggestedQuests
  };
}

// ==========================================
// END OF FALLBACK ENGINES
// ==========================================

// 1. Generate RPG Quests
app.post("/api/generate-quests", async (req: Request, res: Response): Promise<void> => {
  const { categories, level, stats, count = 3 } = req.body;
  
  if (!categories || !Array.isArray(categories) || categories.length === 0) {
    res.status(400).json({ error: "Kategoriler listesi gereklidir." });
    return;
  }

  try {
    const ai = getAiClient(req);
    const categoriesPrompt = categories.map(c => `- ${c.name} (ID: ${c.id}, Seviye: ${c.level || 1}/10, İstatistik: ${c.primaryStat})`).join("\n");
    
    const promptString = `
      Sen Türkçe konuşan, oyuncuyu motive eden profesyonel bir RPG oyun yöneticisisin (Game Master).
      Kullanıcının gerçek hayattaki gelişimini takip etmesi için özelleştirilmiş, eğlenceli ve somut RPG görevleri oluşturursun.

      Kullanıcı Bilgileri:
      - Seviye (Level): ${level || 1}
      - İstatistikler: Güç: ${stats?.strength || 10}, Dayanıklılık: ${stats?.endurance || 10}, Zeka: ${stats?.intelligence || 10}, Odak: ${stats?.focus || 10}, Karizma: ${stats?.charisma || 10}, Yaratıcılık: ${stats?.creativity || 10}, Finans: ${stats?.finance || 10}

      Kullanıcının Mevcut Kategorileri ve Seviyeleri:
      ${categoriesPrompt}

      Lütfen kullanıcının kategorilerinden esinlenen tam olarak ${count} adet benzersiz, yaratıcı RPG görevi oluştur.
      Görevler somut ve gerçek hayatta yapılabilir olmalıdır. Örneğin:
      - Spor kategorisi için: "30 dakika koşu yap" veya "50 şınav çek". RPG başlığı: "Kardiyo Muhafızı Ritüeli" (primaryStat: 'strength')
      - Zeka kategorisi için: "20 sayfa kitap oku" veya "Yeni bir yazılım algoritması öğren". RPG başlığı: "Zihin Sarayını İnşa Et" (primaryStat: 'intelligence')
      - Odak kategorisi için: "45 dakika derin odaklı çalış" veya "10 dakika meditasyon yap". RPG başlığı: "Zaman Bükücü Seansı" (primaryStat: 'focus')
      - Sosyal & İletişim kategorisi için: "Yeni biriyle tanışıp 10 dk sohbet et". RPG başlığı: "Hitabet Başlangıcı" (primaryStat: 'charisma')
      - Sanat & Yaratıcılık kategorisi için: "Enstrümanda yeni bir melodi çal/gitar çalış". RPG başlığı: "Müzikal Tınılar" (primaryStat: 'creativity')
      - Finans & Kariyer kategorisi için: "Bütçeni planla veya tasarruf et". RPG başlığı: "Portföy Mimarı" (primaryStat: 'finance')

      ÖNEMLİ ZORLUK ÖLÇEKLENDİRMESİ:
      Kullanıcının o kategorideki seviyesi ne kadar yüksekse, o kategoriye ait görevlerin karmaşıklığı, zorluğu ve kalitesi o kadar artmalıdır!
      - Eğer seviye 1-2 ise: Basit ve kolay (easy) görevler öner.
      - Eğer seviye 3-5 ise: Orta (medium) düzeyde görevler öner.
      - Eğer seviye 6-10 ise: Zorlu (hard), disiplin ve yüksek çaba gerektiren görevler öner.
      
      Ödüller zorluğa göre ayarlanmalıdır:
      - easy (Kolay): 15-25 XP, 10-20 Altın
      - medium (Orta): 30-50 XP, 25-40 Altın
      - hard (Zor): 60-100 XP, 50-80 Altın
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        systemInstruction: "Sen profesyonel bir RPG Game Master'sın. Türkçe olarak, kullanıcının gerçek hayattaki eylemlerine uygun, yaratıcı RPG görevleri tasarlar ve JSON formatında dönersin.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Görevin ilgi çekici RPG temalı ismi." },
              description: { type: Type.STRING, description: "Görevin ne olduğunu açıklayan somut ve net yönerge." },
              category: { type: Type.STRING, description: "Görevin ait olduğu kategorinin ID'si (gelen kategorilerden biri olmalı)." },
              primaryStat: { type: Type.STRING, description: "Görevin artıracağı istatistik: 'strength', 'endurance', 'intelligence', 'focus', 'charisma', 'creativity', 'finance'." },
              type: { type: Type.STRING, description: "Görev türü: 'daily' (günlük), 'weekly' (haftalık) veya 'monthly' (aylık)." },
              difficulty: { type: Type.STRING, description: "Zorluk derecesi: 'easy', 'medium', 'hard'." },
              xpReward: { type: Type.INTEGER, description: "Kazanılacak XP miktarı." },
              goldReward: { type: Type.INTEGER, description: "Kazanılacak Altın miktarı." },
            },
            required: ["title", "description", "category", "primaryStat", "type", "difficulty", "xpReward", "goldReward"]
          }
        }
      }
    });

    const quests = JSON.parse(response.text || "[]");
    res.json({ quests });
  } catch (error: any) {
    console.warn("Generate Quests Gemini failed, serving smart offline fallbacks:", error.message || error);
    const fallbackQuests = fallbackGenerateQuests(categories, level, stats, count);
    res.json({ quests: fallbackQuests, isOffline: true });
  }
});

// 2. Evaluate Manual/Custom Quests Dynamically with AI
app.post("/api/evaluate-quest", async (req: Request, res: Response): Promise<void> => {
  const { title, description, categoryName, primaryStat, categoryLevel = 1 } = req.body;
  
  if (!title) {
    res.status(400).json({ error: "Görev başlığı gereklidir." });
    return;
  }

  try {
    const ai = getAiClient(req);
    const promptString = `
      Kullanıcı kendi hayatı için manuel olarak bir RPG görevi ekliyor.
      Görevin detayları:
      - Başlık: "${title}"
      - Açıklama: "${description || ""}"
      - Kullanıcının seçtiği Kategori: "${categoryName || ""}"
      - Kullanıcının seçtiği Birincil İstatistik: "${primaryStat || ""}"
      - Bu kategorideki mevcut seviyesi (1-10): ${categoryLevel}

      Lütfen bu görevi analiz et:
      1. RPG dilinde daha profesyonel ve gaza getirici bir başlık ("aiRefinedTitle") ve somut adımlarla daha net bir açıklama ("aiRefinedDescription") öner.
      2. Görevin gerçek hayattaki çabasına, harcanan zamana ve içeriğine göre bir zorluk düzeyi belirle ("easy", "medium", "hard").
         ÖNEMLİ: Kategori seviyesi ne kadar yüksekse (${categoryLevel}/10), görevin zorluğunu ve ödüllerini ona göre ölçeklendir! Yüksek seviyeli kategorilerde görevler daha zorlu olmalı, ancak ödülleri de çok daha tatmin edici olmalıdır.
      3. Buna göre kazanılacak "xpReward" ve "goldReward" miktarlarını belirle.
         - easy: 15-25 XP, 10-20 Altın
         - medium: 30-55 XP, 25-45 Altın
         - hard: 60-120 XP, 50-100 Altın
         Kategori seviyesine göre bu ödüllere %10'dan %100'e kadar ek seviye bonusu ekle! (Örn: Seviye 5 için +%50 ödül bonusu).
      4. Göreve en uygun birincil istatistiği ("primaryStat") belirle: 'strength', 'endurance', 'intelligence', 'focus', 'charisma', 'creativity', 'finance'.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        systemInstruction: "Sen profesyonel bir RPG Game Master'sın. Türkçe olarak, kullanıcının girdiği görevleri analiz eder, gaza getirici RPG başlığı/açıklaması türetir ve dengeli ödüller hesaplayarak JSON formatında dönersin.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiRefinedTitle: { type: Type.STRING, description: "Görevin RPG tarzı çekici Türkçe başlığı." },
            aiRefinedDescription: { type: Type.STRING, description: "Görevin somut, motive edici Türkçe açıklaması." },
            difficulty: { type: Type.STRING, description: "Görevin zorluğu: 'easy', 'medium' veya 'hard'." },
            primaryStat: { type: Type.STRING, description: "Görevin en uygun RPG istatistiği." },
            xpReward: { type: Type.INTEGER, description: "Kazanılacak temel + bonus XP." },
            goldReward: { type: Type.INTEGER, description: "Kazanılacak temel + bonus Altın." }
          },
          required: ["aiRefinedTitle", "aiRefinedDescription", "difficulty", "primaryStat", "xpReward", "goldReward"]
        }
      }
    });

    const evaluation = JSON.parse(response.text || "{}");
    res.json(evaluation);
  } catch (error: any) {
    console.warn("Evaluate Quest Gemini failed, serving smart offline fallback:", error.message || error);
    const evaluation = fallbackEvaluateQuest(title, description, categoryName, primaryStat, categoryLevel);
    res.json({ ...evaluation, isOffline: true });
  }
});

// 3. Analyze Activity and Add AI Note / Stats
app.post("/api/analyze-activity", async (req: Request, res: Response): Promise<void> => {
  const { description, duration, categoryName, primaryStat } = req.body;

  if (!description) {
    res.status(400).json({ error: "Aktivite açıklaması gereklidir." });
    return;
  }

  try {
    const ai = getAiClient(req);
    const promptString = `
      Kullanıcı gerçek hayatta bir aktivite tamamladı ve bunu RPG günlüğüne kaydediyor.
      - Aktivite Açıklaması: "${description}"
      - Süre: ${duration || 30} dakika
      - Kullanıcının seçtiği Kategori (İpucu): "${categoryName || "Genel Gelişim"}"
      - Kullanıcının seçtiği Temel İstatistik (İpucu): "${primaryStat || "focus"}"

      Lütfen bu aktiviteyi detaylıca analiz et:
      1. Yapay Zeka Desteği ile Kategori Otomatik Algılama:
         Aktivite açıklamasını inceleyerek en uygun kategoriyi otomatik algıla ve eşleştir.
         Örneğin, "gitar", "beste", "müzik", "resim", "tasarım" gibi şeyler varsa bunu doğrudan Sanat & Yaratıcılık ('sanat' ID'siyle) olarak algıla.
         Aşağıdaki mevcut kategorilerden en uygun olanını seç:
         - ID: "spor", Adı: "Spor & Fitness"
         - ID: "zeka", Adı: "Zeka & Öğrenme"
         - ID: "odak", Adı: "Odak & Disiplin"
         - ID: "dayaniklilik", Adı: "Sağlık & Beslenme"
         - ID: "sosyal", Adı: "Sosyal & İletişim"
         - ID: "sanat", Adı: "Sanat & Yaratıcılık"
         - ID: "finans", Adı: "Finans & Kariyer"

      2. RPG tarzında, esprili, bilgece veya aşırı gaza getiren kısa bir Türkçe Game Master yorumu ("aiNote") yaz. (Örn: "Parmakların tellerde adeta dans etti! Sanat Tanrısı melodini fısıldıyor.")
      
      3. Bu aktivitenin kazandıracağı istatistik puanlarını (strength, endurance, intelligence, focus, charisma, creativity, finance) belirle.
         Sadece birincil istatistik değil, aktiviteye göre diğerlerine de katkı verebilirsin.
         Örn: Gitar çalmak 'creativity' değerini +3 artırırken, odaklanmayı ('focus') da +1 artırabilir. Bütçe çalışmak 'finance' değerini +3, 'intelligence' değerini +1 artırır.
         Toplam stat artışı sürenin uzunluğuna göre dengelenmelidir.

      4. Kazanılacak XP ve Altın miktarını hesapla. Dakika başına ortalama 1-2 XP ve 0.5-1 Altın makuldür.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        systemInstruction: "Sen bilge ve eğlenceli bir RPG oyun motorusun. Kullanıcının aktivitelerini analiz eder, en uygun kategoriyi otomatik algılar, stat gelişimlerini hesaplar ve Türkçe geri bildirim yazarsın.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiNote: { type: Type.STRING, description: "Aktiviteye yönelik RPG tarzı motive edici kısa Türkçe yorum." },
            categoryId: { type: Type.STRING, description: "Otomatik eşleştirilen kategori ID'si: 'spor', 'zeka', 'odak', 'dayaniklilik', 'sosyal', 'sanat' veya 'finans'." },
            categoryName: { type: Type.STRING, description: "Kategorinin Türkçe ismi." },
            statGains: {
              type: Type.OBJECT,
              properties: {
                strength: { type: Type.INTEGER, description: "Güç artışı" },
                endurance: { type: Type.INTEGER, description: "Dayanıklılık artışı" },
                intelligence: { type: Type.INTEGER, description: "Zeka artışı" },
                focus: { type: Type.INTEGER, description: "Odak artışı" },
                charisma: { type: Type.INTEGER, description: "Karizma artışı" },
                creativity: { type: Type.INTEGER, description: "Yaratıcılık artışı" },
                finance: { type: Type.INTEGER, description: "Finans artışı" }
              },
              required: ["strength", "endurance", "intelligence", "focus", "charisma", "creativity", "finance"]
            },
            xpEarned: { type: Type.INTEGER, description: "Kazanılan XP miktarı." },
            goldEarned: { type: Type.INTEGER, description: "Kazanılan Altın miktarı." }
          },
          required: ["aiNote", "categoryId", "categoryName", "statGains", "xpEarned", "goldEarned"]
        }
      }
    });

    const analysis = JSON.parse(response.text || "{}");
    res.json(analysis);
  } catch (error: any) {
    console.warn("Analyze Activity Gemini failed, serving smart offline fallback:", error.message || error);
    const analysis = fallbackAnalyzeActivity(description, duration, categoryName, primaryStat);
    res.json({ ...analysis, isOffline: true });
  }
});

// 4. Healthy Lifestyle Recommendations & Progress Feedback
app.post("/api/healthy-lifestyle-recommendations", async (req: Request, res: Response): Promise<void> => {
  const { state } = req.body;

  if (!state) {
    res.status(400).json({ error: "Sistem durumu (state) gereklidir." });
    return;
  }

  try {
    const ai = getAiClient(req);
    
    // Format profile, stats and health data for the prompt
    const profile = state.profile || {};
    const stats = state.stats || {};
    const health = state.health || [];
    const activities = state.activities || [];
    
    const recentHealth = health.slice(-5);
    const healthLogPrompt = recentHealth.map((h: any) => 
      `- Tarih: ${h.date}, Kilo: ${h.weight} kg, Su: ${h.waterIntake} L, Uyku: ${h.sleepDuration} saat, Enerji: ${h.energyLevel}/10`
    ).join("\n");

    const recentActivities = activities.slice(-5).map((a: any) => 
      `- [${a.category}] ${a.description} (${a.duration} dk) - AI Notu: ${a.aiNote || "Yok"}`
    ).join("\n");

    const promptString = `
      Sen bilge bir Şaman, Simyacı ve Sağlık Guru'susun. Kullanıcının RPG karakter profilini, istatistiklerini, son sağlık verilerini ve son aktivitelerini inceleyerek ona tamamen kişiselleştirilmiş, bilimsel temellere dayanan ancak sürükleyici RPG jargonuyla süslenmiş sağlıklı yaşam önerileri sunmalısın.

      Karakter Durumu:
      - Seviye: ${profile.level}
      - Günlük Aktiflik Serisi (Streak): ${profile.streak} gün
      - Altın: ${profile.gold}
      - İstatistikler: Güç: ${stats.strength}, Dayanıklılık: ${stats.endurance}, Zeka: ${stats.intelligence}, Odak: ${stats.focus}
      - Boy: ${profile.height || "Bilinmiyor"} cm

      Son 5 Sağlık/Kilo Takip Verisi:
      ${healthLogPrompt || "Kayıt bulunamadı."}

      Son 5 Aktivite Kaydı:
      ${recentActivities || "Kayıt bulunamadı."}

      Lütfen aşağıdaki başlıkları içeren zengin, akıcı, motive edici ve tamamen TÜRKÇE bir kişisel gelişim raporu hazırla:
      
      1. **🛡️ Karakter Durum Analizi**: İstatistiklerin ve gelişim serüveninin genel yorumu. Güçlü ve zayıf yönler.
      2. **⚖️ Fiziksel Form & Simya Raporu**: Varsa boy ve kilo verilerine göre BMI (Vücut Kitle Endeksi) analizi, kilo değişim trendi ve fiziksel form önerileri.
      3. **💧 Can Puanı & Enerji Yönetimi (Su, Uyku, Enerji)**: Son verilerdeki uyku ve su tüketimine yönelik kritik uyarılar ve şifalı formüller.
      4. **🔥 Gelecek Haftanın Görevleri & Yol Haritası**: Karakterini dengeli geliştirebilmesi için önümüzdeki hafta odaklanması gereken 3 bilgece tavsiye.

      Önerilerin kesinlikle bilimsel, mantıklı ve gerçekçi olsun.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        systemInstruction: "Sen bilge bir RPG şamanı ve sağlıklı yaşam gurususun. Kullanıcının RPG istatistiklerini ve sağlık günlüklerini analiz ederek ona Türkçe, son derece detaylı og bilimsel öneriler içeren bilgece bir rapor sunarsın. Hem detaylı bir markdown raporu hem de bu rapordaki 4. başlıktaki tavsiyelere tam olarak uyan 3 adet RPG görevini JSON formatında dönersin.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: { type: Type.STRING, description: "Markdown formatındaki Türkçe şaman gelişim raporu." },
            quests: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Önerilen görevin ilgi çekici RPG temalı ismi." },
                  description: { type: Type.STRING, description: "Görevin ne olduğunu açıklayan somut ve net yönerge." },
                  category: { type: Type.STRING, description: "Görevin ait olduğu kategorinin adı (örneğin: 'Sağlık & Beslenme', 'Odak & Disiplin' vb.)." },
                  primaryStat: { type: Type.STRING, description: "Görevin artıracağı istatistik: 'strength', 'endurance', 'intelligence', 'focus', 'charisma', 'creativity', 'finance'." },
                  type: { type: Type.STRING, description: "Görev türü: 'weekly' veya 'daily'." },
                  difficulty: { type: Type.STRING, description: "Zorluk derecesi: 'easy', 'medium', 'hard'." },
                  xpReward: { type: Type.INTEGER, description: "Kazanılacak XP miktarı." },
                  goldReward: { type: Type.INTEGER, description: "Kazanılacak Altın miktarı." },
                },
                required: ["title", "description", "category", "primaryStat", "type", "difficulty", "xpReward", "goldReward"]
              }
            }
          },
          required: ["recommendation", "quests"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      recommendation: parsed.recommendation || "Şu an şamanlar meşgul, lütfen daha sonra dene!",
      quests: parsed.quests || []
    });
  } catch (error: any) {
    console.warn("Recommendations Gemini failed, serving smart offline fallback:", error.message || error);
    const recommendations = generateOfflineRecommendations(state);
    res.json({ ...recommendations, isOffline: true });
  }
});

// Vite Middleware & Static Serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express + Vite Server running on http://localhost:${PORT}`);
  });
}

startServer();
