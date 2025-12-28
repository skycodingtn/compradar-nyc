
import React from 'react';
import { ValuationEstimate, TargetProperty } from '../types';
import { Icons } from '../constants';
import { AiInsights } from './AiInsights';

interface ValuationCardProps {
  estimate: ValuationEstimate;
  target: TargetProperty;
  loading: boolean;
}

export const ValuationCard: React.FC<ValuationCardProps> = ({ estimate, target, loading }) => {
  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 animate-pulse">
        <div className="h-4 bg-slate-200 rounded w-1/4 mb-4"></div>
        <div className="h-12 bg-slate-200 rounded w-3/4 mb-8"></div>
        <div className="h-20 bg-slate-200 rounded mb-4"></div>
      </div>
    );
  }

  const confidenceColor = estimate.confidence > 80 ? 'text-emerald-600' : estimate.confidence > 60 ? 'text-amber-600' : 'text-rose-600';
  const confidenceBg = estimate.confidence > 80 ? 'bg-emerald-50' : estimate.confidence > 60 ? 'bg-amber-50' : 'bg-rose-50';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Estimated Market Value</span>
            <h2 className="text-5xl font-extrabold text-slate-900 mt-1">
              {formatCurrency(estimate.p50)}
            </h2>
          </div>
          <div className={`px-4 py-2 rounded-xl text-center ${confidenceBg} border border-opacity-20`}>
            <div className={`text-2xl font-bold ${confidenceColor}`}>{estimate.confidence}%</div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">Confidence</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="text-xs text-slate-500 font-medium">Lower Bound (P25)</span>
            <p className="text-lg font-bold text-slate-700">{formatCurrency(estimate.p25)}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100">
            <span className="text-xs text-indigo-600 font-bold">Median (P50)</span>
            <p className="text-lg font-bold text-indigo-900">{formatCurrency(estimate.p50)}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <span className="text-xs text-slate-500 font-medium">Upper Bound (P75)</span>
            <p className="text-lg font-bold text-slate-700">{formatCurrency(estimate.p75)}</p>
          </div>
        </div>

        <div className="mt-8 flex items-start space-x-3 p-4 bg-blue-50 rounded-xl text-blue-800 text-sm border border-blue-100">
          <div className="mt-0.5"><Icons.Info /></div>
          <p>{estimate.notes}</p>
        </div>

        <AiInsights estimate={estimate} target={target} />
      </div>
      
      <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <div className="flex space-x-4">
            <div className="text-xs font-semibold text-slate-500">
                Avg. PPSF: <span className="text-slate-900">${Math.round(estimate.p50 / target.gross_sqft)}</span>
            </div>
            <div className="text-xs font-semibold text-slate-500">
                Sample Size: <span className="text-slate-900">{estimate.comps.length} comps</span>
            </div>
        </div>
        <button className="text-xs font-bold text-indigo-600 hover:text-indigo-700 uppercase tracking-widest">
            Export Report &rarr;
        </button>
      </div>
    </div>
  );
};
