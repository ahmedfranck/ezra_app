import { ActionTemplate } from "../types";

export interface ActionCategory {
  category: string;
  actions: ActionTemplate[];
}

export const ACTION_CATEGORIES: ActionCategory[] = [
  {
    category: "🙏 Spirituel",
    actions: [
      { name: "Lire sa Bible", icon: "📖", category: "Spirituel" },
      { name: "Prier 10 min", icon: "🙏", category: "Spirituel" },
      { name: "Mediter", icon: "🕊️", category: "Spirituel" },
      { name: "Lire le Coran", icon: "🕌", category: "Spirituel" },
      { name: "Journaler sa gratitude", icon: "📝", category: "Spirituel" },
      { name: "Lire un verset du jour", icon: "✨", category: "Spirituel" }
    ]
  },
  {
    category: "🏃 Sport & Sante",
    actions: [
      { name: "Faire du velo", icon: "🚴", category: "Sport & Sante" },
      { name: "Courir/marcher 30 min", icon: "🏃", category: "Sport & Sante" },
      { name: "10 000 pas/jour", icon: "👣", category: "Sport & Sante" },
      { name: "Faire des pompes", icon: "💪", category: "Sport & Sante" },
      { name: "Yoga", icon: "🧘", category: "Sport & Sante" },
      { name: "Boire 2L d'eau", icon: "💧", category: "Sport & Sante" },
      { name: "Pas de sucre", icon: "🚫", category: "Sport & Sante" }
    ]
  },
  {
    category: "📚 Developpement",
    actions: [
      { name: "Lire 20 pages", icon: "📚", category: "Developpement" },
      { name: "Apprendre une langue (15 min)", icon: "🌍", category: "Developpement" },
      { name: "Coder 1h", icon: "💻", category: "Developpement" },
      { name: "Ecouter un podcast educatif", icon: "🎧", category: "Developpement" },
      { name: "Journaler", icon: "📔", category: "Developpement" }
    ]
  },
  {
    category: "😴 Bien-etre",
    actions: [
      { name: "Se coucher avant minuit", icon: "🛌", category: "Bien-etre" },
      { name: "Pas d'ecran 1h avant le lit", icon: "📵", category: "Bien-etre" },
      { name: "Meditation du matin", icon: "🌅", category: "Bien-etre" },
      { name: "Douche froide", icon: "🧊", category: "Bien-etre" }
    ]
  },
  {
    category: "💼 Productivite",
    actions: [
      { name: "Planifier sa journee", icon: "🗓️", category: "Productivite" },
      { name: "Inbox zero", icon: "📥", category: "Productivite" },
      { name: "1 tache profonde par jour", icon: "🎯", category: "Productivite" },
      { name: "Ne pas procrastiner", icon: "⏱️", category: "Productivite" }
    ]
  },
  {
    category: "🍽️ Alimentation",
    actions: [
      { name: "Manger sain", icon: "🥗", category: "Alimentation" },
      { name: "Pas de fast-food", icon: "🚫", category: "Alimentation" },
      { name: "Cuisiner a la maison", icon: "🍳", category: "Alimentation" },
      { name: "Jeune intermittent", icon: "⏳", category: "Alimentation" }
    ]
  }
];

export const FLAT_ACTIONS = ACTION_CATEGORIES.flatMap((section) => section.actions);

export const CUSTOM_EMOJIS = [
  "🔥",
  "✅",
  "💪",
  "📖",
  "🙏",
  "🧘",
  "🚴",
  "🏃",
  "💧",
  "🥗",
  "🎯",
  "💻",
  "📚",
  "📝",
  "🌅",
  "🛌",
  "📵",
  "🍎",
  "🌱",
  "🕊️",
  "🧠",
  "🎧",
  "✨",
  "👣",
  "🏋️",
  "📔",
  "🚫",
  "🍵",
  "⏱️",
  "🌟"
];
