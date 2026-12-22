import apiClient from './apiClient';

export interface Scheme {
  id: string;
  name: string;
  description?: string;
  category?: string;
  state?: string;
  eligibility?: string;
  benefits?: string;
  documents_required?: string;
  application_process?: string;
  official_url?: string;
  is_active: boolean;
  created_at: string;
}

export interface WeatherDay {
  date: string;
  min_temp: number;
  max_temp: number;
  condition: string;
  icon: string;
  rainfall: number;
  humidity: number;
}

export interface WeatherData {
  location: string;
  temperature: number;
  feels_like: number;
  condition: string;
  icon: string;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  wind_direction: string;
  uv_index: number;
  visibility: number;
  forecast: WeatherDay[];
}

export interface Notification {
  id: string;
  farmer_id: string;
  title: string;
  message?: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export const schemeApi = {
  getSchemes: async (params?: { state?: string; category?: string; search?: string }): Promise<Scheme[]> => {
    const res = await apiClient.get('/schemes', { params });
    return res.data.data;
  },

  getEligibleSchemes: async (): Promise<Scheme[]> => {
    const res = await apiClient.get('/schemes/eligible');
    return res.data.data;
  },

  getScheme: async (id: string): Promise<Scheme> => {
    const res = await apiClient.get(`/schemes/${id}`);
    return res.data.data;
  },
};

export const weatherApi = {
  getCurrent: async (location?: string): Promise<WeatherData> => {
    const res = await apiClient.get('/weather/current', { params: { location } });
    return res.data.data;
  },

  getForecast: async (location?: string): Promise<WeatherDay[]> => {
    const res = await apiClient.get('/weather/forecast', { params: { location } });
    return res.data.data;
  },
};

export const notificationApi = {
  getAll: async (): Promise<Notification[]> => {
    const res = await apiClient.get('/notifications');
    return res.data.data;
  },

  markRead: async (id: string): Promise<Notification> => {
    const res = await apiClient.patch(`/notifications/${id}/read`);
    return res.data.data;
  },

  markAllRead: async (): Promise<void> => {
    await apiClient.patch('/notifications/read-all');
  },
};

export const dashboardApi = {
  getDashboard: async () => {
    const res = await apiClient.get('/dashboard');
    return res.data.data;
  },
};
