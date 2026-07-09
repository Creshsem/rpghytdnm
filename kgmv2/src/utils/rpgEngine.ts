import { Stats, Category, Reward, Achievement, UserProfile, RPGState, Quest } from "../types";

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "spor",
    name: "Spor & Fitness",
    icon: "Dumbbell",
    description: "Egzersiz, koşu, ağırlık antrenmanları ve fiziksel aktiviteler.",
    primaryStat: "strength",
    level: 1,
    xp: 0,
  },
  {
    id: "zeka",
    name: "Zeka & Öğrenme",
    icon: "BookOpen",
    description: "Yazılım, yabancı dil, kitap okuma, ders çalışma ve yeni beceriler.",
    primaryStat: "intelligence",
    level: 1,
    xp: 0,
  },
  {
    id: "odak",
    name: "Odak & Disiplin",
    icon: "Target",
    description: "Derin çalışma, planlama, kariyer işleri ve meditasyon.",
    primaryStat: "focus",
    level: 1,
    xp: 0,
  },
  {
    id: "dayaniklilik",
    name: "Sağlık & Beslenme",
    icon: "Activity",
    description: "Dengeli beslenme, su içme, uyku düzeni ve kilo kontrolü.",
    primaryStat: "endurance",
    level: 1,
    xp: 0,
  },
  {
    id: "sosyal",
    name: "Sosyal & İletişim",
    icon: "Smile",
    description: "Sosyal ilişkiler, hitabet, ikna becerileri ve topluluk çalışmaları.",
    primaryStat: "charisma",
    level: 1,
    xp: 0,
  },
  {
    id: "sanat",
    name: "Sanat & Yaratıcılık",
    icon: "Sparkles",
    description: "Müzik, enstrüman (gitar vb.), çizim, tasarım ve yaratıcı yazarlık.",
    primaryStat: "creativity",
    level: 1,
    xp: 0,
  },
  {
    id: "finans",
    name: "Finans & Kariyer",
    icon: "Coins",
    description: "Finansal okuryazarlık, bütçeleme, tasarruf ve kariyer planlama.",
    primaryStat: "finance",
    level: 1,
    xp: 0,
  },
];

export const DEFAULT_REWARDS: Reward[] = [
  {
    id: "cinema",
    title: "Sinema & Dizi Gecesi",
    description: "Suçluluk duymadan keyifle bir film veya 2 bölüm dizi izle.",
    cost: 50,
    purchasedCount: 0,
  },
  {
    id: "cheat",
    title: "Ödül Öğünü (Cheat Meal)",
    description: "En sevdiğin tatlıyı veya fast food öğününü afiyetle ye.",
    cost: 120,
    purchasedCount: 0,
  },
  {
    id: "game",
    title: "Konsol / Bilgisayar Oyunu Saati",
    description: "Kesintisiz ve odaklanmış 1 saatlik oyun seansı yap.",
    cost: 40,
    purchasedCount: 0,
  },
  {
    id: "rest",
    title: "Sosyal Medya / Tembellik İzni",
    description: "Yarım saat boyunca telefonda serbestçe gezin veya hiçbir şey yapma.",
    cost: 25,
    purchasedCount: 0,
  },
  {
    id: "shopping",
    title: "Kişisel Hediye Satın Al",
    description: "Uzun zamandır istediğin ufak bir eşyayı veya kıyafeti kendine al.",
    cost: 250,
    purchasedCount: 0,
  },
];

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach_1",
    title: "İlk Adım",
    description: "Sisteme ilk aktiviteni veya görevini başarıyla kaydet.",
    icon: "Footprints",
    unlocked: false,
    xpReward: 25,
  },
  {
    id: "ach_level_5",
    title: "Gelişen Maceracı",
    description: "Karakterini 5. seviyeye ulaştır.",
    icon: "ShieldAlert",
    unlocked: false,
    xpReward: 100,
  },
  {
    id: "ach_streak_3",
    title: "Disiplin Başlangıcı",
    description: "3 günlük kesintisiz aktivite serisi (streak) yakala.",
    icon: "Flame",
    unlocked: false,
    xpReward: 50,
  },
  {
    id: "ach_streak_7",
    title: "Demir İrade",
    description: "7 günlük kesintisiz aktivite serisi (streak) yakala.",
    icon: "Sparkles",
    unlocked: false,
    xpReward: 150,
  },
  {
    id: "ach_quests_5",
    title: "Görev Canavarı",
    description: "Toplamda 5 adet RPG görevini başarıyla tamamla.",
    icon: "Trophy",
    unlocked: false,
    xpReward: 75,
  },
  {
    id: "ach_gold_100",
    title: "Milyoner Maceracı",
    description: "Kasanı doldurarak toplamda en az 100 Altın biriktir.",
    icon: "Coins",
    unlocked: false,
    xpReward: 50,
  },
  {
    id: "ach_health_3",
    title: "Sağlık Tutkunu",
    description: "Ardışık veya farklı zamanlarda 3 adet sağlık/kilo verisi kaydet.",
    icon: "Heart",
    unlocked: false,
    xpReward: 40,
  },
  {
    id: "ach_stats_50",
    title: "Usta Karakter",
    description: "Herhangi bir istatistiği (Güç, Zeka vb.) 20 değerine ulaştır.",
    icon: "Sword",
    unlocked: false,
    xpReward: 120,
  },
];

/**
 * Calculates experience required to reach next level
 */
export function getXpToNextLevel(level: number): number {
  return level * 100;
}

/**
 * Handles adding XP to a profile and computing level-ups
 */
export function addXp(profile: UserProfile, xpToAdd: number): { profile: UserProfile; leveledUp: boolean; levelsGained: number } {
  let currentLevel = profile.level;
  let currentXp = profile.xp + xpToAdd;
  let xpNeeded = getXpToNextLevel(currentLevel);
  let leveledUp = false;
  let levelsGained = 0;

  while (currentXp >= xpNeeded) {
    currentXp -= xpNeeded;
    currentLevel += 1;
    xpNeeded = getXpToNextLevel(currentLevel);
    leveledUp = true;
    levelsGained += 1;
  }

  return {
    profile: {
      ...profile,
      level: currentLevel,
      xp: currentXp,
      xpToNextLevel: xpNeeded,
    },
    leveledUp,
    levelsGained,
  };
}

/**
 * Checks for newly unlocked achievements based on the full game state
 */
export function checkAchievements(state: RPGState): Achievement[] {
  return checkAchievementsDynamic(state).achievements;
}

/**
 * Checks for newly unlocked achievements based on the full game state dynamically
 * and calculates any XP changes (rewards/penalties)
 */
export function checkAchievementsDynamic(state: RPGState): { achievements: Achievement[]; xpChange: number } {
  const now = new Date().toISOString();
  let xpChange = 0;
  
  const achievements = state.achievements.map((ach) => {
    let shouldUnlock = false;

    switch (ach.id) {
      case "ach_1":
        // First activity or quest
        shouldUnlock = state.activities.length > 0 || state.quests.some(q => q.completed);
        break;
      case "ach_level_5":
        shouldUnlock = state.profile.level >= 5;
        break;
      case "ach_streak_3":
        shouldUnlock = state.profile.streak >= 3;
        break;
      case "ach_streak_7":
        shouldUnlock = state.profile.streak >= 7;
        break;
      case "ach_quests_5":
        shouldUnlock = state.quests.filter(q => q.completed).length >= 5;
        break;
      case "ach_gold_100":
        shouldUnlock = state.profile.gold >= 100;
        break;
      case "ach_health_3":
        shouldUnlock = state.health.length >= 3;
        break;
      case "ach_stats_50":
        shouldUnlock = 
          state.stats.strength >= 20 || 
          state.stats.endurance >= 20 || 
          state.stats.intelligence >= 20 || 
          state.stats.focus >= 20 ||
          (state.stats.charisma || 0) >= 20 ||
          (state.stats.creativity || 0) >= 20 ||
          (state.stats.finance || 0) >= 20;
        break;
      default:
        break;
    }

    if (shouldUnlock && !ach.unlocked) {
      // Newly unlocked! Gain XP reward
      xpChange += ach.xpReward;
      return {
        ...ach,
        unlocked: true,
        unlockedAt: now,
      };
    } else if (!shouldUnlock && ach.unlocked) {
      // Locked again! Deduct XP reward
      xpChange -= ach.xpReward;
      return {
        ...ach,
        unlocked: false,
        unlockedAt: undefined,
      };
    }

    return ach;
  });

  return { achievements, xpChange };
}

/**
 * Handles subtracting XP from a profile and computing level-downs
 */
export function subtractXp(profile: UserProfile, xpToSub: number): { profile: UserProfile; leveledDown: boolean; levelsLost: number } {
  let currentLevel = profile.level;
  let currentXp = profile.xp - xpToSub;
  let leveledDown = false;
  let levelsLost = 0;

  while (currentXp < 0 && currentLevel > 1) {
    currentLevel -= 1;
    const xpNeededForNewLevel = getXpToNextLevel(currentLevel);
    currentXp += xpNeededForNewLevel;
    leveledDown = true;
    levelsLost += 1;
  }

  if (currentXp < 0) {
    currentXp = 0;
  }

  return {
    profile: {
      ...profile,
      level: currentLevel,
      xp: currentXp,
      xpToNextLevel: getXpToNextLevel(currentLevel),
    },
    leveledDown,
    levelsLost,
  };
}

export const MILESTONE_QUESTS_TEMPLATES = [
  // General Level Milestones
  {
    id: "milestone_level_3",
    title: "Acemi Savaşçı Sınavı ⚔️",
    description: "Karakterini ispatlamak için arka arkaya 3 gün boyunca sağlıklı yaşam veya eğitim aktiviteleri kaydet.",
    category: "Odak & Disiplin",
    primaryStat: "focus" as keyof Stats,
    type: "weekly" as const,
    difficulty: "medium" as const,
    xpReward: 100,
    goldReward: 50,
    requiredLevel: 3,
  },
  {
    id: "milestone_level_5",
    title: "Yükselen Kahraman Sınavı 🛡️",
    description: "Fiziksel ve zihinsel bütünlük sınavı: Haftalık hedeflerinin tamamını başarıyla tamamla.",
    category: "Zeka & Öğrenme",
    primaryStat: "intelligence" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 200,
    goldReward: 100,
    requiredLevel: 5,
  },
  {
    id: "milestone_level_10",
    title: "Efsanevi Disiplin Ritüeli 👑",
    description: "Hayatının tüm alanlarında denge kur! Spor, Sanat, Zeka ve Finans kategorilerinde en az birer aktivite tamamla.",
    category: "Odak & Disiplin",
    primaryStat: "focus" as keyof Stats,
    type: "monthly" as const,
    difficulty: "hard" as const,
    xpReward: 400,
    goldReward: 200,
    requiredLevel: 10,
  },
  // Stat Level Milestones (Stat Level 15 & 20)
  {
    id: "milestone_strength_5",
    title: "Demir Kas Ritüeli 💪",
    description: "Gücünü kanıtla! Tek oturuşta 45 dakika yoğun direnç/ağırlık antrenmanı gerçekleştir.",
    category: "Spor & Fitness",
    primaryStat: "strength" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "strength" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_strength_10",
    title: "Efsanevi Maraton (10KM Koşu) 🏃‍♂️",
    description: "Sınırlarını aş! Gerçek hayatta 10 Kilometrelik kesintisiz bir açık hava koşusu tamamla.",
    category: "Spor & Fitness",
    primaryStat: "strength" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "strength" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_intelligence_5",
    title: "Bilge Çırak Seansı 📚",
    description: "Herhangi bir teknik/bilimsel konuda 1 saat aralıksız makale incele veya video ders bitir.",
    category: "Zeka & Öğrenme",
    primaryStat: "intelligence" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "intelligence" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_intelligence_10",
    title: "Zihin Sarayının Tapınağı 🧠",
    description: "Karmaşık bir problemi çöz! 3 saatlik derin araştırma gerçekleştir ve edindiğin bilgileri bir yere özetle.",
    category: "Zeka & Öğrenme",
    primaryStat: "intelligence" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "intelligence" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_focus_5",
    title: "Sakin Orman Meditasyonu 🧘",
    description: "Zihnini tamamen sustur! Telefon ve tüm bildirimler kapalı olarak 20 dakika kesintisiz nefes meditasyonu yap.",
    category: "Odak & Disiplin",
    primaryStat: "focus" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "focus" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_focus_10",
    title: "Zaman Bükücü Seansı (Dinamik Pomodoro) ⏳",
    description: "Telefonunu dolaba kilitle! 90 dakikalık 2 adet derin çalışma seansı tamamla.",
    category: "Odak & Disiplin",
    primaryStat: "focus" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "focus" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_endurance_5",
    title: "Şifa İksiri Tüketimi 💧",
    description: "Vücudunu arındır! Bugün en az 3.5 Litre alkali su tüket ve en az 8 saat kaliteli uyku uyu.",
    category: "Sağlık & Beslenme",
    primaryStat: "endurance" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "endurance" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_endurance_10",
    title: "Sıfır Şeker & Toksin Arınması 🍏",
    description: "Büyük sağlık orucu! Bugün hiçbir işlenmiş şeker, asitli içecek veya hazır gıda tüketme.",
    category: "Sağlık & Beslenme",
    primaryStat: "endurance" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "endurance" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_charisma_5",
    title: "Hitabet Başlangıcı 🗣️",
    description: "Sosyal becerilerini parla! Yeni bir insanla tanışıp 10 dakika sohbet et veya topluluk önünde bir sunum yap.",
    category: "Sosyal & İletişim",
    primaryStat: "charisma" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "charisma" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_charisma_10",
    title: "Gönüllerin Fatihi Ritüeli 🤝",
    description: "Karizmanı iyilikle taçlandır! Bir arkadaşına veya yardıma muhtaç birine tamamen karşılıksız, anlamlı bir yardımda bulun.",
    category: "Sosyal & İletişim",
    primaryStat: "charisma" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "charisma" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_creativity_5",
    title: "Müzikal Tınılar Gelişimi 🎸",
    description: "Sanatını besle! Enstrümanında (gitar, piyano vb.) yepyeni bir melodi veya parça öğrenip 30 dakika egzersiz yap.",
    category: "Sanat & Yaratıcılık",
    primaryStat: "creativity" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "creativity" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_creativity_10",
    title: "Sanat Şaheseri Taslağı 🎨",
    description: "Usta sanatçı ritüeli! Tamamen sıfırdan kendi yaratıcı projenin (beste, çizim, tasarım, kısa hikaye) taslağını oluştur.",
    category: "Sanat & Yaratıcılık",
    primaryStat: "creativity" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "creativity" as keyof Stats, value: 20 }
  },
  {
    id: "milestone_finance_5",
    title: "Tasarruf Çırağı Seansı 💵",
    description: "Finansal disiplin! Haftalık tüm harcamalarını tek tek kaydet ve bütçendeki en gereksiz 1 harcama kalemini iptal et.",
    category: "Finans & Kariyer",
    primaryStat: "finance" as keyof Stats,
    type: "daily" as const,
    difficulty: "medium" as const,
    xpReward: 80,
    goldReward: 40,
    requiredStat: { stat: "finance" as keyof Stats, value: 15 }
  },
  {
    id: "milestone_finance_10",
    title: "Portföy Mimarı Çalışması 📈",
    description: "Kariyerini ve geleceğini güvenceye al! Finans veya bütçe yönetimi üzerine 1 adet derinlikli makale veya video eğitim serisi bitir.",
    category: "Finans & Kariyer",
    primaryStat: "finance" as keyof Stats,
    type: "weekly" as const,
    difficulty: "hard" as const,
    xpReward: 250,
    goldReward: 150,
    requiredStat: { stat: "finance" as keyof Stats, value: 20 }
  },
];

export function getNewMilestoneQuests(level: number, stats: Stats, existingQuests: Quest[]): Quest[] {
  const existingIds = new Set(existingQuests.map(q => q.id));
  const newQuests: Quest[] = [];

  for (const template of MILESTONE_QUESTS_TEMPLATES) {
    if (existingIds.has(template.id)) continue;

    let qualified = false;
    if (template.requiredLevel && level >= template.requiredLevel) {
      qualified = true;
    } else if (template.requiredStat) {
      const currentStatValue = stats[template.requiredStat.stat] || 0;
      if (currentStatValue >= template.requiredStat.value) {
        qualified = true;
      }
    }

    if (qualified) {
      newQuests.push({
        id: template.id,
        title: template.title,
        description: template.description,
        category: template.category,
        primaryStat: template.primaryStat,
        type: template.type,
        difficulty: template.difficulty,
        xpReward: template.xpReward,
        goldReward: template.goldReward,
        completed: false,
        isAiGenerated: false,
      });
    }
  }

  return newQuests;
}

/**
 * Calculates current streak based on activity date and last active date.
 * Should be called when a user opens the app or logs an activity.
 */
export function calculateStreak(lastActiveStr: string | undefined, currentStreak: number): { streak: number; lastActiveDate: string } {
  const todayStr = new Date().toISOString().split("T")[0];
  
  if (!lastActiveStr) {
    return { streak: 1, lastActiveDate: todayStr };
  }

  if (lastActiveStr === todayStr) {
    return { streak: currentStreak || 1, lastActiveDate: todayStr };
  }

  const lastActiveDate = new Date(lastActiveStr);
  const todayDate = new Date(todayStr);
  
  // Calculate difference in days
  const diffTime = Math.abs(todayDate.getTime() - lastActiveDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    // Active yesterday, increment streak!
    return { streak: (currentStreak || 0) + 1, lastActiveDate: todayStr };
  } else if (diffDays > 1) {
    // Broke the streak, reset to 1
    return { streak: 1, lastActiveDate: todayStr };
  }

  return { streak: currentStreak || 1, lastActiveDate: todayStr };
}

/**
 * Adds XP to a category, handling level-ups (max 10)
 */
export function addCategoryXp(
  categories: Category[],
  categoryNameOrId: string,
  xpAmount: number
): { categories: Category[]; leveledUp: boolean; categoryName: string; newLevel: number } {
  let leveledUp = false;
  let categoryName = "";
  let newLevel = 1;

  const todayStr = new Date().toISOString().split("T")[0];

  const updatedCategories = categories.map((cat) => {
    const isMatch =
      cat.id.toLowerCase() === categoryNameOrId.toLowerCase() ||
      cat.name.toLowerCase() === categoryNameOrId.toLowerCase();

    if (isMatch) {
      categoryName = cat.name;
      const currentXp = cat.xp || 0;
      const currentLevel = cat.level || 1;

      const updatedXp = currentXp + xpAmount;
      const calculatedLevel = Math.min(10, Math.floor(updatedXp / 100) + 1);

      if (calculatedLevel > currentLevel) {
        leveledUp = true;
      }

      newLevel = calculatedLevel;

      return {
        ...cat,
        xp: updatedXp,
        level: calculatedLevel,
        lastActivityAt: todayStr, // Mark as active today to prevent decay
      };
    }
    return cat;
  });

  return {
    categories: updatedCategories,
    leveledUp,
    categoryName,
    newLevel,
  };
}

/**
 * Subtracts XP from a category, handling level-downs
 */
export function subtractCategoryXp(
  categories: Category[],
  categoryNameOrId: string,
  xpAmount: number
): Category[] {
  return categories.map((cat) => {
    const isMatch =
      cat.id.toLowerCase() === categoryNameOrId.toLowerCase() ||
      cat.name.toLowerCase() === categoryNameOrId.toLowerCase();

    if (isMatch) {
      const currentXp = cat.xp || 0;
      const updatedXp = Math.max(0, currentXp - xpAmount);
      const calculatedLevel = Math.min(10, Math.floor(updatedXp / 100) + 1);

      return {
        ...cat,
        xp: updatedXp,
        level: calculatedLevel,
      };
    }
    return cat;
  });
}

interface DecayConfig {
  threshold: number; // Days of inactivity before decay starts
  xpDrop: number;    // XP dropped per cycle
  statsDrop: Record<keyof Stats, number>;
}

const DECAY_RULES: Record<string, DecayConfig> = {
  spor: {
    threshold: 5,
    xpDrop: 25,
    statsDrop: { strength: 2, endurance: 1, intelligence: 0, focus: 0, charisma: 0, creativity: 0, finance: 0 },
  },
  dayaniklilik: {
    threshold: 4,
    xpDrop: 20,
    statsDrop: { strength: 0, endurance: 2, intelligence: 0, focus: 0, charisma: 0, creativity: 0, finance: 0 },
  },
  odak: {
    threshold: 6,
    xpDrop: 20,
    statsDrop: { strength: 0, endurance: 0, intelligence: 0, focus: 2, charisma: 0, creativity: 0, finance: 0 },
  },
  zeka: {
    threshold: 7,
    xpDrop: 15,
    statsDrop: { strength: 0, endurance: 0, intelligence: 1, focus: 0, charisma: 0, creativity: 0, finance: 0 },
  },
  sanat: {
    threshold: 8,
    xpDrop: 15,
    statsDrop: { strength: 0, endurance: 0, intelligence: 0, focus: 0, charisma: 0, creativity: 1, finance: 0 },
  },
  sosyal: {
    threshold: 10,
    xpDrop: 15,
    statsDrop: { strength: 0, endurance: 0, intelligence: 0, focus: 0, charisma: 1, creativity: 0, finance: 0 },
  },
  finans: {
    threshold: 14,
    xpDrop: 15,
    statsDrop: { strength: 0, endurance: 0, intelligence: 0, focus: 0, charisma: 0, creativity: 0, finance: 1 },
  },
};

/**
 * Checks categories for inactivity and applies decay rules proportional to real-life
 */
export function checkInactivityDecay(state: RPGState): {
  state: RPGState;
  decayNotices: string[];
} {
  const todayStr = new Date().toISOString().split("T")[0];
  const todayDate = new Date(todayStr);

  // If we already ran a decay check today, don't repeat it
  if (state.profile.lastDecayCheckDate === todayStr) {
    return { state, decayNotices: [] };
  }

  const decayNotices: string[] = [];
  const updatedStats = { ...state.stats };
  let statsModified = false;

  const updatedCategories = state.categories.map((cat) => {
    // Find last activity date for this category
    const lastDateStr = cat.lastActivityAt || state.profile.lastActiveDate;
    if (!lastDateStr) {
      // If there's absolutely no history of activity, treat today as start to prevent instant decay on new user
      return { ...cat, lastActivityAt: todayStr };
    }

    const lastDate = new Date(lastDateStr);
    const diffTime = todayDate.getTime() - lastDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Retrieve decay configuration
    const rule = DECAY_RULES[cat.id] || {
      threshold: 7,
      xpDrop: 15,
      statsDrop: { [cat.primaryStat]: 1 } as unknown as Record<keyof Stats, number>,
    };

    if (diffDays >= rule.threshold) {
      // Calculate how many decay cycles have occurred
      const cycles = Math.floor(diffDays / rule.threshold);
      if (cycles > 0) {
        const totalXpDrop = rule.xpDrop * cycles;
        const oldXp = cat.xp || 0;
        const newXp = Math.max(0, oldXp - totalXpDrop);
        const oldLevel = cat.level || 1;
        const newLevel = Math.min(10, Math.floor(newXp / 100) + 1);

        // Apply stat drops
        const statDropsText: string[] = [];
        Object.entries(rule.statsDrop).forEach(([statName, dropVal]) => {
          const s = statName as keyof Stats;
          const dropAmount = dropVal * cycles;
          if (dropAmount > 0) {
            const currentStatVal = updatedStats[s] || 10;
            // Clamp stat to minimum 5 to avoid completely draining
            updatedStats[s] = Math.max(5, currentStatVal - dropAmount);
            statsModified = true;
            
            const statTurkish =
              s === "strength" ? "Güç" :
              s === "endurance" ? "Dayanıklılık" :
              s === "intelligence" ? "Zeka" :
              s === "focus" ? "Odak" :
              s === "charisma" ? "Karizma" :
              s === "creativity" ? "Yaratıcılık" : "Finans";
            statDropsText.push(`-${dropAmount} ${statTurkish}`);
          }
        });

        // Advance lastActivityAt by threshold * cycles so it behaves like a sliding window
        const advancedDate = new Date(lastDate);
        advancedDate.setDate(advancedDate.getDate() + (rule.threshold * cycles));
        const advancedDateStr = advancedDate.toISOString().split("T")[0];

        let notice = `🛡️ **${cat.name}** alanında ${diffDays} gündür aktivite yapmadın! `;
        notice += `Kategori XP'si ${totalXpDrop} düştü. `;
        if (newLevel < oldLevel) {
          notice += `**Seviye Geriledi: Seviye ${newLevel}**! `;
        }
        if (statDropsText.length > 0) {
          notice += `Nitelik Azalışı: ${statDropsText.join(", ")}.`;
        }
        decayNotices.push(notice);

        return {
          ...cat,
          xp: newXp,
          level: newLevel,
          lastActivityAt: advancedDateStr,
        };
      }
    }
    return cat;
  });

  const finalProfile = {
    ...state.profile,
    lastDecayCheckDate: todayStr,
    decayNotifications: [
      ...(state.profile.decayNotifications || []),
      ...decayNotices,
    ].slice(-10), // Keep last 10 notices
  };

  return {
    state: {
      ...state,
      profile: finalProfile,
      categories: updatedCategories,
      stats: statsModified ? updatedStats : state.stats,
    },
    decayNotices,
  };
}
