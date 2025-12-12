import React, { useState } from 'react';
import { PlayerState, DreamId, GameEvent, Activity, TrainingId, InvestmentId, Opportunity, YearlyReport } from '../types';
import { DREAMS, ACTIVITIES, TRAINING_COSTS, TRAINING_TIERS, DREAM_COSTS, INSURANCE_RATES, INVESTMENT_DEFS, OPPORTUNITIES } from '../constants';
import { generateYearlyEvent } from '../services/geminiService';
import { Heart, Coins, Calendar, ArrowRight, CheckCircle2, AlertTriangle, Trophy, ShoppingBag, Loader2, RotateCcw, Brain, GraduationCap, Smile, ShieldCheck, X, TrendingUp, Briefcase, FileText, Wallet, PieChart as PieChartIcon, Sparkles, School } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface DashboardProps {
  state: PlayerState;
  onUpdateState: (newState: PlayerState) => void;
  onRestart: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ state, onUpdateState, onRestart }) => {
  const [loading, setLoading] = useState(false);
  const [lastEvent, setLastEvent] = useState<GameEvent | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  
  // Navigation State
  const [activeTab, setActiveTab] = useState<'finance' | 'invest' | 'budget'>('finance');
  const [financeSubTab, setFinanceSubTab] = useState<'lifestyle' | 'career'>('lifestyle');
  
  // Local state for investment inputs
  const [investInputs, setInvestInputs] = useState<Record<string, string>>({});

  const availableDreams = state.job?.associatedDreams.map(id => DREAMS[id]) || [];

  // Helper to calculate inflated costs
  const getCost = (baseCost: number) => {
    return Math.round(baseCost * state.currencyRate * state.priceMultiplier);
  };
  
  const initiateNextYear = async () => {
    if (!state.job) return;
    setLoading(true);

    // 1. Calculate Inflation (4% to 15%)
    const inflationRate = (Math.random() * 0.11) + 0.04;
    const nextPriceMultiplier = state.priceMultiplier * (1 + inflationRate);

    // 2. Calculate Financials (Salary vs Expenses)
    const salary = state.job.salary;
    const livingCost = state.job.livingCost; // Paid at current rate
    const healthInsurance = state.job.insuranceCost; // Paid at current rate
    
    let assetInsuranceCost = 0;
    state.insuredDreams.forEach(dreamId => {
       if (state.job) {
          const dreamCost = DREAM_COSTS[state.job.id][dreamId];
          const rate = INSURANCE_RATES[dreamId];
          const yearlyCost = Math.round(dreamCost * rate * state.currencyRate * state.priceMultiplier);
          assetInsuranceCost += yearlyCost;
       }
    });

    const totalFixedExpenses = livingCost + healthInsurance + assetInsuranceCost;

    // 3. Process Long-term Investments
    const nextInvestments = { ...state.investments };
    const investmentHistoryLog: string[] = [];
    let totalInvestmentGain = 0;

    (Object.keys(nextInvestments) as InvestmentId[]).forEach(id => {
      const inv = nextInvestments[id];
      if (inv.amount > 0) {
        let growthRate = 0;
        
        if (id === InvestmentId.ACTIONS) {
          growthRate = (Math.random() * 0.5) - 0.3;
        } else if (id === InvestmentId.OBLIGATIONS) {
          growthRate = 0.13;
        } else if (id === InvestmentId.CRYPTO) {
           growthRate = (Math.random() * 1.2) - 0.5;
        } else if (id === InvestmentId.IMMOBILIER) {
          growthRate = 0.10;
        }

        const growth = Math.round(inv.amount * growthRate);
        totalInvestmentGain += growth;
        const newAmount = Math.max(0, inv.amount + growth);
        
        nextInvestments[id] = {
          ...inv,
          amount: newAmount,
          history: [...inv.history, { year: state.year + 1, value: newAmount }]
        };

        const percentStr = (growthRate * 100).toFixed(1);
        investmentHistoryLog.push(`${INVESTMENT_DEFS[id].name}: ${growth > 0 ? '+' : ''}${percentStr}% (${state.currencySymbol}${growth.toLocaleString()})`);
      }
    });

    // 4. Process Yearly Opportunities
    let opportunityProfit = 0;
    const opportunityLog: string[] = [];
    
    state.selectedOpportunityIds.forEach(opId => {
        const op = state.currentOpportunities.find(o => o.id === opId);
        if (op) {
            const actualRate = (Math.random() * 0.40) - 0.10; // -10% to +30%
            const scaledCost = getCost(op.cost);
            
            const profit = Math.round(scaledCost * actualRate);
            const payout = scaledCost + profit; // Principal + Profit
            
            opportunityProfit += payout; 
            
            opportunityLog.push(`Opportunité ${op.name}: ${actualRate > 0 ? '+' : ''}${(actualRate * 100).toFixed(1)}% (${state.currencySymbol}${profit.toLocaleString()})`);
        }
    });
    
    let netOpportunityGain = opportunityProfit - state.selectedOpportunityIds.reduce((acc, id) => {
        const op = state.currentOpportunities.find(o => o.id === id);
        return acc + (op ? getCost(op.cost) : 0);
    }, 0);


    // 5. Generate Event
    const event = await generateYearlyEvent(
      state.job.title, 
      state.year + 1, 
      state.happiness, 
      state.currencySymbol, 
      state.job.salary,
      state.currencyRate,
      state.ownedDreams,
      state.insuredDreams
    );
    setLastEvent(event);

    // 6. Calculate Dream Penalties
    let happinessPenalty = 0;
    const unfulfilledDreamsCount = state.job.associatedDreams.filter(dId => !state.ownedDreams.includes(dId)).length;
    if (unfulfilledDreamsCount > 0) {
        happinessPenalty = unfulfilledDreamsCount * 5;
    }

    // 7. Update Balance & Happiness
    let newBalance = state.balance + salary - totalFixedExpenses + event.moneyChange + opportunityProfit;
    let newHappiness = state.happiness + event.happinessChange - happinessPenalty;

    // 8. Prepare Report Data
    const report: YearlyReport = {
        year: state.year,
        salaryIncome: salary,
        totalExpenses: totalFixedExpenses,
        investmentReturn: totalInvestmentGain,
        opportunityReturn: netOpportunityGain,
        eventImpactMoney: event.moneyChange,
        inflationRate: inflationRate,
        netChange: salary - totalFixedExpenses + event.moneyChange + opportunityProfit - (opportunityProfit - netOpportunityGain),
        events: [
            event.description, 
            ...investmentHistoryLog,
            ...opportunityLog
        ]
    };

    const nextYear = state.year + 1;
    
    // Refresh activities & opportunities
    const nextActivities = [...ACTIVITIES].sort(() => 0.5 - Math.random()).slice(0, 6);
    const nextOpportunities = [...OPPORTUNITIES].sort(() => 0.5 - Math.random()).slice(0, 3);

    // Logs
    const history = [
      ...state.history, 
      `--- Bilan Année ${state.year} ---`,
      `Inflation: +${(inflationRate * 100).toFixed(1)}% sur les prix.`,
      `Salaire: +${state.currencySymbol}${salary.toLocaleString()}`,
      ...investmentHistoryLog,
      ...opportunityLog
    ];

    if (happinessPenalty > 0) {
        history.push(`Frustration: -${happinessPenalty} Bonheur (Rêves manquants).`);
    }

    // Check Win/Loss
    let isGameOver = false;
    let gameWon = false;

    if (newBalance < 0) {
      isGameOver = true;
      gameWon = false;
      history.push("Faillite : Vous ne pouvez plus payer vos frais de subsistance.");
    } else if (newHappiness <= 0) {
      isGameOver = true;
      gameWon = false;
      history.push("Désespoir : Votre bonheur a atteint 0.");
    }

    if (state.ownedDreams.length === state.job.associatedDreams.length && state.job.associatedDreams.length > 0) {
      isGameOver = true;
      gameWon = true;
    }

    // Update Living Costs for NEXT year based on Inflation
    const nextJob = {
        ...state.job,
        livingCost: Math.round(state.job.livingCost * (1 + inflationRate)),
        insuranceCost: Math.round(state.job.insuranceCost * (1 + inflationRate))
    };

    onUpdateState({
      ...state,
      job: nextJob,
      priceMultiplier: nextPriceMultiplier,
      balance: newBalance,
      happiness: newHappiness,
      year: nextYear,
      investments: nextInvestments,
      availableActivities: nextActivities,
      currentOpportunities: nextOpportunities,
      selectedOpportunityIds: [], // Reset selections
      history,
      isGameOver,
      gameWon,
      lastReport: report
    });
    
    setLoading(false);
    if (!isGameOver) {
        setShowReportModal(true);
        // Reset view to finance on new year
        setActiveTab('finance');
        setFinanceSubTab('lifestyle');
    }
  };

  const toggleOpportunity = (op: Opportunity) => {
    const isSelected = state.selectedOpportunityIds.includes(op.id);
    const scaledCost = getCost(op.cost);

    if (isSelected) {
        onUpdateState({
            ...state,
            balance: state.balance + scaledCost,
            selectedOpportunityIds: state.selectedOpportunityIds.filter(id => id !== op.id)
        });
    } else {
        if (state.balance >= scaledCost) {
            onUpdateState({
                ...state,
                balance: state.balance - scaledCost,
                selectedOpportunityIds: [...state.selectedOpportunityIds, op.id]
            });
        } else {
            alert("Fonds insuffisants pour cet investissement.");
        }
    }
  };

  const handleActivity = (activity: Activity, accepted: boolean) => {
    const scaledCost = getCost(activity.cost);
    const happyGain = Math.floor(Math.random() * (activity.maxHappy - activity.minHappy + 1)) + activity.minHappy;

    let newBalance = state.balance;
    let newHappiness = state.happiness;
    let logMsg = "";

    if (accepted) {
       if (state.balance < scaledCost) return;
       newBalance -= scaledCost;
       newHappiness += happyGain;
       logMsg = `Activité acceptée : ${activity.name} (-${state.currencySymbol}${scaledCost.toLocaleString()}, +${happyGain} Bonheur)`;
    } else {
       newHappiness -= happyGain;
       logMsg = `Activité refusée : ${activity.name} (Perte de ${happyGain} Bonheur potentiel)`;
    }

    const newActivities = state.availableActivities.filter(a => a !== activity);

    onUpdateState({
      ...state,
      balance: newBalance,
      happiness: newHappiness,
      availableActivities: newActivities,
      history: [...state.history, logMsg]
    });
  };

  const toggleInsurance = (dreamId: DreamId) => {
    if (state.insuredDreams.includes(dreamId)) {
        onUpdateState({
            ...state,
            insuredDreams: state.insuredDreams.filter(id => id !== dreamId)
        });
    } else {
        onUpdateState({
            ...state,
            insuredDreams: [...state.insuredDreams, dreamId]
        });
    }
  };

  const buyTraining = (tierId: TrainingId) => {
    if (!state.job) return;
    if (state.completedTrainings.includes(tierId)) return;

    const baseCost = TRAINING_COSTS[state.job.id][tierId];
    const scaledCost = getCost(baseCost);

    if (state.balance >= scaledCost) {
      const tier = TRAINING_TIERS.find(t => t.id === tierId);
      if (!tier) return;
      const percentGain = Math.floor(Math.random() * (tier.maxGainPercent - tier.minGainPercent + 1)) + tier.minGainPercent;
      const increase = Math.round(state.job.salary * (percentGain / 100));
      const newSalary = state.job.salary + increase;

      onUpdateState({
        ...state,
        balance: state.balance - scaledCost,
        job: { ...state.job, salary: newSalary },
        completedTrainings: [...state.completedTrainings, tierId],
        history: [...state.history, `Formation : ${tier.name} complétée ! Salaire augmenté de ${percentGain}% (+${state.currencySymbol}${increase.toLocaleString()}).`]
      });
    }
  };

  const buyDream = (dreamId: DreamId) => {
    if (!state.job) return;

    const baseDream = DREAMS[dreamId];
    const baseCost = DREAM_COSTS[state.job.id][dreamId];
    const scaledCost = getCost(baseCost);

    if (Math.floor(state.balance) >= scaledCost && !state.ownedDreams.includes(dreamId)) {
      const projectedBalance = state.balance - scaledCost;
      if (projectedBalance < state.job.livingCost) {
         const confirmPurchase = window.confirm(
           `ATTENTION : Risque de faillite ! Après cet achat, il vous restera ${state.currencySymbol}${projectedBalance.toLocaleString()}, ce qui est inférieur à vos frais de subsistance (${state.currencySymbol}${state.job.livingCost.toLocaleString()}). Êtes-vous sûr ?`
         );
         if (!confirmPurchase) return;
      }

      onUpdateState({
        ...state,
        balance: state.balance - scaledCost,
        happiness: state.happiness + baseDream.happinessBonus,
        ownedDreams: [...state.ownedDreams, dreamId],
        history: [...state.history, `Rêve réalisé : ${baseDream.name} !`]
      });
      
      if (state.ownedDreams.length + 1 === state.job?.associatedDreams.length) {
          setTimeout(() => {
             onUpdateState({
                ...state,
                balance: state.balance - scaledCost,
                happiness: state.happiness + baseDream.happinessBonus,
                ownedDreams: [...state.ownedDreams, dreamId],
                isGameOver: true,
                gameWon: true
             });
          }, 500);
      }
    } else if (state.ownedDreams.includes(dreamId)) {
        // Already owned
    } else {
        alert(`Fonds insuffisants. Coût: ${state.currencySymbol}${scaledCost.toLocaleString()}`);
    }
  };

  const handleInvest = (id: InvestmentId) => {
    const rawValue = investInputs[id] || "0";
    const amount = parseInt(rawValue, 10);
    
    if (isNaN(amount) || amount <= 0) return;

    const def = INVESTMENT_DEFS[id];
    const scaledMin = getCost(def.min); // Minimum entry also increases with inflation
    
    const currentInv = state.investments[id];
    const totalAfterInvest = currentInv.amount + amount;

    if (totalAfterInvest < scaledMin) {
        alert(`Le montant total investi doit être d'au moins ${state.currencySymbol}${scaledMin.toLocaleString()}.`);
        return;
    }

    if (state.balance >= amount) {
        const newInv = {
             ...currentInv,
             amount: totalAfterInvest,
             history: currentInv.history.length === 0 ? [{ year: state.year, value: totalAfterInvest }] : currentInv.history
        };

        onUpdateState({
            ...state,
            balance: state.balance - amount,
            investments: {
                ...state.investments,
                [id]: newInv
            },
            history: [...state.history, `Investissement : ${state.currencySymbol}${amount.toLocaleString()} dans ${def.name}.`]
        });
        setInvestInputs({ ...investInputs, [id]: "" });
    } else {
        alert("Fonds insuffisants.");
    }
  };

  const handleWithdraw = (id: InvestmentId) => {
     const currentInv = state.investments[id];
     if (currentInv.amount <= 0) return;

     onUpdateState({
         ...state,
         balance: state.balance + currentInv.amount,
         investments: {
             ...state.investments,
             [id]: { ...currentInv, amount: 0 } // Full withdrawal
         },
         history: [...state.history, `Retrait : ${state.currencySymbol}${currentInv.amount.toLocaleString()} de ${INVESTMENT_DEFS[id].name}.`]
     });
  };

  // Pie Chart Data
  let currentAssetInsurance = 0;
  state.insuredDreams.forEach(dreamId => {
      if(state.job) {
          currentAssetInsurance += Math.round(DREAM_COSTS[state.job.id][dreamId] * INSURANCE_RATES[dreamId] * state.currencyRate * state.priceMultiplier);
      }
  });

  const expensesData = state.job ? [
    { name: 'Vie', value: state.job.livingCost, color: '#F87171' }, 
    { name: 'Assurances', value: state.job.insuranceCost + currentAssetInsurance, color: '#FBBF24' },
    { name: 'Épargne', value: Math.max(0, state.job.salary - state.job.livingCost - state.job.insuranceCost - currentAssetInsurance), color: '#34D399' }
  ] : [];

  if (state.isGameOver) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-6 text-center bg-black">
        <div className={`mb-6 rounded-full p-8 ${state.gameWon ? 'bg-[#d4af37]/20 text-[#d4af37] border-2 border-[#d4af37]' : 'bg-red-500/20 text-red-500 border-2 border-red-500'}`}>
          {state.gameWon ? <Trophy size={80} /> : <AlertTriangle size={80} />}
        </div>
        <h2 className="mb-2 text-5xl font-bold text-white tracking-tight">{state.gameWon ? 'VICTOIRE !' : 'GAME OVER'}</h2>
        <p className="mb-10 text-xl text-slate-400 max-w-lg">
          {state.gameWon 
            ? "Vous avez réalisé tous vos rêves et mené une vie prospère !" 
            : state.happiness < 50 && state.happiness > 0
              ? "Dépression : Vous avez commencé l'année avec un bonheur inférieur à 50."
              : state.happiness <= 0 
                ? "Désespoir total : Votre bonheur a atteint 0." 
                : "Faillite : Vous n'avez pas pu payer vos frais de subsistance obligatoires."}
        </p>
        
        <div className="mb-10 grid grid-cols-3 gap-10 text-center">
             <div>
                <div className="text-sm text-slate-500 uppercase tracking-widest mb-1">Années</div>
                <div className="text-3xl font-bold text-white">{state.year}</div>
             </div>
             <div>
                <div className="text-sm text-slate-500 uppercase tracking-widest mb-1">Solde</div>
                <div className="text-3xl font-bold text-[#d4af37]">{state.currencySymbol}{state.balance.toLocaleString()}</div>
             </div>
             <div>
                <div className="text-sm text-slate-500 uppercase tracking-widest mb-1">Bonheur</div>
                <div className="text-3xl font-bold text-white">{state.happiness}</div>
             </div>
        </div>

        <button 
          onClick={onRestart}
          className="rounded-full bg-gradient-to-r from-[#d4af37] to-[#fceabb] text-[#0a0f2c] px-10 py-4 font-bold text-lg hover:scale-105 transition-all shadow-[0_0_30px_rgba(212,175,55,0.4)]"
        >
          Nouvelle Partie
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-7xl p-4 lg:p-8 relative min-h-screen flex flex-col font-inter">
      
      {/* Yearly Report Modal */}
      {showReportModal && state.lastReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 overflow-y-auto">
            <div className="w-full max-w-3xl bg-[#0a0f2c] rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-slate-700 overflow-hidden animate-fade-in my-8">
                <div className="bg-gradient-to-r from-[#0a0f2c] via-slate-900 to-[#0a0f2c] p-8 border-b border-slate-800">
                    <h2 className="text-3xl font-bold text-white flex items-center gap-3">
                        <FileText className="text-[#d4af37]" size={32} /> Bilan de l'Année {state.lastReport.year}
                    </h2>
                </div>
                <div className="p-8 space-y-8">
                    {/* Financial Summary */}
                    <div className="grid grid-cols-2 gap-6">
                        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-700">
                            <div className="text-sm text-slate-400 uppercase tracking-wide mb-1">Revenus (Salaire)</div>
                            <div className="text-2xl font-bold text-emerald-400">+{state.currencySymbol}{state.lastReport.salaryIncome.toLocaleString()}</div>
                        </div>
                        <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-700">
                            <div className="text-sm text-slate-400 uppercase tracking-wide mb-1">Dépenses Fixes</div>
                            <div className="text-2xl font-bold text-red-400">-{state.currencySymbol}{state.lastReport.totalExpenses.toLocaleString()}</div>
                        </div>
                    </div>

                    {/* Investment Results */}
                    <div className="space-y-4 bg-slate-800/20 p-6 rounded-2xl border border-slate-700/50">
                        <div className="flex justify-between items-center text-base">
                            <span className="text-slate-300">Rendement Investissements</span>
                            <span className={`font-bold font-mono text-lg ${state.lastReport.investmentReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {state.lastReport.investmentReturn > 0 ? '+' : ''}{state.currencySymbol}{state.lastReport.investmentReturn.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-base">
                            <span className="text-slate-300">Résultat Opportunités</span>
                            <span className={`font-bold font-mono text-lg ${state.lastReport.opportunityReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {state.lastReport.opportunityReturn > 0 ? '+' : ''}{state.currencySymbol}{state.lastReport.opportunityReturn.toLocaleString()}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-base">
                            <span className="text-slate-300">Impact Événement</span>
                            <span className={`font-bold font-mono text-lg ${state.lastReport.eventImpactMoney >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {state.lastReport.eventImpactMoney > 0 ? '+' : ''}{state.currencySymbol}{state.lastReport.eventImpactMoney.toLocaleString()}
                            </span>
                        </div>
                        
                        <div className="h-px bg-slate-700 my-2"></div>
                        
                        <div className="flex justify-between items-center">
                            <span className="text-white font-bold">Variation Nette</span>
                            <span className={`font-bold text-xl ${state.lastReport.netChange >= 0 ? 'text-[#d4af37]' : 'text-red-500'}`}>
                                {state.lastReport.netChange > 0 ? '+' : ''}{state.currencySymbol}{state.lastReport.netChange.toLocaleString()}
                            </span>
                        </div>
                    </div>
                    
                    {/* Event & Inflation Info */}
                    <div className="bg-[#1a2040] p-6 rounded-2xl border-l-4 border-[#d4af37]">
                         <div className="flex items-center gap-2 mb-3">
                            <AlertTriangle size={20} className="text-[#d4af37]" />
                            <span className="font-bold text-[#d4af37] text-lg">Inflation : +{(state.lastReport.inflationRate * 100).toFixed(1)}%</span>
                         </div>
                         <p className="text-sm text-slate-300 mb-4">Les prix des biens, formations et le coût de la vie ont augmenté.</p>
                         
                         <div className="pt-4 border-t border-slate-700">
                             <div className="text-sm font-bold text-white mb-2 uppercase tracking-wider">Événements Marquants</div>
                             <ul className="text-sm text-slate-300 space-y-2 list-disc pl-5">
                                 {state.lastReport.events.slice(0, 4).map((ev, i) => (
                                     <li key={i}>{ev}</li>
                                 ))}
                             </ul>
                         </div>
                    </div>
                </div>
                <div className="p-8 bg-slate-900/80 border-t border-slate-800 flex justify-end">
                    <button 
                        onClick={() => setShowReportModal(false)}
                        className="bg-[#d4af37] hover:bg-[#b08d26] text-black font-bold py-4 px-10 rounded-full transition-all shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                    >
                        Commencer l'Année {state.year}
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
          {/* Last Event Mini-Notif */}
          <div className="flex-1 w-full md:w-auto">
             {lastEvent && (
                 <div className="inline-flex w-full md:w-auto items-center gap-4 rounded-xl bg-[#0a0f2c] border border-slate-700 px-6 py-3 text-sm shadow-xl animate-fade-in max-w-2xl">
                    <div className="text-[#d4af37] font-bold whitespace-nowrap hidden sm:block uppercase tracking-wider text-xs">Dernier Événement</div>
                    <div className="truncate text-white font-medium">{lastEvent.description}</div>
                 </div>
             )}
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-end">
              <button
                onClick={initiateNextYear}
                disabled={loading}
                className="flex items-center gap-3 rounded-full bg-gradient-to-r from-[#d4af37] to-[#fceabb] px-8 py-3 text-sm font-extrabold text-[#0a0f2c] shadow-[0_0_20px_rgba(212,175,55,0.3)] transition hover:scale-105 hover:shadow-[0_0_30px_rgba(212,175,55,0.5)] disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <>Terminer l'Année <ArrowRight size={18} /></>}
              </button>

              <button
                  onClick={onRestart}
                  className="flex items-center justify-center w-12 h-12 rounded-full bg-slate-800 text-slate-400 transition hover:bg-red-500/20 hover:text-red-500 border border-slate-700 hover:border-red-500/50"
                  title="Recommencer la partie"
              >
                  <RotateCcw size={18} />
              </button>
          </div>
      </div>

      {/* HUD (Persistent Stats) */}
      <div className="mb-10 grid grid-cols-2 gap-6 rounded-3xl bg-[#0a0f2c] p-6 shadow-2xl lg:grid-cols-4 lg:p-8 border border-slate-800">
        <div className="flex items-center gap-4 lg:gap-6 border-r border-slate-800 pr-6">
           <div className="rounded-full bg-indigo-500/10 p-4 text-indigo-400">
             <Calendar className="w-6 h-6 lg:w-8 lg:h-8" />
           </div>
           <div>
             <div className="text-xs lg:text-sm font-semibold text-slate-400 uppercase tracking-wider">Année</div>
             <div className="text-2xl lg:text-3xl font-bold text-white">{state.year}</div>
           </div>
        </div>

        <div className="flex items-center gap-4 lg:gap-6 border-r border-slate-800 pr-6 lg:pl-6">
           <div className="rounded-full bg-[#d4af37]/10 p-4 text-[#d4af37]">
             <Coins className="w-6 h-6 lg:w-8 lg:h-8" />
           </div>
           <div>
             <div className="text-xs lg:text-sm font-semibold text-slate-400 uppercase tracking-wider">Solde</div>
             <div className="text-2xl lg:text-3xl font-bold text-white">{state.currencySymbol}{state.balance.toLocaleString()}</div>
           </div>
        </div>

        <div className="col-span-2 lg:col-span-2 flex items-center gap-4 lg:gap-6 lg:pl-6">
           <div className="rounded-full bg-pink-500/10 p-4 text-pink-400">
             <Heart className="w-6 h-6 lg:w-8 lg:h-8" />
           </div>
           <div className="flex-1">
             <div className="flex justify-between mb-2">
                <div className="text-xs lg:text-sm font-semibold text-slate-400 uppercase tracking-wider">Bonheur</div>
                <div className={`text-lg font-bold ${state.happiness < 50 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                    {state.happiness}
                </div>
             </div>
             <div className="h-3 w-full overflow-hidden rounded-full bg-slate-800">
                <div 
                  className={`h-full transition-all duration-700 ease-out ${state.happiness < 50 ? 'bg-red-500' : 'bg-gradient-to-r from-pink-500 to-rose-400'}`}
                  style={{ width: `${Math.min(Math.max(state.happiness, 0), 100)}%` }}
                />
             </div>
           </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex justify-center mb-10 sticky top-4 z-30">
          <div className="bg-[#0a0f2c]/80 backdrop-blur-md p-1.5 rounded-2xl inline-flex shadow-2xl border border-slate-700">
              <button 
                onClick={() => setActiveTab('finance')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'finance' ? 'bg-slate-800 text-white shadow-lg border border-slate-600' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              >
                 <Wallet size={18} /> <span className="hidden sm:inline">Gestion</span> Financière
              </button>
              <div className="w-px bg-slate-700 mx-2 my-2"></div>
              <button 
                onClick={() => setActiveTab('invest')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'invest' ? 'bg-slate-800 text-white shadow-lg border border-slate-600' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              >
                 <TrendingUp size={18} /> Investissements
              </button>
              <div className="w-px bg-slate-700 mx-2 my-2"></div>
              <button 
                onClick={() => setActiveTab('budget')}
                className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${activeTab === 'budget' ? 'bg-slate-800 text-white shadow-lg border border-slate-600' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}`}
              >
                 <PieChartIcon size={18} /> Budget
              </button>
          </div>
      </div>

      {/* ÉCRAN 2 : GESTION FINANCIÈRE */}
      {activeTab === 'finance' && (
         <div className="animate-fade-in flex-1">
            {/* Sub-Navigation for Finance */}
            <div className="flex justify-center mb-8">
                <div className="bg-slate-900/50 p-1 rounded-xl inline-flex border border-slate-800">
                    <button 
                        onClick={() => setFinanceSubTab('lifestyle')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${financeSubTab === 'lifestyle' ? 'bg-[#d4af37] text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                        <Sparkles size={16} /> Bien-être & Rêves
                    </button>
                    <button 
                        onClick={() => setFinanceSubTab('career')}
                        className={`flex items-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${financeSubTab === 'career' ? 'bg-[#d4af37] text-black shadow-md' : 'text-slate-400 hover:text-white'}`}
                    >
                        <ShieldCheck size={16} /> Carrière & Sécurité
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                
                {/* SUB-SCREEN 2.1: LIFESTYLE (Bien-être & Rêves) */}
                {financeSubTab === 'lifestyle' && (
                    <>
                        {/* Activities Section */}
                        <div className="space-y-6">
                           <h3 className="flex items-center gap-3 text-2xl font-bold text-white border-b border-slate-800 pb-4">
                             <Smile className="text-[#d4af37]" /> Activités Bien-être
                             <span className="text-sm font-normal text-slate-500 ml-auto">Année {state.year}</span>
                           </h3>
                           <div className="grid grid-cols-1 gap-6">
                              {state.availableActivities.length > 0 ? state.availableActivities.map((activity, idx) => {
                                const scaledCost = getCost(activity.cost);
                                const canAfford = state.balance >= scaledCost;
                                return (
                                  <div key={idx} className="group relative overflow-hidden rounded-2xl bg-[#0a0f2c] border border-slate-800 transition-all hover:border-[#d4af37]/50 hover:shadow-xl hover:shadow-[#d4af37]/10 flex flex-row h-32">
                                     {/* Image */}
                                     <div className="w-1/3 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0f2c] z-10 opacity-50"></div>
                                        <img src={activity.imageUrl} alt={activity.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                     </div>
                                     
                                     {/* Content */}
                                     <div className="w-2/3 p-4 flex flex-col justify-between relative z-20">
                                        <div>
                                            <div className="font-bold text-white text-lg leading-tight">{activity.name}</div>
                                            <div className="text-xs font-semibold text-emerald-400 mt-1 flex items-center gap-1">
                                                <Heart size={10} /> +{activity.minHappy} à +{activity.maxHappy} Bonheur
                                            </div>
                                        </div>
                                        
                                        <div className="flex gap-2 mt-2">
                                            <button
                                                onClick={() => handleActivity(activity, false)}
                                                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-400 hover:bg-red-500/20 hover:text-red-400 transition text-xs font-bold uppercase"
                                            >
                                                Passer
                                            </button>
                                            <button
                                                onClick={() => handleActivity(activity, true)}
                                                disabled={!canAfford}
                                                className={`flex-1 px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition
                                                    ${canAfford ? 'bg-gradient-to-r from-[#d4af37] to-[#fceabb] text-[#0a0f2c] hover:scale-105' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}
                                                `}
                                            >
                                                Payez {state.currencySymbol}{scaledCost.toLocaleString()}
                                            </button>
                                        </div>
                                     </div>
                                  </div>
                                );
                              }) : (
                                <div className="p-8 text-center text-slate-500 italic bg-slate-900/50 rounded-2xl border border-slate-800">
                                  Toutes les activités de cette année ont été traitées.
                                </div>
                              )}
                           </div>
                        </div>

                        {/* Dreams Shop */}
                        <div className="space-y-6">
                           <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                             <h3 className="flex items-center gap-3 text-2xl font-bold text-white">
                               <ShoppingBag className="text-[#d4af37]" /> Boutique des Rêves
                             </h3>
                             <div className="flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-xs font-bold text-red-400 border border-red-500/20">
                                <AlertTriangle size={12} /> -5 Bonheur/an si manquant
                             </div>
                           </div>
                           
                           <div className="grid grid-cols-1 gap-6">
                             {availableDreams.map(dream => {
                               const isOwned = state.ownedDreams.includes(dream.id);
                               const baseCost = state.job ? DREAM_COSTS[state.job.id][dream.id] : 0;
                               const scaledCost = getCost(baseCost);
                               const canAfford = state.balance >= scaledCost;

                               return (
                                 <div 
                                   key={dream.id} 
                                   className={`relative group overflow-hidden rounded-2xl border transition-all duration-300 ${
                                     isOwned 
                                     ? 'border-emerald-500/50 bg-[#0a0f2c]' 
                                     : 'border-slate-800 bg-[#0a0f2c] hover:border-[#d4af37]/50'
                                   }`}
                                 >
                                   <div className="relative h-48 w-full overflow-hidden">
                                       <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f2c] to-transparent z-10"></div>
                                       <img src={dream.imageUrl} alt={dream.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                       
                                       <div className="absolute bottom-0 left-0 p-4 z-20 w-full">
                                           <div className="flex justify-between items-end">
                                               <div>
                                                   <h4 className="font-bold text-white text-xl">{dream.name}</h4>
                                                   <div className="text-sm text-[#d4af37] font-semibold flex items-center gap-1">
                                                       <Heart size={12} /> +{dream.happinessBonus} Bonheur (Immédiat)
                                                   </div>
                                               </div>
                                               {isOwned && <div className="bg-emerald-500 text-white p-1 rounded-full"><CheckCircle2 size={24} /></div>}
                                           </div>
                                       </div>
                                   </div>
                                   
                                   <div className="p-4 flex items-center justify-between bg-slate-900/50 border-t border-slate-800">
                                     <span className="font-mono text-xl font-bold text-slate-200">
                                       {state.currencySymbol}{scaledCost.toLocaleString()}
                                     </span>
                                     {!isOwned ? (
                                       <button
                                         onClick={() => buyDream(dream.id)}
                                         className={`rounded-lg px-6 py-2 text-sm font-bold uppercase tracking-wide transition ${
                                           canAfford 
                                           ? 'bg-[#d4af37] text-black hover:bg-white shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                                           : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                         }`}
                                       >
                                         {canAfford ? 'Acheter' : 'Manque de fonds'}
                                       </button>
                                     ) : (
                                       <span className="text-xs font-bold uppercase tracking-wide text-emerald-500 border border-emerald-500/30 px-3 py-1 rounded-full bg-emerald-500/10">
                                         Propriétaire
                                       </span>
                                     )}
                                   </div>
                                 </div>
                               );
                             })}
                           </div>
                        </div>
                    </>
                )}

                {/* SUB-SCREEN 2.2: CAREER (Carrière & Assurances) */}
                {financeSubTab === 'career' && (
                    <>
                        {/* Training Section */}
                         <div className="rounded-3xl bg-[#0a0f2c] p-8 border border-slate-800 shadow-xl">
                           <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold text-white border-b border-slate-800 pb-4">
                              <Brain className="text-blue-400" /> Formations & Carrière
                           </h3>
                           <div className="space-y-4">
                             {TRAINING_TIERS.map((tier) => {
                               if (!state.job) return null;
                               const isCompleted = state.completedTrainings.includes(tier.id);
                               const baseCost = TRAINING_COSTS[state.job.id][tier.id];
                               const scaledCost = getCost(baseCost);
                               const canAfford = state.balance >= scaledCost;

                               return (
                                 <div key={tier.id} className={`group relative overflow-hidden rounded-2xl border transition-all flex flex-col md:flex-row h-auto md:h-32 ${isCompleted ? 'border-blue-500/50 bg-blue-950/20' : 'border-slate-800 bg-[#0a0f2c] hover:border-blue-400/30'}`}>
                                    {/* Image Side */}
                                    <div className="w-full md:w-40 h-32 md:h-full relative flex-shrink-0">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0a0f2c] opacity-50 z-10 hidden md:block"></div>
                                        <img src={tier.imageUrl} alt={tier.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                    </div>

                                    {/* Content Side */}
                                    <div className="flex-1 p-5 flex flex-col justify-between relative z-20">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                  <div className="font-bold text-white text-lg">{tier.name}</div>
                                                  {isCompleted && <CheckCircle2 size={18} className="text-blue-400" />}
                                                </div>
                                                <div className="text-sm text-slate-400 flex items-center gap-2">
                                                    <TrendingUp size={14} className="text-green-400"/>
                                                    Gain salaire: <span className="text-white font-semibold">{tier.minGainPercent}% - {tier.maxGainPercent}%</span>
                                                </div>
                                            </div>
                                            
                                            {isCompleted && (
                                              <div className="text-xs font-bold text-blue-400 uppercase tracking-wide border border-blue-400/30 px-3 py-1 rounded-full bg-blue-400/10 hidden sm:block">Complété</div>
                                            )}
                                        </div>
                                        
                                        {!isCompleted && (
                                           <div className="flex justify-between items-center mt-3 border-t border-slate-800 pt-3">
                                             <span className="text-lg font-mono font-bold text-slate-200">{state.currencySymbol}{scaledCost.toLocaleString()}</span>
                                             <button
                                               onClick={() => buyTraining(tier.id)}
                                               disabled={!canAfford}
                                               className={`px-6 py-2 rounded-lg text-xs font-bold uppercase tracking-wide transition-all ${
                                                 canAfford ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-500/30 hover:scale-105' : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                                               }`}
                                             >
                                               Se former
                                             </button>
                                           </div>
                                        )}
                                    </div>
                                 </div>
                               );
                             })}
                           </div>
                         </div>

                         {/* Insurance Section */}
                         <div className="rounded-3xl bg-[#0a0f2c] p-8 border border-slate-800 shadow-xl">
                           <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold text-white border-b border-slate-800 pb-4">
                              <ShieldCheck className="text-amber-400" /> Assurances
                           </h3>
                           <div className="space-y-4">
                               {state.ownedDreams.length === 0 ? (
                                   <div className="text-center py-8 text-slate-500 border border-dashed border-slate-800 rounded-xl">
                                       <ShieldCheck size={48} className="mx-auto mb-2 opacity-20" />
                                       <p>Aucun bien à assurer pour le moment.</p>
                                   </div>
                               ) : (
                                   state.ownedDreams.map(dreamId => {
                                       if (!state.job) return null;
                                       const dream = DREAMS[dreamId];
                                       const isInsured = state.insuredDreams.includes(dreamId);
                                       const dreamCost = DREAM_COSTS[state.job.id][dreamId];
                                       const insuranceRate = INSURANCE_RATES[dreamId];
                                       const yearlyCost = Math.round(dreamCost * insuranceRate * state.currencyRate * state.priceMultiplier);

                                       return (
                                           <div key={dreamId} className="flex items-center justify-between p-4 rounded-xl border border-slate-700 bg-slate-800/30 transition hover:border-slate-600">
                                               <div className="flex items-center gap-4">
                                                   <div className="w-16 h-12 rounded-lg overflow-hidden flex-shrink-0">
                                                       <img src={dream.imageUrl} alt={dream.name} className="w-full h-full object-cover" />
                                                   </div>
                                                   <div>
                                                       <div className="text-base font-bold text-white">{dream.name}</div>
                                                       <div className="text-xs text-slate-400">Prime annuelle</div>
                                                   </div>
                                               </div>
                                               <div className="flex flex-col items-end gap-2">
                                                   <span className="text-sm font-mono font-bold text-[#d4af37]">{state.currencySymbol}{yearlyCost.toLocaleString()}</span>
                                                   <button
                                                      onClick={() => toggleInsurance(dreamId)}
                                                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide transition-all border ${
                                                          isInsured 
                                                          ? 'bg-amber-500/10 text-amber-400 border-amber-500/50 shadow-[0_0_10px_rgba(251,191,36,0.1)]' 
                                                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'
                                                      }`}
                                                   >
                                                       {isInsured ? 'Assuré' : 'Non Assuré'}
                                                   </button>
                                               </div>
                                           </div>
                                       )
                                   })
                               )}
                           </div>
                         </div>
                    </>
                )}
            </div>
         </div>
      )}

      {/* ÉCRAN NOUVEAU : RÉPARTITION BUDGET */}
      {activeTab === 'budget' && (
         <div className="animate-fade-in flex-1 grid place-items-center">
             <div className="w-full max-w-5xl rounded-3xl bg-[#0a0f2c] p-8 lg:p-12 border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.3)]">
               <h3 className="mb-10 flex items-center gap-3 text-3xl font-bold text-white border-b border-slate-800 pb-6">
                   <PieChartIcon className="text-blue-400" /> Répartition du Budget Annuel
               </h3>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                   <div className="h-80 w-full relative">
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                          <div className="text-center">
                              <div className="text-sm text-slate-500 uppercase tracking-widest">Revenus</div>
                              <div className="text-2xl font-bold text-white">{state.currencySymbol}{state.job?.salary.toLocaleString()}</div>
                          </div>
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={expensesData}
                            cx="50%"
                            cy="50%"
                            innerRadius={80}
                            outerRadius={120}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {expensesData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                             contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#fff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                             formatter={(value: number) => `${state.currencySymbol}${value.toLocaleString()}`}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                   </div>
                   
                   <div className="space-y-6">
                      <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700">
                          <div className="text-sm text-slate-400 mb-1 uppercase tracking-wide">Salaire Annuel</div>
                          <div className="text-4xl font-bold text-emerald-400">{state.currencySymbol}{state.job?.salary.toLocaleString()}</div>
                      </div>

                      <div className="space-y-4">
                        <div className="flex justify-between items-center text-base p-4 rounded-xl bg-slate-800/30 border border-slate-800">
                             <div className="flex items-center gap-3 text-slate-200">
                                 <div className="w-4 h-4 rounded-full bg-[#F87171]"></div>
                                 <span className="font-medium">Coût de la Vie</span>
                             </div>
                             <span className="font-mono font-bold text-red-400">-{state.currencySymbol}{state.job?.livingCost.toLocaleString()}</span>
                        </div>
                        
                        <div className="flex justify-between items-center text-base p-4 rounded-xl bg-slate-800/30 border border-slate-800">
                             <div className="flex items-center gap-3 text-slate-200">
                                 <div className="w-4 h-4 rounded-full bg-[#FBBF24]"></div>
                                 <span className="font-medium">Assurances</span>
                             </div>
                             <span className="font-mono font-bold text-amber-400">-{state.currencySymbol}{(state.job ? state.job.insuranceCost + currentAssetInsurance : 0).toLocaleString()}</span>
                        </div>

                        <div className="my-4 border-t border-slate-800"></div>

                        <div className="flex justify-between items-center p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                            <span className="font-bold text-emerald-400 text-lg">Épargne Théorique</span>
                            <span className="font-bold font-mono text-2xl text-emerald-300">{state.currencySymbol}{Math.max(0, (state.job?.salary || 0) - (state.job?.livingCost || 0) - (state.job?.insuranceCost || 0) - currentAssetInsurance).toLocaleString()}</span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-slate-500 italic mt-4 text-center">
                          * Disponible pour investissements et loisirs
                      </div>
                   </div>
               </div>
             </div>
         </div>
      )}

      {/* ÉCRAN 3 : INVESTISSEMENTS */}
      {activeTab === 'invest' && (
           <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in flex-1">
               {/* Left: Opportunities */}
               <div className="lg:col-span-7">
                  <div className="space-y-6">
                      <h3 className="flex items-center gap-3 text-2xl font-bold text-white border-b border-slate-800 pb-4">
                        <Briefcase className="text-cyan-400" /> Opportunités Commerciales
                        <span className="text-sm font-normal text-slate-500 ml-auto">Année {state.year}</span>
                      </h3>
                      <div className="grid grid-cols-1 gap-4">
                          {state.currentOpportunities.map(op => {
                              const scaledCost = getCost(op.cost);
                              const isSelected = state.selectedOpportunityIds.includes(op.id);
                              const canAfford = state.balance >= scaledCost;

                              return (
                                  <div key={op.id} 
                                    onClick={() => (isSelected || canAfford) && toggleOpportunity(op)}
                                    className={`relative group overflow-hidden rounded-2xl border transition-all cursor-pointer flex h-32 ${
                                      isSelected 
                                      ? 'bg-cyan-950/30 border-cyan-500' 
                                      : canAfford ? 'bg-[#0a0f2c] border-slate-800 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10' : 'bg-[#0a0f2c] border-slate-800 opacity-60'
                                  }`}>
                                     {/* Image Side */}
                                     <div className="w-32 h-full relative flex-shrink-0">
                                         <img src={op.imageUrl} alt={op.name} className="h-full w-full object-cover" />
                                         <div className={`absolute inset-0 bg-cyan-500/20 flex items-center justify-center transition-opacity duration-300 ${isSelected ? 'opacity-100' : 'opacity-0'}`}>
                                             <div className="bg-cyan-500 text-white rounded-full p-2 shadow-lg">
                                                <CheckCircle2 size={24} />
                                             </div>
                                         </div>
                                     </div>

                                     {/* Content Side */}
                                     <div className="flex-1 p-4 flex flex-col justify-between">
                                         <div className="flex justify-between items-start">
                                             <div>
                                                 <div className="font-bold text-white text-lg">{op.name}</div>
                                                 <div className="text-xs text-slate-400 mt-1 line-clamp-2">{op.description}</div>
                                             </div>
                                             <div className="text-right">
                                                 <div className="font-mono font-bold text-slate-200">{state.currencySymbol}{scaledCost.toLocaleString()}</div>
                                                 <div className="text-[10px] text-slate-500 uppercase tracking-wide mt-1">Coût d'entrée</div>
                                             </div>
                                         </div>
                                         
                                         <div className="flex justify-between items-center mt-2">
                                              <div className="text-xs font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded border border-green-500/20">
                                                  ROI: {op.minEstGain > 0 ? '+' : ''}{op.minEstGain}% à {op.maxEstGain > 0 ? '+' : ''}{op.maxEstGain}%
                                              </div>
                                              {isSelected && <span className="text-xs text-cyan-400 font-bold uppercase tracking-wide">Investi</span>}
                                         </div>
                                     </div>
                                  </div>
                              );
                          })}
                      </div>
                  </div>
               </div>
               
               {/* Right: Market Investments */}
               <div className="lg:col-span-5">
                  <div className="sticky top-24 rounded-3xl bg-[#0a0f2c] p-8 border border-slate-800 shadow-xl">
                      <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold text-white">
                        <TrendingUp className="text-green-400" /> Marchés Financiers
                      </h3>
                      <div className="space-y-6">
                          {Object.keys(state.investments).map((key) => {
                              const id = key as InvestmentId;
                              const inv = state.investments[id];
                              const def = INVESTMENT_DEFS[id];
                              const scaledMin = getCost(def.min);

                              return (
                                  <div key={id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-slate-700">
                                      <div className="flex justify-between items-start mb-3">
                                          <div>
                                              <h4 className="font-bold text-white text-lg">{def.name}</h4>
                                              <div className="flex gap-2 mt-1">
                                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide ${
                                                      def.risk === 'Élevé' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                      def.risk === 'Moyen' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20' :
                                                      'bg-green-500/10 text-green-400 border border-green-500/20'
                                                  }`}>
                                                      {def.risk}
                                                  </span>
                                                  <span className="text-[10px] text-slate-500 py-0.5">{def.desc}</span>
                                              </div>
                                          </div>
                                      </div>

                                      <div className="mb-4 flex items-end justify-between bg-black/30 p-3 rounded-xl border border-slate-800/50">
                                          <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="text-[10px] text-slate-500 uppercase tracking-wider">Actifs</div>
                                                {def.min > 0 && (
                                                    <div className="text-[10px] font-bold text-amber-500 px-1.5 py-0.5 rounded bg-amber-500/10">
                                                    Min: {state.currencySymbol}{scaledMin.toLocaleString()}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="text-xl font-mono font-bold text-white">
                                                {state.currencySymbol}{inv.amount.toLocaleString()}
                                            </div>
                                          </div>
                                          {/* Simple Chart */}
                                          <div className="h-8 w-20">
                                              <ResponsiveContainer width="100%" height="100%">
                                                  <LineChart data={inv.history.length > 0 ? inv.history.slice(-5) : [{year: state.year, value: 0}]}>
                                                      <Line type="monotone" dataKey="value" stroke="#34D399" strokeWidth={2} dot={false} isAnimationActive={false} />
                                                  </LineChart>
                                              </ResponsiveContainer>
                                          </div>
                                      </div>

                                      <div className="flex gap-2">
                                          <input 
                                              type="number" 
                                              placeholder="Montant"
                                              value={investInputs[id] || ""}
                                              onChange={(e) => setInvestInputs({...investInputs, [id]: e.target.value})}
                                              className="flex-1 rounded-lg bg-slate-950 px-4 py-2 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-green-500 border border-slate-800"
                                          />
                                          <button 
                                            onClick={() => handleInvest(id)}
                                            className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white hover:bg-green-500 transition shadow-lg shadow-green-500/20"
                                          >
                                              Investir
                                          </button>
                                          <button 
                                            onClick={() => handleWithdraw(id)}
                                            disabled={inv.amount <= 0}
                                            className={`rounded-lg px-3 py-2 text-sm font-bold transition ${inv.amount > 0 ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-slate-900 text-slate-700 cursor-not-allowed'}`}
                                            title="Tout retirer"
                                          >
                                              <RotateCcw size={16} />
                                          </button>
                                      </div>
                                  </div>
                              )
                          })}
                      </div>
                  </div>
               </div>
           </div>
      )}
    </div>
  );
};

export default Dashboard;