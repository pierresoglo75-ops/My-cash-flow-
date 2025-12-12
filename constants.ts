
import { Dream, DreamId, Job, JobId, Activity, TrainingTier, TrainingId, InvestmentId, Opportunity } from './types';

export const CURRENCIES = [
  { code: 'USD', symbol: '$', rate: 1.0 },
  { code: 'EUR', symbol: '€', rate: 0.95 },
  { code: 'CFA', symbol: '₣', rate: 625 },
  { code: 'GBP', symbol: '£', rate: 0.82 },
  { code: 'JPY', symbol: '¥', rate: 142 },
  { code: 'CAD', symbol: 'C$', rate: 1.35 },
  { code: 'NGN', symbol: '₦', rate: 1666 },
];

export const DREAMS: Record<DreamId, Dream> = {
  [DreamId.VOITURE]: { id: DreamId.VOITURE, name: 'Voiture de Sport', happinessBonus: 5, imageUrl: 'https://images.unsplash.com/photo-1503376763036-066120622c74?auto=format&fit=crop&q=80&w=400' },
  [DreamId.MAISON]: { id: DreamId.MAISON, name: 'Belle Maison', happinessBonus: 10, imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=400' },
  [DreamId.YACHT]: { id: DreamId.YACHT, name: 'Yacht Privé', happinessBonus: 15, imageUrl: 'https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&q=80&w=400' },
  [DreamId.ENTREPRISE]: { id: DreamId.ENTREPRISE, name: 'Propre Entreprise', happinessBonus: 20, imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=400' },
  [DreamId.VOYAGE_LUXE]: { id: DreamId.VOYAGE_LUXE, name: 'Voyage de Luxe', happinessBonus: 7, imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=400' },
};

export const DREAM_COSTS: Record<JobId, Record<DreamId, number>> = {
  [JobId.PROFESSOR]: {
    [DreamId.VOITURE]: 5000,
    [DreamId.MAISON]: 30000,
    [DreamId.YACHT]: 40000,
    [DreamId.ENTREPRISE]: 50000,
    [DreamId.VOYAGE_LUXE]: 10000,
  },
  [JobId.MEDECIN]: {
    [DreamId.VOITURE]: 15000,
    [DreamId.MAISON]: 45000,
    [DreamId.YACHT]: 60000,
    [DreamId.ENTREPRISE]: 60000,
    [DreamId.VOYAGE_LUXE]: 20000,
  },
  [JobId.PROGRAMMEUR]: {
    [DreamId.VOITURE]: 25000,
    [DreamId.MAISON]: 50000,
    [DreamId.YACHT]: 80000,
    [DreamId.ENTREPRISE]: 75000,
    [DreamId.VOYAGE_LUXE]: 25000,
  },
  [JobId.ENTREPRENEUR]: {
    [DreamId.VOITURE]: 20000,
    [DreamId.MAISON]: 45000,
    [DreamId.YACHT]: 70000,
    [DreamId.ENTREPRISE]: 80000,
    [DreamId.VOYAGE_LUXE]: 20000,
  },
  [JobId.INGENIEUR]: {
    [DreamId.VOITURE]: 18000,
    [DreamId.MAISON]: 40000,
    [DreamId.YACHT]: 65000,
    [DreamId.ENTREPRISE]: 65000,
    [DreamId.VOYAGE_LUXE]: 18000,
  },
  [JobId.AVOCAT]: {
    [DreamId.VOITURE]: 20000,
    [DreamId.MAISON]: 48000,
    [DreamId.YACHT]: 70000,
    [DreamId.ENTREPRISE]: 70000,
    [DreamId.VOYAGE_LUXE]: 22000,
  },
};

export const INSURANCE_RATES: Record<DreamId, number> = {
  [DreamId.VOITURE]: 0.02,
  [DreamId.MAISON]: 0.03,
  [DreamId.YACHT]: 0.05,
  [DreamId.ENTREPRISE]: 0.04,
  [DreamId.VOYAGE_LUXE]: 0.01,
};

export const INVESTMENT_DEFS = {
  [InvestmentId.ACTIONS]: {
    name: 'Actions',
    desc: 'Rendement aléatoire (-30% à +20%)',
    min: 0,
    risk: 'Moyen',
  },
  [InvestmentId.OBLIGATIONS]: {
    name: 'Obligations',
    desc: 'Rendement fixe +13%',
    min: 1000,
    risk: 'Faible',
  },
  [InvestmentId.CRYPTO]: {
    name: 'Crypto',
    desc: 'Très volatile (-50% à +70%)',
    min: 0,
    risk: 'Élevé',
  },
  [InvestmentId.IMMOBILIER]: {
    name: 'Immobilier',
    desc: 'Rendement fixe +10%',
    min: 30000,
    risk: 'Faible',
  },
};

export const OPPORTUNITIES: Opportunity[] = [
  { id: 'op1', name: 'Brocante Pro', cost: 1000, minEstGain: 5, maxEstGain: 25, description: "Achat et revente d'objets rares avec un œil avisé.", imageUrl: 'https://images.unsplash.com/photo-1550965383-a496f8623631?auto=format&fit=crop&q=80&w=400' },
  { id: 'op2', name: 'Colonie Éducative', cost: 2500, minEstGain: 5, maxEstGain: 15, description: "Organisation de colonies de vacances éducatives pour enfants.", imageUrl: 'https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&q=80&w=400' },
  { id: 'op3', name: 'Espace VR', cost: 8000, minEstGain: 10, maxEstGain: 30, description: "Lancement d'un espace de divertissement en réalité virtuelle.", imageUrl: 'https://images.unsplash.com/photo-1622979135225-d2ba269fb1bd?auto=format&fit=crop&q=80&w=400' },
  { id: 'op4', name: 'Édition E-book', cost: 500, minEstGain: 2, maxEstGain: 40, description: "Création et vente de livres numériques sur des niches.", imageUrl: 'https://images.unsplash.com/photo-1555518047-75e47858c0a8?auto=format&fit=crop&q=80&w=400' },
  { id: 'op5', name: 'Coaching en ligne', cost: 800, minEstGain: 10, maxEstGain: 25, description: "Séances de coaching personnalisées à distance.", imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400' },
  { id: 'op6', name: 'Boutique Artisanale', cost: 2000, minEstGain: 5, maxEstGain: 20, description: "Commerce de produits faits main.", imageUrl: 'https://images.unsplash.com/photo-1459257831348-f0cdd359235f?auto=format&fit=crop&q=80&w=400' },
  { id: 'op7', name: 'Chaîne Vidéo', cost: 1500, minEstGain: 3, maxEstGain: 25, description: "Monétisation de contenu vidéo créatif.", imageUrl: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=400' },
  { id: 'op8', name: 'Studio Photo', cost: 3000, minEstGain: 5, maxEstGain: 20, description: "Services de photographie professionnelle pour événements.", imageUrl: 'https://images.unsplash.com/photo-1452587925148-ce544e77e70d?auto=format&fit=crop&q=80&w=400' },
  { id: 'op9', name: 'Freelance Design', cost: 1000, minEstGain: 10, maxEstGain: 30, description: "Vente de compétences graphiques en indépendant.", imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799312c923?auto=format&fit=crop&q=80&w=400' },
  { id: 'op10', name: 'Micro-Ferme Bio', cost: 4000, minEstGain: 5, maxEstGain: 18, description: "Culture et vente locale de produits bio.", imageUrl: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=400' },
  { id: 'op11', name: 'Startup App', cost: 10000, minEstGain: -10, maxEstGain: 50, description: "Développement d'une app résolvant un problème spécifique.", imageUrl: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&q=80&w=400' },
  { id: 'op12', name: 'Boutique Mode', cost: 6000, minEstGain: 5, maxEstGain: 25, description: "Boutique de vêtements tendance.", imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400' },
  { id: 'op13', name: 'E-commerce', cost: 1000, minEstGain: 2, maxEstGain: 15, description: "Vente de produits sans stock (Intermédiaire).", imageUrl: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&q=80&w=400' },
  { id: 'op14', name: 'Influenceur', cost: 500, minEstGain: 0, maxEstGain: 40, description: "Création de contenu viral court.", imageUrl: 'https://images.unsplash.com/photo-1516251193000-18e65b60dd61?auto=format&fit=crop&q=80&w=400' },
  { id: 'op15', name: 'Blog de Niche', cost: 300, minEstGain: 0, maxEstGain: 20, description: "Rédaction d'articles monétisés par la pub.", imageUrl: 'https://images.unsplash.com/photo-1499750310159-52f0f837ce62?auto=format&fit=crop&q=80&w=400' },
  { id: 'op16', name: 'Collection NFT', cost: 2000, minEstGain: -20, maxEstGain: 60, description: "Création et vente d'œuvres numériques tokenisées.", imageUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=400' },
  { id: 'op17', name: 'Vente Potager', cost: 200, minEstGain: 5, maxEstGain: 15, description: "Vente de surplus de légumes cultivés maison.", imageUrl: 'https://images.unsplash.com/photo-1592419044706-39796d40f98c?auto=format&fit=crop&q=80&w=400' },
  { id: 'op18', name: 'Location Auto', cost: 2000, minEstGain: 8, maxEstGain: 20, description: "Mise en location courte durée de véhicule.", imageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=400' },
  { id: 'op19', name: 'Food Truck', cost: 12000, minEstGain: 5, maxEstGain: 25, description: "Point de vente alimentaire mobile.", imageUrl: 'https://images.unsplash.com/photo-1565123409695-7b5ef63a2efb?auto=format&fit=crop&q=80&w=400' },
  { id: 'op20', name: 'Atelier Parfums', cost: 3500, minEstGain: 10, maxEstGain: 30, description: "Création et commercialisation de fragrances artisanales.", imageUrl: 'https://images.unsplash.com/photo-1616086774627-2b36c646320c?auto=format&fit=crop&q=80&w=400' },
  { id: 'op21', name: 'Bougies Déco', cost: 800, minEstGain: 10, maxEstGain: 25, description: "Fabrication et vente de bougies parfumées.", imageUrl: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&q=80&w=400' },
  { id: 'op22', name: 'Bar à Jus', cost: 5000, minEstGain: 5, maxEstGain: 20, description: "Vente de boissons santé fraîches.", imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&q=80&w=400' },
  { id: 'op23', name: 'Studio Musique', cost: 9000, minEstGain: 5, maxEstGain: 22, description: "Espace d'enregistrement pour artistes.", imageUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=400' },
  { id: 'op24', name: 'Prod Vidéo Corp', cost: 4000, minEstGain: 10, maxEstGain: 30, description: "Création vidéo pour entreprises.", imageUrl: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&q=80&w=400' },
  { id: 'op25', name: 'Tutorat', cost: 200, minEstGain: 15, maxEstGain: 40, description: "Leçons particulières dans vos domaines d'expertise.", imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&q=80&w=400' },
  { id: 'op26', name: 'Rig Minage', cost: 3000, minEstGain: -10, maxEstGain: 40, description: "Matériel informatique pour miner des cryptomonnaies.", imageUrl: 'https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&q=80&w=400' },
  { id: 'op27', name: 'Parking Locatif', cost: 20000, minEstGain: 4, maxEstGain: 8, description: "Achat et location d'une place de stationnement.", imageUrl: 'https://images.unsplash.com/photo-1470224114654-ee4732960565?auto=format&fit=crop&q=80&w=400' },
  { id: 'op28', name: 'Bouquinerie', cost: 600, minEstGain: 5, maxEstGain: 15, description: "Achat et revente d'ouvrages usagés.", imageUrl: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?auto=format&fit=crop&q=80&w=400' },
  { id: 'op29', name: 'Couture Service', cost: 1200, minEstGain: 8, maxEstGain: 20, description: "Services de retouche et création textile.", imageUrl: 'https://images.unsplash.com/photo-1528578577235-b963df6db908?auto=format&fit=crop&q=80&w=400' },
  { id: 'op30', name: 'Agence Marketing', cost: 1500, minEstGain: 10, maxEstGain: 35, description: "Services marketing pour petites entreprises.", imageUrl: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=400' },
];

export const ACTIVITIES: Activity[] = [
  { name: 'Sortie au cinéma', cost: 200, minHappy: 2, maxHappy: 4, imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=400' },
  { name: 'Dîner romantique', cost: 400, minHappy: 3, maxHappy: 6, imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&q=80&w=400' },
  { name: 'Voyage d’un week-end', cost: 1200, minHappy: 5, maxHappy: 8, imageUrl: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=400' },
  { name: 'Lecture spirituelle', cost: 100, minHappy: 1, maxHappy: 3, imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400' },
  { name: 'Journée spa', cost: 500, minHappy: 2, maxHappy: 5, imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&q=80&w=400' },
  { name: 'Activité caritative', cost: 300, minHappy: 3, maxHappy: 6, imageUrl: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&q=80&w=400' },
  { name: 'Loisir nature actif', cost: 100, minHappy: 2, maxHappy: 3, imageUrl: 'https://images.unsplash.com/photo-1501555088652-021faa106b9b?auto=format&fit=crop&q=80&w=400' },
  { name: 'Séminaire personnel', cost: 800, minHappy: 4, maxHappy: 7, imageUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&q=80&w=400' },
  { name: 'Club de sport', cost: 250, minHappy: 2, maxHappy: 4, imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=400' },
  { name: 'Cours de musique', cost: 400, minHappy: 3, maxHappy: 5, imageUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&q=80&w=400' },
  { name: 'Soirée entre amis', cost: 300, minHappy: 2, maxHappy: 4, imageUrl: 'https://images.unsplash.com/photo-1519671482538-5810a2d70a0a?auto=format&fit=crop&q=80&w=400' },
  { name: 'Cours de danse', cost: 350, minHappy: 2, maxHappy: 5, imageUrl: 'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&q=80&w=400' },
  { name: 'Journée plage', cost: 600, minHappy: 3, maxHappy: 6, imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400' },
  { name: 'Retraite spirituelle', cost: 900, minHappy: 4, maxHappy: 8, imageUrl: 'https://images.unsplash.com/photo-1606092195730-5d7b9af1ef4d?auto=format&fit=crop&q=80&w=400' },
  { name: 'Week-end sans technologie', cost: 150, minHappy: 2, maxHappy: 5, imageUrl: 'https://images.unsplash.com/photo-1444858291040-58f756a3bdd6?auto=format&fit=crop&q=80&w=400' },
];

export const TRAINING_TIERS: TrainingTier[] = [
  { 
    id: TrainingId.ONLINE, 
    name: 'Cours en ligne', 
    minGainPercent: 6, 
    maxGainPercent: 12, 
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    id: TrainingId.HIGHER_ED, 
    name: 'Enseignement Supérieur', 
    minGainPercent: 13, 
    maxGainPercent: 18, 
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    id: TrainingId.MASTER, 
    name: 'Maîtrise', 
    minGainPercent: 19, 
    maxGainPercent: 27, 
    imageUrl: 'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    id: TrainingId.EXCHANGE, 
    name: 'Échange d’expériences', 
    minGainPercent: 25, 
    maxGainPercent: 33, 
    imageUrl: 'https://images.unsplash.com/photo-1511632765486-a01980968a0c?auto=format&fit=crop&q=80&w=400' 
  },
  { 
    id: TrainingId.MBA, 
    name: 'MBA / Doctorat', 
    minGainPercent: 30, 
    maxGainPercent: 45, 
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=400' 
  },
];

export const TRAINING_COSTS: Record<JobId, Record<TrainingId, number>> = {
  [JobId.PROFESSOR]: {
    [TrainingId.ONLINE]: 2000,
    [TrainingId.HIGHER_ED]: 3500,
    [TrainingId.MASTER]: 5000,
    [TrainingId.EXCHANGE]: 8000,
    [TrainingId.MBA]: 13000,
  },
  [JobId.MEDECIN]: {
    [TrainingId.ONLINE]: 6000,
    [TrainingId.HIGHER_ED]: 9000,
    [TrainingId.MASTER]: 14000,
    [TrainingId.EXCHANGE]: 21000,
    [TrainingId.MBA]: 30000,
  },
  [JobId.PROGRAMMEUR]: {
    [TrainingId.ONLINE]: 8000,
    [TrainingId.HIGHER_ED]: 11000,
    [TrainingId.MASTER]: 15000,
    [TrainingId.EXCHANGE]: 25000,
    [TrainingId.MBA]: 30000,
  },
  [JobId.ENTREPRENEUR]: {
    [TrainingId.ONLINE]: 5000,
    [TrainingId.HIGHER_ED]: 7000,
    [TrainingId.MASTER]: 10000,
    [TrainingId.EXCHANGE]: 15000,
    [TrainingId.MBA]: 25000,
  },
  [JobId.INGENIEUR]: {
    [TrainingId.ONLINE]: 5000,
    [TrainingId.HIGHER_ED]: 7000,
    [TrainingId.MASTER]: 10000,
    [TrainingId.EXCHANGE]: 14000,
    [TrainingId.MBA]: 20000,
  },
  [JobId.AVOCAT]: {
    [TrainingId.ONLINE]: 6000,
    [TrainingId.HIGHER_ED]: 10000,
    [TrainingId.MASTER]: 16000,
    [TrainingId.EXCHANGE]: 24000,
    [TrainingId.MBA]: 35000,
  },
};

export const JOBS: Job[] = [
  {
    id: JobId.PROFESSOR,
    title: 'Professeur',
    salary: 7000,
    livingCost: 2500,
    insuranceCost: 100,
    associatedDreams: [DreamId.VOITURE],
    description: "Un métier stable avec des objectifs modestes mais réalisables.",
    imageUrl: "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: JobId.MEDECIN,
    title: 'Médecin',
    salary: 14000,
    livingCost: 7000,
    insuranceCost: 200,
    associatedDreams: [DreamId.MAISON, DreamId.VOITURE],
    description: "Des revenus élevés, mais un niveau de vie exigeant.",
    imageUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: JobId.PROGRAMMEUR,
    title: 'Programmeur',
    salary: 22000,
    livingCost: 14000,
    insuranceCost: 300,
    associatedDreams: [DreamId.MAISON, DreamId.VOITURE, DreamId.YACHT],
    description: "Gros salaire, grosses dépenses, grands rêves.",
    imageUrl: "https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: JobId.ENTREPRENEUR,
    title: 'Entrepreneur',
    salary: 18000,
    livingCost: 9000,
    insuranceCost: 250,
    associatedDreams: [DreamId.ENTREPRISE, DreamId.MAISON],
    description: "L'équilibre entre le risque et la réussite.",
    imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: JobId.INGENIEUR,
    title: 'Ingénieur',
    salary: 16000,
    livingCost: 8000,
    insuranceCost: 200,
    associatedDreams: [DreamId.MAISON, DreamId.VOYAGE_LUXE],
    description: "Une carrière technique permettant un bon confort de vie.",
    imageUrl: "https://images.unsplash.com/photo-1581092921461-eab62e97a780?auto=format&fit=crop&q=80&w=600"
  },
  {
    id: JobId.AVOCAT,
    title: 'Avocat',
    salary: 20000,
    livingCost: 11000,
    insuranceCost: 400,
    associatedDreams: [DreamId.MAISON, DreamId.VOITURE, DreamId.VOYAGE_LUXE],
    description: "Une carrière prestigieuse qui demande beaucoup d'entretien.",
    imageUrl: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&q=80&w=600"
  }
];

export const INITIAL_HAPPINESS = 70;
