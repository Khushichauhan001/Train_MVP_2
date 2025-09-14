// API Service for R-Vision Frontend
// Handles all communication with Flask backend

import axios from 'axios';
import React from 'react';

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

// Create axios instance with default config
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`🔗 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const APIService = {
  // Health check
  async healthCheck() {
    try {
      const response = await api.get('/api/health');
      return response.data;
    } catch (error) {
      throw new Error('Backend service unavailable');
    }
  },

  // Get complete network state
  async getNetworkState() {
    const response = await api.get('/api/network/state');
    return response.data;
  },

  // Get all trains
  async getTrains() {
    const response = await api.get('/api/trains');
    return response.data;
  },

  // Get all stations
  async getStations() {
    const response = await api.get('/api/stations');
    return response.data;
  },

  // Get all alerts
  async getAlerts() {
    const response = await api.get('/api/alerts');
    return response.data;
  },

  // Create new alert
  async createAlert(alertData: {
    event_type: string;
    location: string;
    train_id?: string;
    delay_minutes?: number;
    reason?: string;
    track_id?: string;
    platform_number?: number;
    estimated_duration?: number;
  }) {
    const response = await api.post('/api/alerts', alertData);
    return response.data;
  },

  // Get recommendations
  async getRecommendations() {
    const response = await api.get('/api/recommendations');
    return response.data;
  },

  // Apply or reject recommendation
  async applyRecommendation(recommendationId: string, approved: boolean = true) {
    const response = await api.post(`/api/recommendations/${recommendationId}/apply`, {
      approved
    });
    return response.data;
  },

  // Run what-if simulation
  async runWhatIfSimulation(recommendationId: string) {
    const response = await api.post('/api/simulation/what-if', {
      recommendation_id: recommendationId
    });
    return response.data;
  },

  // Update train position (for animation)
  async updateTrainPosition(trainId: string, position: any) {
    const response = await api.put(`/api/trains/${trainId}/position`, {
      position
    });
    return response.data;
  },

  // Trigger demo scenarios
  async triggerDemoScenario(scenario: 'vande_bharat_delay' | 'track_blockage' | 'platform_issue') {
    const response = await api.post('/api/demo/scenario', {
      scenario
    });
    return response.data;
  },

  // Get performance analytics
  async getAnalytics() {
    const response = await api.get('/api/analytics/performance');
    return response.data;
  }
};

// Export individual functions for convenience
export const {
  healthCheck,
  getNetworkState,
  getTrains,
  getStations,
  getAlerts,
  createAlert,
  getRecommendations,
  applyRecommendation,
  runWhatIfSimulation,
  updateTrainPosition,
  triggerDemoScenario,
  getAnalytics
} = APIService;

// Network status hook for React components
export const useNetworkStatus = () => {
  const [isOnline, setIsOnline] = React.useState(true);
  const [lastChecked, setLastChecked] = React.useState<Date>(new Date());

  React.useEffect(() => {
    const checkConnection = async () => {
      try {
        await healthCheck();
        setIsOnline(true);
      } catch {
        setIsOnline(false);
      }
      setLastChecked(new Date());
    };

    // Check immediately
    checkConnection();

    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000);

    return () => clearInterval(interval);
  }, []);

  return { isOnline, lastChecked };
};

// Error handler utility
export const handleAPIError = (error: any) => {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      // Server responded with error status
      return error.response.data?.error || error.message;
    } else if (error.request) {
      // Request made but no response received
      return 'Network error - please check your connection';
    } else {
      // Something else happened
      return error.message;
    }
  }
  return 'An unexpected error occurred';
};

export default APIService;
