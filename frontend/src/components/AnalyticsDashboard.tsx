import React from 'react';
import { BarChart3, TrendingUp, Clock, AlertTriangle } from 'lucide-react';

interface AnalyticsDashboardProps {
  trains: any[];
  alerts: any[];
  recommendations: any[];
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ 
  trains, 
  alerts, 
  recommendations 
}) => {
  const onTimeTrains = trains.filter(t => t.status === 'on_time').length;
  const onTimePercentage = trains.length > 0 ? Math.round((onTimeTrains / trains.length) * 100) : 100;
  const appliedRecommendations = recommendations.filter(r => r.status === 'applied').length;

  return (
    <div className="analytics-dashboard">
      <div className="dashboard-header">
        <BarChart3 size={20} />
        <h3>Network Performance</h3>
      </div>
      
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon on-time">
            <Clock size={24} />
          </div>
          <div className="metric-content">
            <div className="metric-value">{onTimePercentage}%</div>
            <div className="metric-label">On-Time Performance</div>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-icon active">
            <TrendingUp size={24} />
          </div>
          <div className="metric-content">
            <div className="metric-value">{trains.length}</div>
            <div className="metric-label">Active Trains</div>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-icon alerts">
            <AlertTriangle size={24} />
          </div>
          <div className="metric-content">
            <div className="metric-value">{alerts.length}</div>
            <div className="metric-label">Active Alerts</div>
          </div>
        </div>
        
        <div className="metric-card">
          <div className="metric-icon recommendations">
            <BarChart3 size={24} />
          </div>
          <div className="metric-content">
            <div className="metric-value">{appliedRecommendations}</div>
            <div className="metric-label">Applied Recommendations</div>
          </div>
        </div>
      </div>

      <div className="efficiency-indicator">
        <h4>Network Efficiency</h4>
        <div className="efficiency-bar">
          <div 
            className="efficiency-fill" 
            style={{width: `${Math.max(60, onTimePercentage)}%`}}
          ></div>
        </div>
        <div className="efficiency-text">
          {Math.max(60, onTimePercentage)}% - {onTimePercentage >= 85 ? 'Excellent' : onTimePercentage >= 70 ? 'Good' : 'Needs Attention'}
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
