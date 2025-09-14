import React, { useState, useEffect } from 'react';
import './App.css';
import { 
  AlertTriangle, 
  Train, 
  MapPin, 
  Clock, 
  Activity,
  Play,
  Pause,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

import RailwayMap from './components/RailwayMap';
import AlertPanel from './components/AlertPanel';
import RecommendationPanel from './components/RecommendationPanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { APIService } from './services/api';

// Types for our data
interface Station {
  name: string;
  code: string;
  x: number;
  y: number;
  platforms: number;
  priority: number;
}

interface TrainData {
  train_id: string;
  name: string;
  type: string;
  route: string[];
  status: string;
  current_position: {
    station: string;
    progress: number;
  };
  schedule: Array<{
    station: string;
    arrival: string | null;
    departure: string | null;
    platform: number;
  }>;
}

interface Alert {
  id: number;
  event_type: string;
  location: string;
  timestamp: string;
  train_id?: string;
  delay_minutes?: number;
  reason?: string;
}

interface Recommendation {
  id: string;
  action: string;
  description: string;
  confidence: number;
  estimated_delay_reduction: number;
  status?: string;
}

interface NetworkState {
  stations: { [key: string]: Station };
  trains: TrainData[];
  alerts: Alert[];
  recommendations: Recommendation[];
}

function App() {
  const [networkState, setNetworkState] = useState<NetworkState>({
    stations: {},
    trains: [],
    alerts: [],
    recommendations: []
  });
  const [loading, setLoading] = useState(true);
  const [simulationRunning, setSimulationRunning] = useState(false);
  const [showAlertPanel, setShowAlertPanel] = useState(false);
  const [showRecommendations, setShowRecommendations] = useState(false);

  // Load initial network state
  useEffect(() => {
    loadNetworkState();
  }, []);

  // Auto-refresh network state every 5 seconds during simulation
  useEffect(() => {
    if (simulationRunning) {
      const interval = setInterval(() => {
        loadNetworkState();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [simulationRunning]);

  const loadNetworkState = async () => {
    try {
      const response = await APIService.getNetworkState();
      if (response.success) {
        setNetworkState(response.data);
      }
    } catch (error) {
      console.error('Failed to load network state:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlert = async (alertData: any) => {
    try {
      const response = await APIService.createAlert(alertData);
      if (response.success) {
        // Update state with new alert and recommendations
        setNetworkState(prev => ({
          ...prev,
          alerts: [...prev.alerts, response.data.alert],
          recommendations: [...prev.recommendations, ...response.data.recommendations]
        }));
        
        // Show recommendations if any were generated
        if (response.data.recommendations.length > 0) {
          setShowRecommendations(true);
        }
        
        setShowAlertPanel(false);
      }
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  const handleApplyRecommendation = async (recommendationId: string, approved: boolean) => {
    try {
      const response = await APIService.applyRecommendation(recommendationId, approved);
      if (response.success) {
        // Update recommendation status
        setNetworkState(prev => ({
          ...prev,
          recommendations: prev.recommendations.map(rec =>
            rec.id === recommendationId 
              ? { ...rec, status: approved ? 'applied' : 'rejected' }
              : rec
          )
        }));
      }
    } catch (error) {
      console.error('Failed to apply recommendation:', error);
    }
  };

  const triggerDemoScenario = async (scenario: 'vande_bharat_delay' | 'track_blockage' | 'platform_issue') => {
    try {
      const response = await APIService.triggerDemoScenario(scenario);
      if (response.success) {
        // Update state with demo data
        setNetworkState(prev => ({
          ...prev,
          alerts: [...prev.alerts, response.data.alert],
          recommendations: [...prev.recommendations, ...response.data.recommendations]
        }));
        setShowRecommendations(true);
      }
    } catch (error) {
      console.error('Failed to trigger demo scenario:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <Train className="animate-pulse" size={48} />
          <h2>Loading R-Vision Dashboard...</h2>
          <p>Initializing Delhi Railway Section</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-left">
          <Train size={32} />
          <div>
            <h1>R-Vision</h1>
            <p>AI-Powered Railway Operations</p>
          </div>
        </div>
        
        <div className="header-controls">
          <button 
            className="demo-btn"
            onClick={() => triggerDemoScenario('vande_bharat_delay')}
          >
            <AlertTriangle size={16} />
            Demo: Vande Bharat Delay
          </button>
          
          <button
            className="alert-btn"
            onClick={() => setShowAlertPanel(true)}
          >
            <AlertCircle size={16} />
            Add Alert
          </button>
          
          <div className="simulation-controls">
            <button
              className={`sim-btn ${simulationRunning ? 'active' : ''}`}
              onClick={() => setSimulationRunning(!simulationRunning)}
            >
              {simulationRunning ? <Pause size={16} /> : <Play size={16} />}
              {simulationRunning ? 'Pause' : 'Start'} Simulation
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-content">
        {/* Left Panel - Railway Map */}
        <div className="map-section">
          <div className="section-header">
            <MapPin size={20} />
            <h3>Delhi Railway Section</h3>
            <div className="train-count">
              {networkState.trains.length} trains active
            </div>
          </div>
          
          <RailwayMap
            stations={networkState.stations}
            trains={networkState.trains}
            alerts={networkState.alerts}
            simulationRunning={simulationRunning}
          />
        </div>

        {/* Right Panel - Status & Analytics */}
        <div className="status-section">
          <AnalyticsDashboard 
            trains={networkState.trains}
            alerts={networkState.alerts}
            recommendations={networkState.recommendations}
          />
          
          {/* Active Alerts */}
          <div className="alerts-widget">
            <div className="widget-header">
              <AlertTriangle size={18} />
              <h4>Active Alerts</h4>
              <span className="badge">{networkState.alerts.length}</span>
            </div>
            
            <div className="alerts-list">
              {networkState.alerts.slice(-3).map((alert) => (
                <div key={alert.id} className="alert-item">
                  <div className="alert-icon">
                    <AlertCircle size={16} />
                  </div>
                  <div className="alert-content">
                    <div className="alert-title">
                      {alert.event_type.replace('_', ' ').toUpperCase()}
                    </div>
                    <div className="alert-details">
                      {alert.location} - {alert.reason || 'No reason specified'}
                    </div>
                    <div className="alert-time">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              
              {networkState.alerts.length === 0 && (
                <div className="no-alerts">
                  <CheckCircle size={16} />
                  No active alerts
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="quick-actions">
            <h4>Quick Actions</h4>
            <div className="action-buttons">
              <button onClick={() => triggerDemoScenario('track_blockage')}>
                Track Blockage Demo
              </button>
              <button onClick={() => triggerDemoScenario('platform_issue')}>
                Platform Issue Demo
              </button>
              <button onClick={() => setShowRecommendations(true)}>
                View Recommendations
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals/Panels */}
      {showAlertPanel && (
        <AlertPanel
          onClose={() => setShowAlertPanel(false)}
          onSubmit={handleCreateAlert}
          stations={Object.keys(networkState.stations)}
          trains={networkState.trains}
        />
      )}

      {showRecommendations && networkState.recommendations.length > 0 && (
        <RecommendationPanel
          recommendations={networkState.recommendations}
          onClose={() => setShowRecommendations(false)}
          onApply={handleApplyRecommendation}
        />
      )}

      {/* Status Footer */}
      <footer className="app-footer">
        <div className="footer-status">
          <div className="status-item">
            <Activity size={16} />
            <span>System Status: </span>
            <span className="status-healthy">Operational</span>
          </div>
          <div className="status-item">
            <Clock size={16} />
            <span>Last Updated: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
