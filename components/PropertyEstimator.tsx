
import React, { useState } from 'react';
import { nycService } from '../services/nycOpenDataService';
import { TargetProperty, ValuationEstimate } from '../types';
import { ValuationCard } from './ValuationCard';
import { Icons, BUILDING_CLASSES, NEIGHBORHOODS } from '../constants';

export const PropertyEstimator: React.FC = () => {
  const [formData, setFormData] = useState<TargetProperty>({
    address: '225 West 86th St',
    zip: '10024',
    building_class: BUILDING_CLASSES[0],
    gross_sqft: 1200,
    neighborhood: 'UPPER WEST SIDE'
  });

  const [estimate, setEstimate] = useState<ValuationEstimate | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await nycService.estimateProperty(formData);
      setEstimate(result);
    } catch (err: any) {
      setError(err.message || "Failed to fetch data from NYC Open Data.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sticky top-24">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Property Details</h2>
          <form onSubmit={handleEstimate} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Subject Address</label>
              <input 
                type="text" 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-white"
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Zip Code</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  value={formData.zip}
                  onChange={(e) => setFormData({...formData, zip: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Gross SqFt</label>
                <input 
                  type="number" 
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  value={formData.gross_sqft}
                  onChange={(e) => setFormData({...formData, gross_sqft: parseInt(e.target.value) || 0})}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Neighborhood</label>
              <select 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                value={formData.neighborhood}
                onChange={(e) => setFormData({...formData, neighborhood: e.target.value})}
              >
                {NEIGHBORHOODS.map(nh => <option key={nh} value={nh}>{nh}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Building Type</label>
              <select 
                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                value={formData.building_class}
                onChange={(e) => setFormData({...formData, building_class: e.target.value})}
              >
                {BUILDING_CLASSES.map(bc => <option key={bc} value={bc}>{bc}</option>)}
              </select>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Icons.Search />
                  <span>Run Live Valuation</span>
                </>
              )}
            </button>
          </form>
          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600 text-xs font-medium">
              {error}
            </div>
          )}
        </div>
      </div>

      <div className="lg:col-span-8 space-y-8">
        {!estimate && !loading && (
          <div className="bg-slate-100 border-2 border-dashed border-slate-300 rounded-3xl h-64 flex flex-col items-center justify-center text-slate-400">
             <div className="mb-4 opacity-50 text-indigo-500"><Icons.Map /></div>
             <p className="font-medium">Enter property details to fetch real NYC Open Data sales</p>
             <p className="text-xs mt-2">Connecting to data.cityofnewyork.us...</p>
          </div>
        )}

        {(estimate || loading) && (
          <>
            <ValuationCard estimate={estimate!} target={formData} loading={loading} />
            
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top Comparable Sales (Live Feed)</h3>
                <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-1 rounded font-bold">REAL DATA</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    <tr>
                      <th className="px-6 py-4">Address</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-right">Sale Price</th>
                      <th className="px-6 py-4 text-right">PPSF</th>
                      <th className="px-6 py-4 text-right">Match</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? Array(5).fill(0).map((_, i) => (
                      <tr key={i} className="animate-pulse">
                        <td className="px-6 py-4 h-12 bg-slate-50/50"></td>
                        <td className="px-6 py-4 h-12"></td>
                        <td className="px-6 py-4 h-12 bg-slate-50/50"></td>
                        <td className="px-6 py-4 h-12"></td>
                        <td className="px-6 py-4 h-12 bg-slate-50/50"></td>
                      </tr>
                    )) : estimate?.comps.map((comp) => (
                      <tr key={comp.sale_id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="text-sm font-bold text-slate-900">{comp.address_raw}</div>
                          <div className="text-[10px] text-slate-500 font-medium uppercase tracking-tight">{comp.building_class} • {comp.gross_sqft} SqFt</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600">
                          {new Date(comp.sale_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-bold text-slate-900 text-right">
                          ${comp.sale_price.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 text-right">
                          ${Math.round(comp.ppsf)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end space-x-2">
                             <div className="w-12 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${comp.similarityScore}%` }}></div>
                             </div>
                             <span className="text-[10px] font-bold text-indigo-600">{comp.similarityScore}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
