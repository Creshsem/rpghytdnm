export interface Stats {
  strength: number;     // Güç
  endurance: number;    // Dayanıklılık
  intelligence: number; // Zeka
  focus: number;        // Odak
  charisma: number;     // Karizma
  creativity: number;   // Yaratıcılık
  finance: number;      // Finans
}

export interface Category {
  id: string;
  name: string;
  icon: string; // Lucide icon name
  description: string;
  primaryStat: keyof Stats;
  level?: number;      // Category level (default 1, max 10)
  xp?: number;         // Accumulated XP for category
  lastActivityAt?: string; // Last activity date (YYYY-MM-DD)
}

export interface ActivityLog {
  id: string;
  date: string; // ISO date string YYYY-MM-DD
  time: string; // HH:MM
  category: string; // Category ID or Name
  description: string;
  duration: number; // in minutes
  statGains: Partial<Stats>;
  xpEarned: number;
  goldEarned: number;
  aiNote?: string; // AI generated comment
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  category: string;
  primaryStat: keyof Stats;
  type: "daily" | "weekly" | "monthly";
  difficulty: "easy" | "medium" | "hard";
  xpReward: number;
  goldReward: number;
  completed: boolean;
  completedAt?: string;
  isAiGenerated?: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  type: "weekly" | "monthly";
  targetValue: number; // e.g. "4 times", "300 minutes"
  currentValue: number;
  unit: string; // e.g. "kere", "dakika", "kg"
  deadline: string; // YYYY-MM-DD
  completed: boolean;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  cost: number; // Gold cost
  purchasedCount: number;
  isCustom?: boolean;
}

export interface HealthEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weight: number; // kg
  waterIntake: number; // liters
  sleepDuration: number; // hours
  energyLevel: number; // 1-10
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  xpReward: number;
}

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  gold: number;
  streak: number;
  lastActiveDate?: string; // YYYY-MM-DD
  height?: number; // in cm (for BMI calculation)
  lastDecayCheckDate?: string; // YYYY-MM-DD of the last applied inactivity decay check
  decayNotifications?: string[]; // Log of decay notices to display to the user
}

export interface RPGState {
  profile: UserProfile;
  stats: Stats;
  categories: Category[];
  activities: ActivityLog[];
  quests: Quest[];
  goals: Goal[];
  rewards: Reward[];
  health: HealthEntry[];
  achievements: Achievement[];
  aiRecommendations?: {
    date: string;
    content: string;
    quests?: Quest[];
    isOffline?: boolean;
  };
  customGeminiApiKey?: string;
}
