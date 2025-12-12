
export enum JobId {
  PROFESSOR = 'PROFESSOR',
  MEDECIN = 'MEDECIN',
  PROGRAMMEUR = 'PROGRAMMEUR',
  ENTREPRENEUR = 'ENTREPRENEUR',
  INGENIEUR = 'INGENIEUR',
  AVOCAT = 'AVOCAT'
}

export enum DreamId {
  VOITURE = 'Voiture',
  MAISON = 'Maison',
  YACHT = 'Yacht',
  ENTREPRISE = 'Entreprise',
  VOYAGE_LUXE = 'Voyage de luxe'
}

export enum TrainingId {
  ONLINE = 'ONLINE',
  HIGHER_ED = 'HIGHER_ED',
  MASTER = 'MASTER',
  EXCHANGE = 'EXCHANGE',
  MBA = 'MBA'
}

export enum InvestmentId {
  ACTIONS = 'ACTIONS',
  OBLIGATIONS = 'OBLIGATIONS',
  CRYPTO = 'CRYPTO',
  IMMOBILIER = 'IMMOBILIER'
}

export interface Dream {
  id: DreamId;
  name: string;
  happinessBonus: number;
  imageUrl: string;
}

export interface Activity {
  name: string;
  cost: number;
  minHappy: number;
  maxHappy: number;
  imageUrl: string;
}

export interface TrainingTier {
  id: TrainingId;
  name: string;
  minGainPercent: number;
  maxGainPercent: number;
  imageUrl: string;
}

export interface Investment {
  id: InvestmentId;
  amount: number;
  history: { year: number; value: number }[];
}

export interface Opportunity {
  id: string;
  name: string;
  cost: number;
  minEstGain: number;
  maxEstGain: number;
  description: string;
  imageUrl: string;
}

export interface Job {
  id: JobId;
  title: string;
  salary: number;
  livingCost: number;
  insuranceCost: number;
  associatedDreams: DreamId[];
  description: string;
  imageUrl: string;
}

export interface YearlyReport {
  year: number;
  salaryIncome: number;
  totalExpenses: number; // Living + Insurance
  investmentReturn: number;
  opportunityReturn: number;
  eventImpactMoney: number;
  inflationRate: number;
  netChange: number;
  events: string[];
}

export interface PlayerState {
  job: Job | null;
  currencySymbol: string;
  currencyRate: number;
  priceMultiplier: number; // For inflation (starts at 1.0)
  balance: number;
  happiness: number;
  year: number;
  ownedDreams: DreamId[];
  insuredDreams: DreamId[]; // Track active insurances
  completedTrainings: TrainingId[];
  availableActivities: Activity[]; // The 6 activities for the current year
  investments: Record<InvestmentId, Investment>;
  currentOpportunities: Opportunity[]; // The 3 available this year
  selectedOpportunityIds: string[]; // IDs of opportunities invested in for the current year
  history: string[]; // Log of events
  isGameOver: boolean;
  gameWon: boolean;
  lastReport: YearlyReport | null; // Data for the modal
}

export interface GameEvent {
  description: string;
  moneyChange: number;
  happinessChange: number;
}
