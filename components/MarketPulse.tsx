
import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { nycService } from '../services/nycOpenDataService';
import { MarketStats } from '../types';
import { Icons } from '../constants';

export const MarketPulse: React.FC = () => {
  const [zip, setZip] = useState('10025');
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const result = await nycService.getMarketStats(zip);
      setStats(result);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Market Pulse Overview</h2>
          <p className="text-sm text-slate-500">Macro trends and aggregated statistics for selected area.</p>
        </div>
        <div className="flex items-center space-x-2">
          <input 
            type="text" 
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            placeholder="Enter Zip Code"
            className="border border-slate-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-32"
          />
          <button 
            onClick={fetchStats}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
          >
            Update
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Median Sale Price" value={formatCurrency(stats.median_price)} icon={<Icons.Map />} trend="+4.2%" />
          <StatCard title="Median PPSF" value={`$${Math.round(stats.median_ppsf)}`} icon={<Icons.Trending />} trend="+2.1%" />
          <StatCard title="Sales Count (LTM)" value={stats.sales_count.toString()} icon={<Icons.Check />} trend="-1.5%" />
          <StatCard title="Market Heat" value="Stable" icon={<Icons.Info />} trend="Neutral" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-6 uppercase tracking-wider">PPSF Trend (Monthly)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.trend_series}>
                <defs>
                  <linearGradient id="colorPpsf" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" hide />
                <YAxis hide domain={['auto', 'auto']} />
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: any) => [`$${Math.round(value)}`, 'PPSF']}
                />
                <Area type="monotone" dataKey="median_ppsf" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorPpsf)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-sm font-bold text-slate-900 mb-6 uppercase tracking-wider">Transaction Volume</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats?.trend_series}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" hide />
                <YAxis hide />
                <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{fill: '#f8fafc'}}
                />
                <Bar dataKey="volume" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, trend }: { title: string; value: string; icon: React.ReactNode, trend: string }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-start space-x-4">
    <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
      {icon}
    </div>
    <div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{title}</p>
      <div className="flex items-baseline space-x-2">
        <h4 className="text-2xl font-bold text-slate-900">{value}</h4>
        <span className={`text-[10px] font-bold ${trend.startsWith('+') ? 'text-emerald-600' : 'text-slate-400'}`}>
          {trend}
        </span>
      </div>
    </div>
  </div>
);
