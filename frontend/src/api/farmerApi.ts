import apiClient from './apiClient';

export interface FarmerProfile {
  id: string;
  user_id: string;
  full_name?: string;
  phone?: string;
  email?: string;
  date_of_birth?: string;
  gender?: string;
  state?: string;
  district?: string;
  village?: string;
  land_size?: number;
  soil_type?: string;
  primary_crop?: string;
  irrigation_type?: string;
  created_at: string;
  updated_at: string;
}

export interface Field {
  id: string;
  farmer_id: string;
  field_name: string;
  crop?: string;
  acreage?: number;
  soil_type?: string;
  irrigation_type?: string;
  latitude?: number;
  longitude?: number;
  planting_date?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export const farmerApi = {
  getProfile: async (): Promise<FarmerProfile> => {
    const res = await apiClient.get('/farmers/me');
    return res.data.data;
  },

  updateProfile: async (data: Partial<FarmerProfile>): Promise<FarmerProfile> => {
    const res = await apiClient.put('/farmers/me', data);
    return res.data.data;
  },

  uploadAvatar: async (file: File): Promise<{ avatar_url: string }> => {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await apiClient.post('/farmers/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data.data;
  },

  updateUser: async (data: { name?: string; phone?: string }) => {
    const res = await apiClient.put('/users/me', data);
    return res.data.data;
  },

  getFields: async (): Promise<Field[]> => {
    const res = await apiClient.get('/fields');
    return res.data.data;
  },

  getField: async (id: string): Promise<Field> => {
    const res = await apiClient.get(`/fields/${id}`);
    return res.data.data;
  },

  createField: async (data: Partial<Field>): Promise<Field> => {
    const res = await apiClient.post('/fields', data);
    return res.data.data;
  },

  updateField: async (id: string, data: Partial<Field>): Promise<Field> => {
    const res = await apiClient.put(`/fields/${id}`, data);
    return res.data.data;
  },

  deleteField: async (id: string): Promise<void> => {
    await apiClient.delete(`/fields/${id}`);
  },
};
