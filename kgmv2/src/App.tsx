import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  User, Dumbbell, BookOpen, Target, Activity, Flame, Coins, 
  Award, Trophy, Sparkles, Scale, Compass, ShieldAlert, Sword, Menu, X, Gift, Settings as SettingsIcon
} from "lucide-react";
import { 
  RPGState, Stats, Category, ActivityLog, Quest, Goal, Reward, HealthEntry, Achievement 
} from "./types";
import { 
  DEFAULT_CATEGORIES, DEFAULT_REWARDS, DEFAULT_ACHIEVEMENTS, 
  addXp, subtractXp, checkAchievements, checkAchievementsDynamic, getNewMilestoneQuests, calculateStreak, getXpToNextLevel,
  addCategoryXp, subtractCategoryXp, checkInactivityDecay
} from "./utils/rpgEngine";

import Dashboard from "./components/Dashboard";
import QuestsList from "./components/QuestsList";
import ActivitiesLog from "./components/ActivitiesLog";
import HealthTracker from "./components/HealthTracker";
import GoalTracker from "./components/GoalTracker";
import RewardsStore from "./components/RewardsStore";
import AchievementsList from "./components/AchievementsList";
import AIRecommendations from "./components/AIRecommendations";
import ProgressReport from "./components/ProgressReport";
import Settings from "./components/Settings";

const LOCAL_STORAGE_KEY = "lifequest_rpg_state_v1";

const DEFAULT_STATE: RPGState = {
  profile: {
    name: "Maceracı",
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    gold: 40,
    streak: 1,
    lastActiveDate: new Date().toISOString().split("T")[0],
    height: 175
  },
  stats: {
    strength: 10,
    endurance: 10,
    intelligence: 10,
    focus: 10,
    charisma: 10,
    creativity: 10,
    finance: 10
  },
  categories: DEFAULT_CATEGORIES,
  activities: [],
  quests: [
    {
      id: "q_start_1",
      title: "Güne Su İçerek Başla",
      description: "Bugün en az 2 Litre su tüketerek Dayanıklılık haneni güçlendir.",
      category: "Sağlık & Beslenme",
      primaryStat: "endurance",
      type: "daily",
      difficulty: "easy",
      xpReward: 20,
      goldReward: 15,
      completed: false
    },
    {
      id: "q_start_2",
      title: "Zihinsel Meditasyon",
      description: "20 dakika boyunca sessizce kitap oku veya teknik makale incele.",
      category: "Zeka & Öğrenme",
      primaryStat: "intelligence",
      type: "daily",
      difficulty: "easy",
      xpReward: 20,
      goldReward: 15,
      completed: false
    }
  ],
  goals: [
    {
      id: "g_start_1",
      title: "Haftalık Kardiyo / Egzersiz Rutini",
      category: "Spor & Fitness",
      type: "weekly",
      targetValue: 3,
      currentValue: 0,
      unit: "kere",
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      completed: false
    }
  ],
  rewards: DEFAULT_REWARDS,
  health: [
    {
      id: "h_start_1",
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      weight: 76.5,
      waterIntake: 1.5,
      sleepDuration: 6.5,
      energyLevel: 6
    },
    {
      id: "h_start_2",
      date: new Date().toISOString().split("T")[0],
      weight: 76.0,
      waterIntake: 2.2,
      sleepDuration: 7.5,
      energyLevel: 8
    }
  ],
  achievements: DEFAULT_ACHIEVEMENTS
};

export default function App() {
  const [state, setState] = useState<RPGState | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [levelUpModal, setLevelUpModal] = useState<{ show: boolean; level: number } | null>(null);
  const [decayModal, setDecayModal] = useState<string[] | null>(null);
  const [categoryLevelUp, setCategoryLevelUp] = useState<{ name: string; level: number } | null>(null);
  const [errorNotification, setErrorNotification] = useState<string | null>(null);

  // Load state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as RPGState;
        
        // Ensure categories have level and xp
        const preparedCategories = (parsed.categories || DEFAULT_CATEGORIES).map(cat => ({
          ...cat,
          level: cat.level || 1,
          xp: cat.xp || 0
        }));

        // Calculate daily streak upon app opening
        const streakResult = calculateStreak(parsed.profile.lastActiveDate, parsed.profile.streak);
        
        // Migrate stats
        const migratedStats = {
          strength: parsed.stats?.strength ?? 10,
          endurance: parsed.stats?.endurance ?? 10,
          intelligence: parsed.stats?.intelligence ?? 10,
          focus: parsed.stats?.focus ?? 10,
          charisma: parsed.stats?.charisma ?? 10,
          creativity: parsed.stats?.creativity ?? 10,
          finance: parsed.stats?.finance ?? 10
        };

        const updated: RPGState = {
          ...parsed,
          categories: preparedCategories,
          profile: {
            ...parsed.profile,
            streak: streakResult.streak,
            lastActiveDate: streakResult.lastActiveDate
          },
          stats: migratedStats
        };

        // Process inactivity decay rules
        const decayResult = checkInactivityDecay(updated);
        
        if (decayResult.decayNotices.length > 0) {
          setDecayModal(decayResult.decayNotices);
        }

        setState(decayResult.state);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(decayResult.state));
      } catch (e) {
        console.error("Failed to parse saved state, loading default state.");
        setState(DEFAULT_STATE);
      }
    } else {
      setState(DEFAULT_STATE);
    }
  }, []);

  // Sync back to LocalStorage helper
  const updateStateAndPersist = (updater: RPGState | ((prev: RPGState) => RPGState)) => {
    setState((prevState) => {
      if (!prevState) return prevState;
      const resolvedState = typeof updater === "function" ? updater(prevState) : updater;
      
      // Dynamically check achievements and calculate XP change
      const { achievements: achievementsUpdated, xpChange } = checkAchievementsDynamic(resolvedState);
      
      let finalizedProfile = { ...resolvedState.profile };
      
      if (xpChange !== 0) {
        if (xpChange > 0) {
          const xpResult = addXp(finalizedProfile, xpChange);
          if (xpResult.leveledUp) {
            setLevelUpModal({ show: true, level: xpResult.profile.level });
          }
          finalizedProfile = xpResult.profile;
        } else {
          const xpResult = subtractXp(finalizedProfile, -xpChange);
          finalizedProfile = xpResult.profile;
        }
      }

      // Check for level-locked / stat-locked milestone epic quests
      const newMilestones = getNewMilestoneQuests(finalizedProfile.level, resolvedState.stats, resolvedState.quests);
      let finalizedQuests = [...resolvedState.quests];
      if (newMilestones.length > 0) {
        finalizedQuests = [...finalizedQuests, ...newMilestones];
        setErrorNotification(`Tebrikler! Seviyeniz veya Nitelikleriniz arttığı için ${newMilestones.length} adet yeni Efsanevi Dönüm Noktası Görevi kilidini açtınız! Görevler listenizi inceleyin.`);
      }

      const finalizedState = {
        ...resolvedState,
        profile: finalizedProfile,
        achievements: achievementsUpdated,
        quests: finalizedQuests
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(finalizedState));
      return finalizedState;
    });
  };

  if (!state) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white font-mono">
        <div className="space-y-4 text-center">
          <RefreshCwIcon className="h-10 w-10 animate-spin text-amber-500 mx-auto" />
          <p className="text-sm">RPG Evreni Yükleniyor...</p>
        </div>
      </div>
    );
  }

  // 1. Height Configuration
  const handleUpdateHeight = (height: number) => {
    const updated = {
      ...state,
      profile: {
        ...state.profile,
        height
      }
    };
    updateStateAndPersist(updated);
  };

  // 2. Add manual activity with automatic server-side AI evaluation (XP, stat, gold, aiNote)
  const handleLogActivity = async (categoryId: string, desc: string, duration: number) => {
    try {
      const selectedCat = state.categories.find(c => c.id === categoryId);
      const categoryName = selectedCat?.name || "Diğer";
      const primaryStat = selectedCat?.primaryStat || "focus";

      const res = await fetch("/api/analyze-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: desc,
          duration,
          categoryName,
          primaryStat
        })
      });

      if (!res.ok) {
        throw new Error("Yapay zeka analiz sunucusu yanıt vermedi.");
      }

      const analysis = await res.json();
      const { aiNote, categoryId: aiCatId, categoryName: aiCatName, statGains, xpEarned, goldEarned } = analysis;

      // Use AI detected category name and ID if available, otherwise fallback to selected
      const finalCategoryName = aiCatName || categoryName;

      // Add to activities list
      const newActivityLog: ActivityLog = {
        id: Math.random().toString(36).substring(2, 9),
        date: new Date().toISOString().split("T")[0],
        time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
        category: finalCategoryName,
        description: desc,
        duration,
        statGains,
        xpEarned,
        goldEarned,
        aiNote
      };

      // Add Stat gains
      const newStats = { ...state.stats };
      Object.keys(statGains).forEach((key) => {
        const k = key as keyof Stats;
        newStats[k] = (newStats[k] || 0) + (statGains[k] || 0);
      });

      // Add XP and Level Up checks
      const xpResult = addXp(state.profile, xpEarned);
      if (xpResult.leveledUp) {
        setLevelUpModal({ show: true, level: xpResult.profile.level });
      }

      // Add XP to corresponding Category
      const catResult = addCategoryXp(state.categories, finalCategoryName, xpEarned);
      if (catResult.leveledUp) {
        setCategoryLevelUp({ name: catResult.categoryName, level: catResult.newLevel });
      }

      // Add Gold
      const finalProfile = {
        ...xpResult.profile,
        gold: xpResult.profile.gold + goldEarned,
        streak: calculateStreak(state.profile.lastActiveDate, state.profile.streak).streak,
        lastActiveDate: new Date().toISOString().split("T")[0]
      };

      // Progress corresponding goals in the same category
      const updatedGoals = state.goals.map((goal) => {
        if (goal.category === finalCategoryName && !goal.completed) {
          const newVal = goal.currentValue + 1;
          const isCompleted = newVal >= goal.targetValue;
          return {
            ...goal,
            currentValue: newVal,
            completed: isCompleted
          };
        }
        return goal;
      });

      const updatedState: RPGState = {
        ...state,
        profile: finalProfile,
        stats: newStats,
        categories: catResult.categories,
        activities: [...state.activities, newActivityLog],
        goals: updatedGoals
      };

      updateStateAndPersist(updatedState);
    } catch (err: any) {
      console.error(err);
      setErrorNotification("Aktivite kaydedilirken AI sunucusuna bağlanılamadı. Yerel olarak kaydedildi.");
      
      // Fallback local calculations if AI server offline
      fallbackLogActivity(categoryId, desc, duration);
    }
  };

  // Local calculations fallback with intelligent keyword auto-categorization
  const fallbackLogActivity = (categoryId: string, desc: string, duration: number) => {
    let finalCategoryId = categoryId;
    const lowerDesc = desc.toLowerCase();

    // AI-like keyword parsing for fallback
    if (lowerDesc.includes("gitar") || lowerDesc.includes("müzik") || lowerDesc.includes("beste") || lowerDesc.includes("piyano") || lowerDesc.includes("enstrüman") || lowerDesc.includes("resim") || lowerDesc.includes("çizim") || lowerDesc.includes("tasarım")) {
      finalCategoryId = "sanat";
    } else if (lowerDesc.includes("para") || lowerDesc.includes("bütçe") || lowerDesc.includes("tasarruf") || lowerDesc.includes("yatırım") || lowerDesc.includes("finans") || lowerDesc.includes("fatura")) {
      finalCategoryId = "finans";
    } else if (lowerDesc.includes("konuş") || lowerDesc.includes("sohbet") || lowerDesc.includes("tanış") || lowerDesc.includes("arkadaş") || lowerDesc.includes("sosyal") || lowerDesc.includes("sunum")) {
      finalCategoryId = "sosyal";
    }

    const selectedCat = state.categories.find(c => c.id === finalCategoryId) || state.categories.find(c => c.id === categoryId);
    const categoryName = selectedCat?.name || "Diğer";
    const primaryStat = selectedCat?.primaryStat || "focus";

    const xpEarned = duration * 1.5;
    const goldEarned = duration * 0.8;
    
    // Initialize full stat gains
    const statGains: Record<keyof Stats, number> = {
      strength: 0,
      endurance: 0,
      intelligence: 0,
      focus: 0,
      charisma: 0,
      creativity: 0,
      finance: 0
    };
    statGains[primaryStat] = Math.ceil(duration / 15);

    const newActivityLog: ActivityLog = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString().split("T")[0],
      time: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }),
      category: categoryName,
      description: desc,
      duration,
      statGains,
      xpEarned,
      goldEarned,
      aiNote: `[Çevrimdışı Analiz] Aktivite analiz edildi ve en yakın kategori olan '${categoryName}' alanına eşlendi!`
    };

    const newStats = { ...state.stats };
    newStats[primaryStat] = (newStats[primaryStat] || 0) + statGains[primaryStat];

    const xpResult = addXp(state.profile, xpEarned);
    if (xpResult.leveledUp) {
      setLevelUpModal({ show: true, level: xpResult.profile.level });
    }

    const catResult = addCategoryXp(state.categories, categoryName, xpEarned);
    if (catResult.leveledUp) {
      setCategoryLevelUp({ name: catResult.categoryName, level: catResult.newLevel });
    }

    const finalProfile = {
      ...xpResult.profile,
      gold: xpResult.profile.gold + goldEarned,
    };

    const updatedState: RPGState = {
      ...state,
      profile: finalProfile,
      stats: newStats,
      categories: catResult.categories,
      activities: [...state.activities, newActivityLog]
    };

    updateStateAndPersist(updatedState);
  };

  // Delete logged activity and reverse ALL gains (XP, Gold, Stats)
  const handleDeleteActivity = (activityId: string) => {
    const activity = state.activities.find(a => a.id === activityId);
    if (!activity) return;

    // Deduct stat gains
    const newStats = { ...state.stats };
    Object.keys(activity.statGains).forEach((key) => {
      const k = key as keyof Stats;
      newStats[k] = Math.max(0, (newStats[k] || 0) - (activity.statGains[k] || 0));
    });

    // Deduct XP (and handle level down if needed)
    const xpResult = subtractXp(state.profile, activity.xpEarned);

    // Subtract XP from corresponding Category
    const updatedCategories = subtractCategoryXp(state.categories, activity.category, activity.xpEarned);

    // Deduct Gold (clamping to 0)
    const finalProfile = {
      ...xpResult.profile,
      gold: Math.max(0, xpResult.profile.gold - activity.goldEarned)
    };

    // Remove the activity log
    const updatedActivities = state.activities.filter(a => a.id !== activityId);

    // Rollback goals progress if matched
    const updatedGoals = state.goals.map((goal) => {
      if (goal.category === activity.category && !goal.completed) {
        return {
          ...goal,
          currentValue: Math.max(0, goal.currentValue - 1)
        };
      }
      return goal;
    });

    updateStateAndPersist({
      ...state,
      profile: finalProfile,
      stats: newStats,
      categories: updatedCategories,
      activities: updatedActivities,
      goals: updatedGoals
    });
  };

  // Edit logged activity - Reverses old gains first, then recalculates new gains
  const handleEditActivity = async (activityId: string, categoryId: string, desc: string, duration: number) => {
    const oldActivity = state.activities.find(a => a.id === activityId);
    if (!oldActivity) return;

    // 1. Reverse old gains
    const reversedStats = { ...state.stats };
    Object.keys(oldActivity.statGains).forEach((key) => {
      const k = key as keyof Stats;
      reversedStats[k] = Math.max(0, (reversedStats[k] || 0) - (oldActivity.statGains[k] || 0));
    });
    const xpReversedProfile = subtractXp(state.profile, oldActivity.xpEarned).profile;
    const reversedGold = Math.max(0, xpReversedProfile.gold - oldActivity.goldEarned);
    const reversedCategories = subtractCategoryXp(state.categories, oldActivity.category, oldActivity.xpEarned);

    // Temporary profile for dynamic calculations
    const tempProfile = {
      ...xpReversedProfile,
      gold: reversedGold
    };

    // 2. Perform new analysis (calling AI)
    try {
      const selectedCat = state.categories.find(c => c.id === categoryId);
      const categoryName = selectedCat?.name || "Diğer";
      const primaryStat = selectedCat?.primaryStat || "focus";

      const res = await fetch("/api/analyze-activity", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(state?.customGeminiApiKey ? { "x-gemini-api-key": state.customGeminiApiKey } : {})
        },
        body: JSON.stringify({
          description: desc,
          duration,
          categoryName,
          primaryStat
        })
      });

      if (!res.ok) {
        throw new Error("Yapay zeka analiz sunucusu yanıt vermedi.");
      }

      const analysis = await res.json();
      const { aiNote, categoryName: aiCatName, statGains, xpEarned, goldEarned } = analysis;

      const finalCategoryName = aiCatName || categoryName;

      const updatedActivityLog: ActivityLog = {
        ...oldActivity,
        category: finalCategoryName,
        description: desc,
        duration,
        statGains,
        xpEarned,
        goldEarned,
        aiNote
      };

      const finalStats = { ...reversedStats };
      Object.keys(statGains).forEach((key) => {
        const k = key as keyof Stats;
        finalStats[k] = (finalStats[k] || 0) + (statGains[k] || 0);
      });

      const xpResult = addXp(tempProfile, xpEarned);
      if (xpResult.leveledUp) {
        setLevelUpModal({ show: true, level: xpResult.profile.level });
      }

      // Add new category XP
      const catResult = addCategoryXp(reversedCategories, finalCategoryName, xpEarned);
      if (catResult.leveledUp) {
        setCategoryLevelUp({ name: catResult.categoryName, level: catResult.newLevel });
      }

      const finalProfile = {
        ...xpResult.profile,
        gold: xpResult.profile.gold + goldEarned
      };

      const updatedActivities = state.activities.map((a) => a.id === activityId ? updatedActivityLog : a);

      updateStateAndPersist({
        ...state,
        profile: finalProfile,
        stats: finalStats,
        categories: catResult.categories,
        activities: updatedActivities
      });
    } catch (err: any) {
      console.error(err);
      setErrorNotification("Aktivite güncellenirken AI sunucusuna bağlanılamadı. Yerel olarak güncellendi.");

      // Local fallback calculation for editing
      let finalCategoryId = categoryId;
      const lowerDesc = desc.toLowerCase();
      if (lowerDesc.includes("gitar") || lowerDesc.includes("müzik") || lowerDesc.includes("beste") || lowerDesc.includes("piyano")) {
        finalCategoryId = "sanat";
      }

      const selectedCat = state.categories.find(c => c.id === finalCategoryId) || state.categories.find(c => c.id === categoryId);
      const categoryName = selectedCat?.name || "Diğer";
      const primaryStat = selectedCat?.primaryStat || "focus";

      const xpEarned = duration * 1.5;
      const goldEarned = duration * 0.8;
      
      const statGains: Record<keyof Stats, number> = {
        strength: 0,
        endurance: 0,
        intelligence: 0,
        focus: 0,
        charisma: 0,
        creativity: 0,
        finance: 0
      };
      statGains[primaryStat] = Math.ceil(duration / 15);

      const updatedActivityLog: ActivityLog = {
        ...oldActivity,
        category: categoryName,
        description: desc,
        duration,
        statGains,
        xpEarned,
        goldEarned,
        aiNote: "Düzenlendi (Yerel Analiz)"
      };

      const finalStats = { ...reversedStats };
      finalStats[primaryStat] = (finalStats[primaryStat] || 0) + statGains[primaryStat];

      const xpResult = addXp(tempProfile, xpEarned);
      if (xpResult.leveledUp) {
        setLevelUpModal({ show: true, level: xpResult.profile.level });
      }

      // Add new category XP (fallback)
      const catResult = addCategoryXp(reversedCategories, categoryName, xpEarned);
      if (catResult.leveledUp) {
        setCategoryLevelUp({ name: catResult.categoryName, level: catResult.newLevel });
      }

      const finalProfile = {
        ...xpResult.profile,
        gold: xpResult.profile.gold + goldEarned
      };

      const updatedActivities = state.activities.map((a) => a.id === activityId ? updatedActivityLog : a);

      updateStateAndPersist({
        ...state,
        profile: finalProfile,
        stats: finalStats,
        categories: catResult.categories,
        activities: updatedActivities
      });
    }
  };

  // 3. Complete an active RPG Quest
  const handleCompleteQuest = (questId: string) => {
    const quest = state.quests.find(q => q.id === questId);
    if (!quest) return;

    // Grant Quest Rewards (XP + Gold)
    const xpResult = addXp(state.profile, quest.xpReward);
    if (xpResult.leveledUp) {
      setLevelUpModal({ show: true, level: xpResult.profile.level });
    }

    // Add XP to corresponding Category
    const catResult = addCategoryXp(state.categories, quest.category, quest.xpReward);
    if (catResult.leveledUp) {
      setCategoryLevelUp({ name: catResult.categoryName, level: catResult.newLevel });
    }

    const finalProfile = {
      ...xpResult.profile,
      gold: xpResult.profile.gold + quest.goldReward
    };

    // Increase the quest's primary stat
    const newStats = {
      ...state.stats,
      [quest.primaryStat]: (state.stats[quest.primaryStat] || 0) + (quest.difficulty === "easy" ? 1 : quest.difficulty === "medium" ? 3 : 6)
    };

    // Toggle completed
    const updatedQuests = state.quests.map((q) => {
      if (q.id === questId) {
        return {
          ...q,
          completed: true,
          completedAt: new Date().toISOString()
        };
      }
      return q;
    });

    const updatedState: RPGState = {
      ...state,
      profile: finalProfile,
      stats: newStats,
      categories: catResult.categories,
      quests: updatedQuests
    };

    updateStateAndPersist(updatedState);
  };

  // Delete quest and revert its gains (XP, Gold, Stats) if it was completed
  const handleDeleteQuest = (questId: string) => {
    const quest = state.quests.find(q => q.id === questId);
    if (!quest) return;

    let finalProfile = { ...state.profile };
    let finalStats = { ...state.stats };
    let finalCategories = state.categories;

    if (quest.completed) {
      // Subtract XP and Gold
      const xpResult = subtractXp(state.profile, quest.xpReward);
      finalProfile = {
        ...xpResult.profile,
        gold: Math.max(0, xpResult.profile.gold - quest.goldReward)
      };

      // Subtract XP from corresponding Category
      finalCategories = subtractCategoryXp(state.categories, quest.category, quest.xpReward);

      // Subtract primary stat increase
      const statLoss = quest.difficulty === "easy" ? 1 : quest.difficulty === "medium" ? 3 : 6;
      finalStats = {
        ...state.stats,
        [quest.primaryStat]: Math.max(0, (state.stats[quest.primaryStat] || 0) - statLoss)
      };
    }

    const updatedQuests = state.quests.filter(q => q.id !== questId);

    updateStateAndPersist({
      ...state,
      profile: finalProfile,
      stats: finalStats,
      categories: finalCategories,
      quests: updatedQuests
    });
  };

  // Edit quest properties
  const handleEditQuest = (questId: string, updatedFields: Partial<Quest>) => {
    const updatedQuests = state.quests.map((q) => {
      if (q.id === questId) {
        return { ...q, ...updatedFields };
      }
      return q;
    });
    updateStateAndPersist({
      ...state,
      quests: updatedQuests
    });
  };

  // 4. Generate AI Quests (Yapay Zeka tarafından türetilen somut hedefler)
  const handleGenerateAiQuests = async () => {
    try {
      const res = await fetch("/api/generate-quests", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(state?.customGeminiApiKey ? { "x-gemini-api-key": state.customGeminiApiKey } : {})
        },
        body: JSON.stringify({
          categories: state.categories,
          level: state.profile.level,
          stats: state.stats
        })
      });

      if (!res.ok) {
        throw new Error("Yapay zeka görev üretemedi.");
      }

      const data = await res.json();
      const newQuests: Quest[] = data.quests.map((q: any) => ({
        ...q,
        id: "q_ai_" + Math.random().toString(36).substring(2, 9),
        completed: false,
        isAiGenerated: true
      }));

      // Append new AI quests to existing ones using functional updater
      updateStateAndPersist((currentState) => ({
        ...currentState,
        quests: [...currentState.quests, ...newQuests]
      }));
    } catch (err) {
      console.error(err);
      setErrorNotification("AI görevleri alınamadı. Yerel yedek görev aktif edildi.");
      
      // Fallback quests
      const fallbackQuests: Quest[] = [
        {
          id: "q_fallback_" + Math.random().toString(36).substring(2, 9),
          title: "Disiplin Muhafızı",
          description: "45 dakika kesintisiz kendi belirlediğin bir alanda derin çalışma gerçekleştir.",
          category: "Odak & Disiplin",
          primaryStat: "focus",
          type: "daily",
          difficulty: "medium",
          xpReward: 35,
          goldReward: 25,
          completed: false,
          isAiGenerated: true
        }
      ];
      updateStateAndPersist((currentState) => ({
        ...currentState,
        quests: [...currentState.quests, ...fallbackQuests]
      }));
    }
  };

  // 5. Generate healthy recommendations / progress reports
  const handleGenerateRecommendations = async () => {
    try {
      const res = await fetch("/api/healthy-lifestyle-recommendations", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(state?.customGeminiApiKey ? { "x-gemini-api-key": state.customGeminiApiKey } : {})
        },
        body: JSON.stringify({ state })
      });

      if (!res.ok) {
        throw new Error("Tavsiyeler alınamadı.");
      }

      const data = await res.json();
      const newShamanQuests: Quest[] = (data.quests || []).map((q: any) => ({
        ...q,
        id: "q_shaman_" + Math.random().toString(36).substring(2, 9),
        completed: false,
        isAiGenerated: true
      }));

      updateStateAndPersist((currentState) => ({
        ...currentState,
        quests: [...currentState.quests, ...newShamanQuests],
        aiRecommendations: {
          date: new Date().toISOString(),
          content: data.recommendation,
          quests: newShamanQuests,
          isOffline: !!data.isOffline
        }
      }));
    } catch (err) {
      console.error(err);
      setErrorNotification("Şaman tapınağından ses gelmiyor. Lütfen secrets ayarlarına GEMINI_API_KEY eklediğinizden emin olun.");
    }
  };

  // 6. Manage Goals
  const handleAddGoal = (goal: Omit<Goal, "id" | "currentValue" | "completed">) => {
    const newG: Goal = {
      ...goal,
      id: "g_" + Math.random().toString(36).substring(2, 9),
      currentValue: 0,
      completed: false
    };

    updateStateAndPersist({
      ...state,
      goals: [...state.goals, newG]
    });
  };

  const handleIncrementGoal = (id: string) => {
    const updatedGoals = state.goals.map((goal) => {
      if (goal.id === id && !goal.completed) {
        const newVal = goal.currentValue + 1;
        const isCompleted = newVal >= goal.targetValue;
        
        if (isCompleted) {
          // Grant completed reward +50 XP
          const xpResult = addXp(state.profile, 50);
          if (xpResult.leveledUp) {
            setLevelUpModal({ show: true, level: xpResult.profile.level });
          }
          state.profile = xpResult.profile;
        }

        return {
          ...goal,
          currentValue: newVal,
          completed: isCompleted
        };
      }
      return goal;
    });

    updateStateAndPersist({
      ...state,
      goals: updatedGoals
    });
  };

  const handleDeleteGoal = (id: string) => {
    updateStateAndPersist({
      ...state,
      goals: state.goals.filter(g => g.id !== id)
    });
  };

  const handleEditGoal = (id: string, updatedFields: Partial<Goal>) => {
    updateStateAndPersist({
      ...state,
      goals: state.goals.map(g => g.id === id ? { ...g, ...updatedFields } : g)
    });
  };

  // 7. Manage Rewards Store
  const handleAddCustomReward = (reward: Omit<Reward, "id" | "purchasedCount">) => {
    const newRew: Reward = {
      ...reward,
      id: "r_" + Math.random().toString(36).substring(2, 9),
      purchasedCount: 0
    };
    updateStateAndPersist({
      ...state,
      rewards: [...state.rewards, newRew]
    });
  };

  const handlePurchaseReward = (rewardId: string, cost: number) => {
    if (state.profile.gold < cost) return;

    // Deduct Gold and increment purchasedCount
    const finalProfile = {
      ...state.profile,
      gold: state.profile.gold - cost
    };

    const updatedRewards = state.rewards.map((r) => {
      if (r.id === rewardId) {
        return {
          ...r,
          purchasedCount: r.purchasedCount + 1
        };
      }
      return r;
    });

    updateStateAndPersist({
      ...state,
      profile: finalProfile,
      rewards: updatedRewards
    });
  };

  const handleDeleteReward = (rewardId: string) => {
    updateStateAndPersist({
      ...state,
      rewards: state.rewards.filter(r => r.id !== rewardId)
    });
  };

  const handleEditReward = (rewardId: string, updatedFields: Partial<Reward>) => {
    updateStateAndPersist({
      ...state,
      rewards: state.rewards.map(r => r.id === rewardId ? { ...r, ...updatedFields } : r)
    });
  };

  // 8. Health tracking logger
  const handleAddHealthEntry = (entry: Omit<HealthEntry, "id" | "date">) => {
    const newEntry: HealthEntry = {
      ...entry,
      id: "h_" + Math.random().toString(36).substring(2, 9),
      date: new Date().toISOString().split("T")[0]
    };

    // Reward endurance XP
    const xpResult = addXp(state.profile, 15);
    if (xpResult.leveledUp) {
      setLevelUpModal({ show: true, level: xpResult.profile.level });
    }

    const updatedState: RPGState = {
      ...state,
      profile: xpResult.profile,
      stats: {
        ...state.stats,
        endurance: state.stats.endurance + 1
      },
      health: [...state.health, newEntry]
    };

    updateStateAndPersist(updatedState);
  };

  const handleDeleteHealthEntry = (id: string) => {
    updateStateAndPersist({
      ...state,
      health: state.health.filter(h => h.id !== id)
    });
  };

  // 9. Add category
  const handleAddCategory = (name: string, description: string, primaryStat: keyof Stats) => {
    const newCat: Category = {
      id: name.toLowerCase().replace(/[^a-z0-9]/g, "_"),
      name,
      description,
      primaryStat,
      icon: "Sparkles"
    };

    updateStateAndPersist({
      ...state,
      categories: [...state.categories, newCat]
    });
  };

  const menuItems = [
    { id: "dashboard", label: "Genel Bakış", icon: User },
    { id: "quests", label: "Görevler", icon: Sword },
    { id: "activities", label: "Aktivite & Kategoriler", icon: Dumbbell },
    { id: "reports", label: "Gelişim Raporları", icon: Activity },
    { id: "health", label: "Kilo & Sağlık", icon: Scale },
    { id: "goals", label: "Hedefler", icon: Target },
    { id: "store", label: "Ödül Mağazası", icon: Gift },
    { id: "achievements", label: "Başarımlar", icon: Trophy },
    { id: "recommendations", label: "Şaman Tavsiyeleri", icon: Compass },
    { id: "settings", label: "Gelişmiş Ayarlar", icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row">
      
      {/* Error notification banner */}
      {errorNotification && (
        <div className="fixed top-4 right-4 left-4 md:left-auto z-50 bg-slate-900 border-2 border-amber-500/80 p-4 rounded-xl text-xs max-w-md shadow-2xl flex items-start gap-3">
          <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-white">Yapay Zeka Servis Uyarısı</p>
            <p className="text-slate-400 leading-relaxed">{errorNotification}</p>
            <button 
              onClick={() => setErrorNotification(null)}
              className="text-[10px] text-amber-400 font-bold hover:underline"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900/40 border-r border-slate-800 shrink-0">
        <div className="p-6 border-b border-slate-850">
          <h1 className="text-lg font-black tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent flex items-center gap-2">
            <Sword className="h-5 w-5 text-indigo-400" /> LIFEQUEST RPG
          </h1>
          <p className="text-[10px] text-slate-500 font-mono mt-1 uppercase font-bold tracking-wider">Kişisel Gelişim Simülasyonu</p>
        </div>

        {/* Sleek Character Profile Panel as per design template */}
        <div className="p-6 flex flex-col items-center border-b border-slate-850 bg-slate-900/10">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-[1.5px] mb-3 shadow-[0_0_20px_-5px_rgba(99,102,241,0.4)]">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <span className="text-3xl">👤</span>
            </div>
          </div>
          <h2 className="font-bold text-sm text-slate-200">{state.profile.name}</h2>
          <p className="text-[9px] text-indigo-400 tracking-widest uppercase mt-0.5 font-bold">SEVİYE {state.profile.level} Geliştirici</p>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  active 
                    ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_15px_-3px_rgba(99,102,241,0.15)]" 
                    : "text-slate-400 hover:bg-slate-900/60 hover:text-white border border-transparent"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${active ? "text-indigo-400" : "text-slate-500"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-850 text-center">
          <div className="bg-slate-950/40 p-3 rounded-xl border border-slate-850">
            <p className="text-[9px] text-slate-500 font-bold uppercase">Mevcut Seviye</p>
            <p className="text-xl font-black text-indigo-400 leading-none mt-1">Lvl {state.profile.level}</p>
          </div>
        </div>
      </aside>

      {/* Mobile Top Navbar */}
      <header className="md:hidden bg-slate-950/80 border-b border-slate-850 p-4 flex justify-between items-center z-30 backdrop-blur-md">
        <h1 className="text-md font-black tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text text-transparent flex items-center gap-1.5">
          <Sword className="h-4.5 w-4.5 text-indigo-400" /> LIFEQUEST RPG
        </h1>

        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-300 p-2 hover:bg-slate-900 rounded-lg cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5 text-indigo-400" /> : <Menu className="h-5 w-5 text-slate-400" />}
        </button>
      </header>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-14 left-0 right-0 bg-slate-950 border-b border-slate-850 p-4 z-20 space-y-1.5 flex flex-col shadow-2xl"
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold cursor-pointer ${
                    active 
                      ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/20" 
                      : "text-slate-400 hover:bg-slate-900"
                  }`}
                >
                  <Icon className={`h-4.5 w-4.5 ${active ? "text-indigo-400" : "text-slate-500"}`} />
                  {item.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Panel View Area */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto max-w-7xl mx-auto w-full space-y-6">
        
        {/* Render Tab Contents */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 5 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -5 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === "dashboard" && (
              <Dashboard 
                state={state} 
                onUpdateHeight={handleUpdateHeight}
                onQuickLogActivity={handleLogActivity}
                onQuickLogWeight={(weight) => handleAddHealthEntry({ weight, waterIntake: 2.0, sleepDuration: 7.5, energyLevel: 7 })}
              />
            )}

            {activeTab === "quests" && (
              <QuestsList 
                state={state}
                onAddCustomQuest={async (quest) => {
                  try {
                    const matchedCat = state.categories.find(c => c.name === quest.category);
                    const categoryLevel = matchedCat?.level || 1;

                    const res = await fetch("/api/evaluate-quest", {
                      method: "POST",
                      headers: { 
                        "Content-Type": "application/json",
                        ...(state?.customGeminiApiKey ? { "x-gemini-api-key": state.customGeminiApiKey } : {})
                      },
                      body: JSON.stringify({
                        title: quest.title,
                        description: quest.description,
                        categoryName: quest.category,
                        primaryStat: quest.primaryStat,
                        categoryLevel
                      })
                    });

                    if (!res.ok) {
                      throw new Error("Yapay zeka değerlendirmesi başarısız.");
                    }

                    const evaluation = await res.json();
                    const newQ: Quest = {
                      id: "q_custom_" + Math.random().toString(36).substring(2, 9),
                      title: evaluation.aiRefinedTitle || quest.title,
                      description: evaluation.aiRefinedDescription || quest.description,
                      category: quest.category,
                      primaryStat: evaluation.primaryStat || quest.primaryStat,
                      type: quest.type,
                      difficulty: evaluation.difficulty || quest.difficulty,
                      xpReward: evaluation.xpReward || quest.xpReward,
                      goldReward: evaluation.goldReward || quest.goldReward,
                      completed: false,
                      isAiGenerated: false
                    };

                    updateStateAndPersist({ ...state, quests: [...state.quests, newQ] });
                  } catch (err) {
                    console.error("AI Quest Evaluation Failed, falling back to local formulas:", err);
                    const newQ: Quest = {
                      ...quest,
                      id: "q_custom_" + Math.random().toString(36).substring(2, 9),
                      completed: false
                    };
                    updateStateAndPersist({ ...state, quests: [...state.quests, newQ] });
                  }
                }}
                onCompleteQuest={handleCompleteQuest}
                onDeleteQuest={handleDeleteQuest}
                onEditQuest={handleEditQuest}
                onGenerateAiQuests={handleGenerateAiQuests}
              />
            )}

            {activeTab === "activities" && (
              <ActivitiesLog 
                state={state}
                onLogActivity={handleLogActivity}
                onDeleteActivity={handleDeleteActivity}
                onEditActivity={handleEditActivity}
                onAddCategory={handleAddCategory}
              />
            )}

            {activeTab === "reports" && (
              <ProgressReport state={state} />
            )}

            {activeTab === "health" && (
              <HealthTracker 
                state={state}
                onAddHealthEntry={handleAddHealthEntry}
                onDeleteHealthEntry={handleDeleteHealthEntry}
              />
            )}

            {activeTab === "goals" && (
              <GoalTracker 
                state={state}
                onAddGoal={handleAddGoal}
                onDeleteGoal={handleDeleteGoal}
                onIncrementGoal={handleIncrementGoal}
                onEditGoal={handleEditGoal}
              />
            )}

            {activeTab === "store" && (
              <RewardsStore 
                state={state}
                onAddCustomReward={handleAddCustomReward}
                onPurchaseReward={handlePurchaseReward}
                onDeleteReward={handleDeleteReward}
                onEditReward={handleEditReward}
              />
            )}

            {activeTab === "achievements" && (
              <AchievementsList state={state} />
            )}

            {activeTab === "recommendations" && (
              <AIRecommendations 
                state={state}
                onGenerateRecommendations={handleGenerateRecommendations}
              />
            )}

            {activeTab === "settings" && (
              <Settings 
                state={state}
                onUpdateState={updateStateAndPersist}
                onResetState={() => {
                  localStorage.removeItem(LOCAL_STORAGE_KEY);
                  window.location.reload();
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Level Up Reward Alert Modal Dialog */}
      <AnimatePresence>
        {levelUpModal?.show && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-indigo-500/80 p-8 rounded-3xl max-w-sm text-center relative overflow-hidden shadow-2xl shadow-indigo-500/10"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
              
              <div className="h-16 w-16 bg-indigo-500/10 border-2 border-indigo-500/60 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
                <Trophy className="h-8 w-8 text-indigo-400 animate-bounce" />
              </div>

              <h2 className="text-2xl font-black tracking-tight text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-500 bg-clip-text uppercase">SEVİYE ATLADIN!</h2>
              <p className="text-xs text-indigo-400 font-mono mt-1"> LEVEL UP </p>

              <div className="my-6 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] text-slate-500 font-bold uppercase">Yeni Seviyeniz</p>
                <p className="text-4xl font-black text-white">{levelUpModal.level}</p>
                <p className="text-[10px] text-emerald-400 font-semibold mt-1">Karakter gücünüz ve potansiyeliniz arttı!</p>
              </div>

              <button
                onClick={() => setLevelUpModal(null)}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl text-sm cursor-pointer shadow-lg shadow-indigo-500/20 transition-all"
              >
                Gelişmeye Devam Et
              </button>
            </motion.div>
          </div>
        )}

        {categoryLevelUp && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-emerald-500/80 p-8 rounded-3xl max-w-sm text-center relative overflow-hidden shadow-2xl shadow-emerald-500/10"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-indigo-500"></div>
              
              <div className="h-16 w-16 bg-emerald-500/10 border-2 border-emerald-500/60 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                <Sparkles className="h-8 w-8 text-emerald-400 animate-pulse" />
              </div>

              <h2 className="text-2xl font-black tracking-tight text-transparent bg-gradient-to-r from-emerald-400 via-teal-400 to-indigo-500 bg-clip-text uppercase">BECERİ GELİŞTİ!</h2>
              <p className="text-xs text-emerald-400 font-mono mt-1"> SKILL LEVEL UP </p>

              <div className="my-6 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <p className="text-[10px] text-slate-500 font-bold uppercase">{categoryLevelUp.name}</p>
                <p className="text-3xl font-black text-white">Seviye {categoryLevelUp.level}</p>
                <p className="text-[10px] text-emerald-400 font-semibold mt-1">Bu alandaki ustalığın ve zanaatın derinleşti!</p>
              </div>

              <button
                onClick={() => setCategoryLevelUp(null)}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl text-sm cursor-pointer shadow-lg shadow-emerald-500/20 transition-all"
              >
                Kabul Et ve Devam Et
              </button>
            </motion.div>
          </div>
        )}

        {decayModal && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-pink-500/80 p-6 md:p-8 rounded-3xl max-w-md text-center relative overflow-hidden shadow-2xl shadow-pink-500/10"
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-pink-500 via-red-500 to-purple-600"></div>
              
              <div className="h-14 w-14 bg-pink-500/10 border-2 border-pink-500/60 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-[0_0_15px_rgba(244,63,94,0.4)]">
                <ShieldAlert className="h-7 w-7 text-pink-400" />
              </div>

              <h2 className="text-lg font-black tracking-tight text-transparent bg-gradient-to-r from-pink-400 via-red-400 to-purple-500 bg-clip-text uppercase">MACERACI GERİLEME RAPORU</h2>
              <p className="text-[10px] text-pink-400 font-mono mt-1"> SKILL & STAT ATROPHY REPORT </p>

              <div className="my-5 bg-slate-950 p-4 rounded-xl border border-slate-850 text-left max-h-60 overflow-y-auto space-y-2.5">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">Aksatılan Odak Alanları ve Kayıplar:</p>
                {decayModal.map((notice, i) => (
                  <p key={i} className="text-xs text-slate-300 border-l-2 border-pink-500 pl-2 py-0.5 leading-relaxed">
                    {notice.replace(/\*\*/g, "")}
                  </p>
                ))}
              </div>

              <p className="text-[11px] text-slate-400 mb-6 italic">
                "Gerçek güç, süreklilikten gelir. Egzersizlerini ve görevlerini aksatmayarak formunu koru!"
              </p>

              <button
                onClick={() => setDecayModal(null)}
                className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-xl text-sm cursor-pointer shadow-lg shadow-pink-500/20 transition-all"
              >
                Çalışmaya Söz Veriyorum
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}

// Custom Lucide helper components (since we don't have RefreshCw as standard import inside icon definitions)
function RefreshCwIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}
