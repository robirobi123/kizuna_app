export type Lang = 'ar' | 'en' | 'fr' | 'es' | 'ko' | 'ja' | 'zh';

export type Category =
  | 'trending'
  | 'new'
  | 'romance'
  | 'fantasy'
  | 'school'
  | 'drama'
  | 'action'
  | 'mystery'
  | 'comedy'
  | 'horror';

export type Plan = 'free' | 'plus' | 'ultra';

export type Gender = 'male' | 'female' | 'other';

export interface Character {
  id: string;
  name: string;
  hook: string;
  bio: string;
  greeting: string;
  image: string;
  gallery: string[];
  tags: string[];
  category: Category;
  creator: string;
  interactions: number;
  gender: Gender;
  genres: string[];
  custom?: boolean;
}

export interface Persona {
  id: string;
  name: string;
  desc: string;
}

export interface Message {
  id: string;
  role: 'user' | 'ai';
  text: string;
  at: number;
  pinned?: boolean;
  variants?: string[];
  variantIdx?: number;
}

export interface Chat {
  id: string;
  charId: string;
  personaId: string | null;
  messages: Message[];
  updatedAt: number;
}

export interface Tx {
  id: string;
  type: 'topup' | 'bonus' | 'plan' | 'model' | 'ad' | 'chat';
  label: string;
  amount: number;
  at: number;
}

export interface ModelDef {
  id: string;
  name: string;
  premium: boolean;
  cost: number;
  minPlan?: Plan;
}

export interface AppState {
  lang: Lang;
  gems: number;
  plan: Plan;
  characters: Character[];
  personas: Persona[];
  chats: Chat[];
  msgCount: number;
  transactions: Tx[];
  firstBuys: string[];
  follows: string[];
  bookmarks: string[];
  genderFilter: 'all' | 'male' | 'female';
  interests: string[];
}
