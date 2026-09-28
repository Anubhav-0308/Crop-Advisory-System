import apiClient from './apiClient';

export interface Mandi {
  id: number;
  name: string;
  state: string;
  district: string;
  latitude?: number;
  longitude?: number;
}

export interface Commodity {
  id: number;
  name: string;
  category?: string;
  unit: string;
}

export interface MandiPrice {
  id: number;
  mandi_id: number;
  mandi_name: string;
  commodity_id: number;
  commodity_name: string;
  date: string;
  min_price: number;
  max_price: number;
  modal_price: number;
  unit: string;
}

export interface PricePrediction {
  commodity_id: number;
  commodity_name: string;
  mandi_id: number;
  mandi_name: string;
  prediction_date: string;
  predicted_price: number;
  confidence: number;
  trend: string;
  trend_percent: number;
}

export interface MandiOpportunity {
  mandi_id: number;
  mandi_name: string;
  state: string;
  district: string;
  modal_price: number;
  estimated_revenue: number;
  transport_cost: number;
  net_revenue: number;
  distance_km: number;
  is_recommended: boolean;
}

export interface MarketOpportunityResponse {
  commodity_name: string;
  quantity_quintals: number;
  opportunities: MandiOpportunity[];
  recommended_mandi: string;
  recommendation_reason: string;
}

export const marketApi = {
  getMandis: async (state?: string): Promise<Mandi[]> => {
    const res = await apiClient.get('/market/mandis', { params: { state } });
    return res.data.data;
  },

  getCommodities: async (): Promise<Commodity[]> => {
    const res = await apiClient.get('/market/commodities');
    return res.data.data;
  },

  getPrices: async (params: {
    commodity_id?: number;
    mandi_id?: number;
    from_date?: string;
    to_date?: string;
  }): Promise<MandiPrice[]> => {
    const res = await apiClient.get('/market/prices', { params });
    return res.data.data;
  },

  getHistory: async (commodity_id: number, mandi_id: number, days?: number): Promise<MandiPrice[]> => {
    const res = await apiClient.get('/market/history', {
      params: { commodity_id, mandi_id, days },
    });
    return res.data.data;
  },

  getPrediction: async (commodity_id: number, mandi_id: number): Promise<PricePrediction> => {
    const res = await apiClient.get('/market/predictions', {
      params: { commodity_id, mandi_id },
    });
    return res.data.data;
  },

  calculateOpportunity: async (data: {
    commodity_id: number;
    quantity_quintals: number;
    origin_lat: number;
    origin_lon: number;
  }): Promise<MarketOpportunityResponse> => {
    const res = await apiClient.post('/market/opportunity', data);
    return res.data.data;
  },
};
