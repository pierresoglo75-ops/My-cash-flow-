import React, { useState, useEffect } from 'react';
import { PlayerState, Job, Activity, InvestmentId, Opportunity } from './types';
import { JOBS, CURRENCIES, INITIAL_HAPPINESS, ACTIVITIES, OPPORTUNITIES } from './constants';
import JobCard from './components/JobCard';
import Dashboard from './components/Dashboard';
import AuthScreen from './components/AuthScreen';
import { auth } from './services/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { Wallet, Globe2, ChevronRight, LogOut, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
      await signOut(auth);
      restartGame();
  };

  // Helper to get 6 random activities
  const getRandomActivities = (): Activity[] => {
    const shuffled = [...ACTIVITIES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 6);
  };

  // Helper to get 3 random opportunities
  const getRandomOpportunities = (): Opportunity[] => {
    const shuffled = [...OPPORTUNITIES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 3);
  };

  const initialInvestments = {
    [InvestmentId.ACTIONS]: { id: InvestmentId.ACTIONS, amount: 0, history: [] },
    [InvestmentId.OBLIGATIONS]: { id: InvestmentId.OBLIGATIONS, amount: 0, history: [] },
    [InvestmentId.CRYPTO]: { id: InvestmentId.CRYPTO, amount: 0, history: [] },
    [InvestmentId.IMMOBILIER]: { id: InvestmentId.IMMOBILIER, amount: 0, history: [] },
  };

  const [gameState, setGameState] = useState<PlayerState>({
    job: null,
    currencySymbol: '$',
    currencyRate: 1.0,
    priceMultiplier: 1.0,
    balance: 0,
    happiness: INITIAL_HAPPINESS,
    year: 1,
    ownedDreams: [],
    insuredDreams: [],
    completedTrainings: [],
    availableActivities: [],
    investments: initialInvestments,
    currentOpportunities: [],
    selectedOpportunityIds: [],
    history: ["Début de votre carrière !"],
    isGameOver: false,
    gameWon: false,
    lastReport: null
  });

  const startGame = () => {
    if (selectedJob) {
      // Create a "scaled" job for the player's state
      const rate = selectedCurrency.rate;
      const scaledJob: Job = {
        ...selectedJob,
        salary: Math.round(selectedJob.salary * rate),
        livingCost: Math.round(selectedJob.livingCost * rate),
        insuranceCost: Math.round(selectedJob.insuranceCost * rate),
      };

      setGameState({
        ...gameState,
        job: scaledJob,
        currencySymbol: selectedCurrency.symbol,
        currencyRate: rate,
        priceMultiplier: 1.0,
        balance: 0, 
        happiness: INITIAL_HAPPINESS,
        year: 1,
        ownedDreams: [],
        insuredDreams: [],
        completedTrainings: [],
        availableActivities: getRandomActivities(),
        currentOpportunities: getRandomOpportunities(),
        investments: initialInvestments,
        selectedOpportunityIds: [],
        history: [`Carrière débutée en tant que ${selectedJob.title}. Bonheur initial: ${INITIAL_HAPPINESS}.`],
        isGameOver: false,
        gameWon: false,
        lastReport: null
      });
      setStarted(true);
    }
  };

  const restartGame = () => {
    setStarted(false);
    setSelectedJob(null);
    setGameState({
        job: null,
        currencySymbol: '$',
        currencyRate: 1.0,
        priceMultiplier: 1.0,
        balance: 0,
        happiness: INITIAL_HAPPINESS,
        year: 1,
        ownedDreams: [],
        insuredDreams: [],
        completedTrainings: [],
        availableActivities: [],
        investments: initialInvestments,
        currentOpportunities: [],
        selectedOpportunityIds: [],
        history: [],
        isGameOver: false,
        gameWon: false,
        lastReport: null
    });
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-black">
        <Loader2 className="animate-spin text-[#d4af37]" size={48} />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (started) {
    return (
        <div className="relative">
             <button 
                onClick={handleLogout}
                className="fixed top-4 right-4 z-50 flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-xs font-bold text-slate-400 hover:text-white border border-slate-700 hover:border-red-500 backdrop-blur"
             >
                <LogOut size={14} /> Déconnexion
             </button>
             <Dashboard state={gameState} onUpdateState={setGameState} onRestart={restartGame} />
        </div>
    );
  }

  return (
    <div className="min-h-screen bg-black px-4 py-8 md:py-12 text-slate-100 relative">
        <button 
            onClick={handleLogout}
            className="absolute top-4 right-4 z-50 flex items-center gap-2 rounded-full bg-slate-900/80 px-4 py-2 text-xs font-bold text-slate-400 hover:text-white border border-slate-700 hover:border-red-500"
        >
            <LogOut size={14} /> Déconnexion
        </button>

      <div className="mx-auto max-w-6xl">
        <header className="mb-12 text-center">
          <h1 className="mb-4 text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] via-white to-[#d4af37] animate-gradient-x">
            MY CASH FLOW
          </h1>
          <p className="text-lg text-slate-400 font-light max-w-2xl mx-auto">
            Bienvenue, <span className="text-[#d4af37] font-bold">{user.displayName || user.email}</span>. Maîtrisez votre destin financier.
          </p>
        </header>

        {/* Currency Selection */}
        <section className="mb-12 rounded-3xl bg-[#0a0f2c] border border-slate-800 p-8 shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
              <Globe2 size={120} />
           </div>
           <div className="relative z-10">
               <div className="mb-6 flex items-center gap-3 text-2xl font-bold text-[#d4af37]">
                 <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#d4af37] text-[#0a0f2c] text-sm">1</span> 
                 Choisissez votre Devise
               </div>
               <div className="flex flex-wrap gap-4">
                 {CURRENCIES.map((curr) => (
                   <button
                     key={curr.code}
                     onClick={() => setSelectedCurrency(curr)}
                     className={`flex items-center gap-3 rounded-xl px-6 py-4 font-semibold transition-all duration-300 border
                       ${selectedCurrency.code === curr.code 
                         ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_20px_rgba(212,175,55,0.3)] scale-105' 
                         : 'bg-slate-900/50 text-slate-400 border-slate-700 hover:border-[#d4af37]/50 hover:text-white'}
                     `}
                   >
                     <span className="text-xl font-bold">{curr.symbol}</span> 
                     <span className="text-sm tracking-wide">{curr.code}</span>
                   </button>
                 ))}
               </div>
           </div>
        </section>

        {/* Job Selection */}
        <section className="mb-24">
           <div className="mb-8 flex items-center gap-3 text-2xl font-bold text-[#d4af37]">
             <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#d4af37] text-[#0a0f2c] text-sm">2</span>
             Choisissez votre Carrière
           </div>
           
           <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
             {JOBS.map((job) => (
               <JobCard 
                  key={job.id} 
                  job={job} 
                  selected={selectedJob?.id === job.id} 
                  onSelect={setSelectedJob}
                  currencySymbol={selectedCurrency.symbol}
                  currencyRate={selectedCurrency.rate}
               />
             ))}
           </div>
        </section>

        {/* Start Button */}
        <div className="fixed bottom-0 left-0 w-full border-t border-slate-800 bg-[#0a0f2c]/95 backdrop-blur-md p-6 text-center md:static md:w-auto md:border-none md:bg-transparent md:p-0 flex justify-center z-50">
          <button
            onClick={startGame}
            disabled={!selectedJob}
            className={`
              group relative inline-flex items-center justify-center gap-4 overflow-hidden rounded-full px-16 py-5 text-xl font-bold text-[#0a0f2c] transition-all duration-500
              ${selectedJob 
                ? 'bg-gradient-to-r from-[#d4af37] via-[#fceabb] to-[#d4af37] shadow-[0_0_40px_rgba(212,175,55,0.4)] hover:scale-105 hover:shadow-[0_0_60px_rgba(212,175,55,0.6)]' 
                : 'cursor-not-allowed bg-slate-800 text-slate-500 opacity-50'}
            `}
          >
            <span className="relative z-10">{selectedJob ? 'COMMENCER L\'AVENTURE' : 'SÉLECTIONNEZ UN EMPLOI'}</span>
            <ChevronRight className={`relative z-10 transition-transform duration-300 ${selectedJob ? 'group-hover:translate-x-1' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default App;