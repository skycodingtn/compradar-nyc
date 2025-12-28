
import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'estimate' | 'pulse';
  setActiveTab: (tab: 'estimate' | 'pulse') => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200">
                CR
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">CompRadar</h1>
                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-semibold -mt-1">NYC Real Estate Intelligence</p>
              </div>
            </div>
            
            <nav className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
              <button
                onClick={() => setActiveTab('estimate')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'estimate' 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Estimate & Comps
              </button>
              <button
                onClick={() => setActiveTab('pulse')}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                  activeTab === 'pulse' 
                  ? 'bg-white text-indigo-600 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Market Pulse
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sm text-slate-500">Data powered by NYC Open Data. Standardized by CompRadar Analysis Engine.</p>
        </div>
      </footer>
    </div>
  );
};
