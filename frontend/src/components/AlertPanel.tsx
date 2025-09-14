import React, { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';

interface AlertPanelProps {
  onClose: () => void;
  onSubmit: (alertData: any) => void;
  stations: string[];
  trains: any[];
}

const AlertPanel: React.FC<AlertPanelProps> = ({ onClose, onSubmit, stations, trains }) => {
  const [formData, setFormData] = useState({
    event_type: 'train_delay',
    location: '',
    train_id: '',
    delay_minutes: 20,
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content alert-panel">
        <div className="modal-header">
          <h3><AlertCircle size={20} /> Create Alert</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Type</label>
            <select 
              value={formData.event_type} 
              onChange={(e) => setFormData({...formData, event_type: e.target.value})}
            >
              <option value="train_delay">Train Delay</option>
              <option value="track_blockage">Track Blockage</option>
              <option value="platform_unavailable">Platform Unavailable</option>
            </select>
          </div>

          <div className="form-group">
            <label>Location</label>
            <select 
              value={formData.location} 
              onChange={(e) => setFormData({...formData, location: e.target.value})}
              required
            >
              <option value="">Select Station</option>
              {stations.map(station => (
                <option key={station} value={station}>{station}</option>
              ))}
            </select>
          </div>

          {formData.event_type === 'train_delay' && (
            <>
              <div className="form-group">
                <label>Train</label>
                <select 
                  value={formData.train_id} 
                  onChange={(e) => setFormData({...formData, train_id: e.target.value})}
                >
                  <option value="">Select Train</option>
                  {trains.map(train => (
                    <option key={train.train_id} value={train.train_id}>
                      {train.name} ({train.train_id})
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Delay (minutes)</label>
                <input 
                  type="number" 
                  value={formData.delay_minutes}
                  onChange={(e) => setFormData({...formData, delay_minutes: parseInt(e.target.value)})}
                  min="5"
                  max="120"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label>Reason (optional)</label>
            <input 
              type="text" 
              value={formData.reason}
              onChange={(e) => setFormData({...formData, reason: e.target.value})}
              placeholder="Signal failure, technical issue, etc."
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create Alert
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AlertPanel;
