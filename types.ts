
export enum BuildingClass {
  CONDO = 'CONDO',
  COOP = 'COOP',
  SFH = '1-FAMILY RESIDENTIAL',
  TWO_FAMILY = '2-FAMILY RESIDENTIAL',
  THREE_FAMILY = '3-FAMILY RESIDENTIAL'
}

export interface SalesRecord {
  sale_id: string;
  sale_date: string;
  sale_price: number;
  address_raw: string;
  borough: string;
  neighborhood: string;
  zip: string;
  building_class: string;
  gross_sqft: number;
  ppsf: number; // Price per square foot
  distance?: number; // Calculated distance from target
  similarityScore?: number;
}

export interface MarketStats {
  median_price: number;
  median_ppsf: number;
  sales_count: number;
  ppsf_distribution: {
    p25: number;
    p50: number;
    p75: number;
  };
  trend_series: {
    date: string;
    median_ppsf: number;
    volume: number;
  }[];
}

export interface ValuationEstimate {
  p25: number;
  p50: number;
  p75: number;
  confidence: number;
  notes: string;
  comps: SalesRecord[];
}

export interface TargetProperty {
  address: string;
  zip: string;
  building_class: string;
  gross_sqft: number;
  neighborhood?: string;
}
