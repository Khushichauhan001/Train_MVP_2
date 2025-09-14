import React from 'react';
import { X, CheckCircle, XCircle, Brain, Clock, TrendingUp } from 'lucide-react';

interface Recommendation {
  id: string;
  action: string;
  description: string;
  confidence: number;
  estimated_delay_reduction: number;
  status?: string;
}

interface RecommendationPanelProps {
  recommendations: Recommendation[];
  onClose: () => void;
  onApply: (id: string, approved: boolean) => void;
}

const RecommendationPanel: React.FC<RecommendationPanelProps> = ({ 
  recommendations, 
  onClose, 
  onApply 
}) => {
  const pendingRecommendations = recommendations.filter(rec => !rec.status);

  return (
    <div className="modal-overlay">
      <div className="modal-content recommendation-panel">
        <div className="modal-header">
          <h3><Brain size={20} /> AI Recommendations</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <div className="recommendations-list">
          {pendingRecommendations.map((recommendation) => (
            <div key={recommendation.id} className="recommendation-card">
              <div className="recommendation-header">
                <div className="action-badge">
                  {recommendation.action.replace('_', ' ').toUpperCase()}
                </div>
                <div className="confidence-score">
                  <span className="confidence-label">Confidence:</span>
                  <span className={`confidence-value ${
                    recommendation.confidence >= 0.8 ? 'high' : 
                    recommendation.confidence >= 0.6 ? 'medium' : 'low'
                  }`}>
                    {Math.round(recommendation.confidence * 100)}%
                  </span>
                </div>
              </div>
              
              <div className="recommendation-content">
                <p className="recommendation-description">
                  {recommendation.description}
                </p>
                
                <div className="recommendation-metrics">
                  <div className="metric">
                    <Clock size={16} />
                    <span>Estimated Delay Reduction: {Math.round(recommendation.estimated_delay_reduction)} minutes</span>
                  </div>
                  <div className="metric">
                    <TrendingUp size={16} />
                    <span>Network Efficiency Gain: ~15%</span>
                  </div>
                </div>
              </div>
              
              <div className="recommendation-actions">
                <button 
                  className="btn-reject"
                  onClick={() => onApply(recommendation.id, false)}
                >
                  <XCircle size={16} />
                  Override
                </button>
                <button 
                  className="btn-accept"
                  onClick={() => onApply(recommendation.id, true)}
                >
                  <CheckCircle size={16} />
                  Accept & Apply
                </button>
              </div>
            </div>
          ))}
          
          {pendingRecommendations.length === 0 && (
            <div className="no-recommendations">
              <Brain size={32} />
              <h4>No Pending Recommendations</h4>
              <p>All AI suggestions have been processed.</p>
            </div>
          )}
        </div>

        {recommendations.filter(r => r.status).length > 0 && (
          <div className="processed-recommendations">
            <h4>Recently Processed</h4>
            {recommendations.filter(r => r.status).slice(-3).map(rec => (
              <div key={rec.id} className={`processed-item ${rec.status}`}>
                <span className="action">{rec.action.replace('_', ' ')}</span>
                <span className={`status ${rec.status}`}>
                  {rec.status === 'applied' ? 'Applied' : 'Rejected'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RecommendationPanel;
