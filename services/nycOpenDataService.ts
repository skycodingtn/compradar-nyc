
import { SalesRecord, TargetProperty, MarketStats, ValuationEstimate } from '../types';

/**
 * Real NYC Open Data Service using Socrata (SoQL)
 * Dataset: NYC Citywide Rolling Sales
 */
class NYCOpenDataService {
  private readonly BASE_URL = 'https://data.cityofnewyork.us/resource/734v-jeq5.json';

  private mapSocrataToRecord(item: any): SalesRecord {
    const price = parseFloat(item.sale_price) || 0;
    const sqft = parseFloat(item.gross_square_feet) || 0;
    return {
      sale_id: item.ext_id || Math.random().toString(36),
      sale_date: item.sale_date,
      sale_price: price,
      address_raw: item.address,
      borough: item.borough,
      neighborhood: item.neighborhood,
      zip: item.zip_code,
      building_class: item.building_class_category,
      gross_sqft: sqft,
      ppsf: sqft > 0 ? Math.round(price / sqft) : 0
    };
  }

  async getMarketStats(zip: string): Promise<MarketStats> {
    const query = `$where=zip_code='${zip}' AND sale_price > 10000&$limit=1000&$order=sale_date DESC`;
    const response = await fetch(`${this.BASE_URL}?${query}`);
    const data = await response.json();
    
    if (!data.length) throw new Error("No data found for this zip code.");

    const records = data.map(this.mapSocrataToRecord);
    const ppsfs = records.filter(r => r.ppsf > 0).map(r => r.ppsf).sort((a, b) => a - b);
    
    const median_ppsf = ppsfs[Math.floor(ppsfs.length / 2)] || 0;
    
    // Aggregate by month for trends
    const trends: Record<string, { sum: number, count: number }> = {};
    records.forEach(r => {
      const month = r.sale_date.slice(0, 7);
      if (!trends[month]) trends[month] = { sum: 0, count: 0 };
      if (r.ppsf > 0) {
        trends[month].sum += r.ppsf;
        trends[month].count += 1;
      }
    });

    const trend_series = Object.entries(trends).map(([date, val]) => ({
      date,
      median_ppsf: Math.round(val.sum / val.count),
      volume: val.count
    })).sort((a, b) => a.date.localeCompare(b.date));

    return {
      median_price: records.reduce((acc, curr) => acc + curr.sale_price, 0) / records.length,
      median_ppsf,
      sales_count: records.length,
      ppsf_distribution: {
        p25: ppsfs[Math.floor(ppsfs.length * 0.25)] || 0,
        p50: median_ppsf,
        p75: ppsfs[Math.floor(ppsfs.length * 0.75)] || 0,
      },
      trend_series
    };
  }

  async estimateProperty(target: TargetProperty): Promise<ValuationEstimate> {
    // Search by neighborhood and building class for higher accuracy
    const query = `$where=neighborhood='${target.neighborhood}' AND sale_price > 50000 AND gross_square_feet > 100&$limit=500&$order=sale_date DESC`;
    const response = await fetch(`${this.BASE_URL}?${query}`);
    const data = await response.json();
    
    const records = data.map(this.mapSocrataToRecord);

    const scoredComps = records.map(comp => {
      let score = 0;
      const classMatch = comp.building_class.includes(target.building_class.split(' ')[0]) ? 1.0 : 0.3;
      const sizeSimilarity = Math.exp(-Math.abs(comp.gross_sqft - target.gross_sqft) / target.gross_sqft);
      const saleDate = new Date(comp.sale_date).getTime();
      const recency = Math.max(0, 1 - (Date.now() - saleDate) / (1000 * 60 * 60 * 24 * 365 * 1.5));

      score = (classMatch * 0.45) + (sizeSimilarity * 0.35) + (recency * 0.20);
      return { ...comp, similarityScore: Math.round(score * 100) };
    });

    const topComps = scoredComps.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 10);
    
    if (!topComps.length) throw new Error("Insufficient comparables found.");

    const totalWeight = topComps.reduce((acc, curr) => acc + curr.similarityScore, 0);
    const weightedPpsf = topComps.reduce((acc, curr) => acc + (curr.ppsf * curr.similarityScore), 0) / totalWeight;

    const p50 = weightedPpsf * target.gross_sqft;
    
    return {
      p25: p50 * 0.90,
      p50: p50,
      p75: p50 * 1.10,
      confidence: Math.round(Math.min(98, (totalWeight / topComps.length) + 5)),
      notes: `Analyzed ${records.length} recent sales in ${target.neighborhood}. Using top ${topComps.length} most similar assets for valuation.`,
      comps: topComps
    };
  }
}

export const nycService = new NYCOpenDataService();
