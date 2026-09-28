import apiClient from './apiClient';

export interface DiseaseAnalysis {
  id: number;
  farmer_id: number;
  field_id?: number;
  image_url?: string;
  crop: string;
  predicted_disease?: string;
  confidence?: number;
  severity?: string;
  symptoms?: string;
  recommendation?: string;
  status: string;
  created_at: string;
}

export interface FertilizerRecommendation {
  id: number;
  farmer_id: number;
  field_id?: number;
  crop: string;
  soil_type?: string;
  growth_stage?: string;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  recommendation?: string;
  status: string;
  created_at: string;
}

export const diseaseApi = {
  analyze: async (formData: FormData): Promise<DiseaseAnalysis> => {
    const res = await apiClient.post('/disease/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },

  getHistory: async (): Promise<DiseaseAnalysis[]> => {
    const res = await apiClient.get('/disease/history');
    return res.data.data;
  },

  getAnalysis: async (id: number): Promise<DiseaseAnalysis> => {
    const res = await apiClient.get(`/disease/${id}`);
    return res.data.data;
  },
};

export const fertilizerApi = {
  recommend: async (data: {
    field_id?: number;
    crop: string;
    soil_type: string;
    growth_stage: string;
  }): Promise<FertilizerRecommendation> => {
    const res = await apiClient.post('/fertilizer/recommend', data);
    return res.data.data;
  },

  getHistory: async (): Promise<FertilizerRecommendation[]> => {
    const res = await apiClient.get('/fertilizer/history');
    return res.data.data;
  },
};
