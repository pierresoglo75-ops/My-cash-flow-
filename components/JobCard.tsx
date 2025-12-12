import React from 'react';
import { Job, JobId, DreamId } from '../types';
import { Briefcase, Heart, Shield, DollarSign, Car, Home, Ship, Plane, Building2 } from 'lucide-react';

interface JobCardProps {
  job: Job;
  selected: boolean;
  onSelect: (job: Job) => void;
  currencySymbol: string;
  currencyRate: number;
}

const DreamIcon = ({ id }: { id: DreamId }) => {
  switch (id) {
    case DreamId.VOITURE: return <Car size={14} className="mr-1" />;
    case DreamId.MAISON: return <Home size={14} className="mr-1" />;
    case DreamId.YACHT: return <Ship size={14} className="mr-1" />;
    case DreamId.VOYAGE_LUXE: return <Plane size={14} className="mr-1" />;
    case DreamId.ENTREPRISE: return <Building2 size={14} className="mr-1" />;
    default: return null;
  }
};

const JobCard: React.FC<JobCardProps> = ({ job, selected, onSelect, currencySymbol, currencyRate }) => {
  // Apply currency conversion
  const salary = Math.round(job.salary * currencyRate);
  const livingCost = Math.round(job.livingCost * currencyRate);
  const insuranceCost = Math.round(job.insuranceCost * currencyRate);
  const netIncome = salary - livingCost - insuranceCost;

  return (
    <div 
      onClick={() => onSelect(job)}
      className={`
        cursor-pointer group relative overflow-hidden rounded-xl border-2 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1
        ${selected 
          ? 'border-indigo-500 bg-slate-800 shadow-indigo-500/20' 
          : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'}
      `}
    >
      {selected && (
        <div className="absolute top-2 right-2 z-10 rounded-lg bg-indigo-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
          CHOISI
        </div>
      )}

      {/* Image Header */}
      <div className="relative h-48 w-full overflow-hidden">
        <div className={`absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10 opacity-90 transition-opacity ${selected ? 'opacity-60' : 'opacity-90'}`} />
        <img 
          src={job.imageUrl} 
          alt={job.title} 
          className={`h-full w-full object-cover transition-transform duration-700 ${selected ? 'scale-110' : 'group-hover:scale-105'}`}
        />
        <div className="absolute bottom-4 left-4 z-20 flex items-center gap-3">
            <div className={`rounded-lg p-2 backdrop-blur-md ${selected ? 'bg-indigo-500/80 text-white' : 'bg-slate-800/80 text-slate-200'}`}>
                <Briefcase size={20} />
            </div>
            <h3 className="text-2xl font-bold text-white shadow-black drop-shadow-md">{job.title}</h3>
        </div>
      </div>

      <div className="p-6 pt-4">
        <p className="mb-4 text-sm text-slate-400 min-h-[40px]">{job.description}</p>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <span className="text-slate-400 flex items-center gap-2"><DollarSign size={14}/> Salaire</span>
            <span className="font-semibold text-green-400">+{currencySymbol}{salary.toLocaleString()}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <span className="text-slate-400 flex items-center gap-2"><Heart size={14}/> Frais de vie</span>
            <span className="font-semibold text-red-400">-{currencySymbol}{livingCost.toLocaleString()}</span>
          </div>
          <div className="flex justify-between border-b border-slate-700 pb-2">
            <span className="text-slate-400 flex items-center gap-2"><Shield size={14}/> Assurance</span>
            <span className="font-semibold text-red-400">-{currencySymbol}{insuranceCost.toLocaleString()}</span>
          </div>
           <div className="flex justify-between pt-1">
            <span className="text-slate-300 font-bold">Épargne estimée</span>
            <span className={`font-bold ${netIncome > 0 ? 'text-indigo-400' : 'text-red-500'}`}>
              {netIncome > 0 ? '+' : ''}{currencySymbol}{netIncome.toLocaleString()}/an
            </span>
          </div>
        </div>

        <div className="mt-6">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">Rêves Accessibles</span>
          <div className="flex flex-wrap gap-2">
            {job.associatedDreams.map((dreamId) => (
              <span key={dreamId} className="flex items-center rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-200 border border-slate-600">
                <DreamIcon id={dreamId} />
                {dreamId}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCard;