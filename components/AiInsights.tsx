
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { ValuationEstimate, TargetProperty } from '../types';

interface AiInsightsProps {
  estimate: ValuationEstimate;
  target: TargetProperty;
}

export const AiInsights: React.FC<AiInsightsProps> = ({ estimate, target }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateAnalysis = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: (process.env.API_KEY as string) });
      const prompt = `
        Act as a high-end NYC real estate appraiser. 
        Analyze this property:
        Address: ${target.address}
        Neighborhood: ${target.neighborhood}
        Type: ${target.building_class}
        Size: ${target.gross_sqft} sqft
        Estimated Value: $${estimate.p50.toLocaleString()}
        
        Key Comps:
        ${estimate.comps.slice(0, 3).map(c => `- ${c.address_raw}: $${c.sale_price.toLocaleString()} (${c.ppsf}/sqft)`).join('\n')}
        
        Provide a concise "Broker's Analysis" (max 150 words) explaining why this valuation is appropriate based on the market conditions and comps provided. Be professional and data-driven.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setAnalysis(response.text || "Unable to generate analysis at this time.");
    } catch (err) {
      console.error(err);
      setAnalysis("Error connecting to AI engine. Please ensure API settings are correct.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6 border-t border-slate-100 pt-6">
      {!analysis && !loading ? (
        <button 
          onClick={generateAnalysis}
          className="flex items-center space-x-2 text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-80 transition-opacity"
        >
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span>Get AI Market Insights</span>
        </button>
      ) : (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6 border border-indigo-100/50 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3">
             <div className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Powered by Gemini AI</div>
          </div>
          <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-widest mb-3 flex items-center">
             <span className="mr-2">✨</span> Broker's Analysis
          </h4>
          {loading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-3 bg-indigo-200/50 rounded w-full"></div>
              <div className="h-3 bg-indigo-200/50 rounded w-5/6"></div>
              <div className="h-3 bg-indigo-200/50 rounded w-4/6"></div>
            </div>
          ) : (
            <p className="text-sm text-slate-700 leading-relaxed italic">
              "{analysis}"
            </p>
          )}
        </div>
      )}
    </div>
  );
};
