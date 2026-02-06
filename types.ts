
export enum PersonaType {
  HYPE_MAN = 'HYPE_MAN',
  SHARK = 'SHARK'
}

export enum BudgetLevel {
  LEAN = 'LEAN',
  AGGRESSIVE = 'AGGRESSIVE'
}

export enum TargetRegion {
  US = 'United States',
  EU = 'European Union',
  SEA = 'Southeast Asia'
}

export interface BudgetCategory {
  category: string;
  amount: string;
  description: string;
}

export interface Competitor {
  name: string;
  advantage: string;
  link: string;
}

export interface GlobalFeedback {
  marketFit: string;
  regionalChallenges: string[];
  localBudget: string;
  localCurrency: string;
  regionalSchemes: string[];
  translatedSlogans: string[];
}

export interface Milestone {
  timeline: string;
  task: string;
  successMetric: string;
}

export interface FeedbackResponse {
  visionStatement: string;
  analysis: string;
  slogans: string[];
  budgetBreakdown: BudgetCategory[];
  totalEstimatedBudget: string;
  governmentSchemes: string[];
  milestones: Milestone[];
  competitors?: Competitor[];
  refinedIdea?: string;
  sources?: { uri: string; title: string }[];
  globalFeedback?: Record<string, GlobalFeedback>;
  visuals?: {
    landingPage: string;
    logo: string;
    actionShot: string;
  };
}

export interface User {
  name: string;
  email: string;
  lastLogin?: string;
}

export interface AppState {
  user: User | null;
  persona: PersonaType;
  budgetLevel: BudgetLevel;
  pitch: string;
  isLoading: boolean;
  isImproving: boolean;
  isGoingGlobal: boolean;
  isVisualizing: boolean;
  feedback: FeedbackResponse | null;
  error: string | null;
}
