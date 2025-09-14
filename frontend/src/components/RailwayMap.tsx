import React, { useEffect, useState } from 'react';
import { Train, MapPin, AlertTriangle } from 'lucide-react';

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
}

interface Alert {
  id: number;
  event_type: string;
  location: string;
  timestamp: string;
}

interface RailwayMapProps {
  stations: { [key: string]: Station };
  trains: TrainData[];
  alerts: Alert[];
  simulationRunning: boolean;
}

// Train type colors
const TRAIN_COLORS = {
  VANDE_BHARAT: '#dc2626', // Red
  RAJDHANI: '#2563eb',     // Blue
  SHATABDI: '#16a34a',     // Green
  MAIL_EXPRESS: '#ea580c', // Orange
  PASSENGER: '#eab308',    // Yellow
  GOODS: '#92400e'         // Brown
};

const RailwayMap: React.FC<RailwayMapProps> = ({ 
  stations, 
  trains, 
  alerts, 
  simulationRunning 
}) => {
  const [animatedPositions, setAnimatedPositions] = useState<{[key: string]: {x: number, y: number}}>({});

  // Calculate animated positions for trains
  useEffect(() => {
    if (!simulationRunning) return;

    const interval = setInterval(() => {
      const newPositions: {[key: string]: {x: number, y: number}} = {};
      
      trains.forEach(train => {
        const route = train.route;
        const currentStationIndex = route.indexOf(train.current_position.station);
        
        if (currentStationIndex >= 0 && currentStationIndex < route.length - 1) {
          const currentStation = stations[route[currentStationIndex]];
          const nextStation = stations[route[currentStationIndex + 1]];
          
          if (currentStation && nextStation) {
            // Interpolate position based on progress
            const progress = Math.min(train.current_position.progress + Math.random() * 0.1, 1);
            const x = currentStation.x + (nextStation.x - currentStation.x) * progress;
            const y = currentStation.y + (nextStation.y - currentStation.y) * progress;
            
            newPositions[train.train_id] = { x, y };
          }
        } else if (currentStationIndex >= 0) {
          // Train is at station
          const station = stations[route[currentStationIndex]];
          if (station) {
            newPositions[train.train_id] = { 
              x: station.x + Math.random() * 20 - 10, // Add slight variation
              y: station.y + Math.random() * 20 - 10 
            };
          }
        }
      });
      
      setAnimatedPositions(newPositions);
    }, 2000); // Update every 2 seconds

    return () => clearInterval(interval);
  }, [simulationRunning, trains, stations]);

  // Get station position with alert indicator
  const getStationAlerts = (stationCode: string) => {
    return alerts.filter(alert => alert.location === stationCode);
  };

  if (Object.keys(stations).length === 0) {
    return (
      <div className="railway-map loading">
        <div className="loading-message">
          <Train size={32} />
          <p>Loading railway network...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="railway-map">
      <svg width="100%" height="500" viewBox="0 0 1000 400">
        {/* Background Grid */}
        <defs>
          <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Railway Tracks */}
        {Object.values(stations).map((station, index) => {
          const nextStation = Object.values(stations)[index + 1];
          if (nextStation) {
            return (
              <line
                key={`track-${station.code}-${nextStation.code}`}
                x1={station.x}
                y1={station.y}
                x2={nextStation.x}
                y2={nextStation.y}
                stroke="#374151"
                strokeWidth="4"
                strokeDasharray="5,5"
                className="railway-track"
              />
            );
          }
          return null;
        })}
        
        {/* Stations */}
        {Object.values(stations).map((station) => {
          const stationAlerts = getStationAlerts(station.code);
          const hasAlert = stationAlerts.length > 0;
          
          return (
            <g key={station.code} className="station-group">
              {/* Station Circle */}
              <circle
                cx={station.x}
                cy={station.y}
                r={hasAlert ? 20 : 15}
                fill={hasAlert ? '#fef2f2' : '#f3f4f6'}
                stroke={hasAlert ? '#dc2626' : '#6b7280'}
                strokeWidth={hasAlert ? 3 : 2}
                className={`station ${hasAlert ? 'alert' : ''}`}
              />
              
              {/* Alert Indicator */}
              {hasAlert && (
                <circle
                  cx={station.x + 15}
                  cy={station.y - 15}
                  r="8"
                  fill="#dc2626"
                  className="alert-indicator pulsing"
                />
              )}
              
              {/* Station Icon */}
              <circle
                cx={station.x}
                cy={station.y}
                r="6"
                fill={hasAlert ? '#dc2626' : '#1f2937'}
              />
              
              {/* Station Label */}
              <text
                x={station.x}
                y={station.y + 35}
                textAnchor="middle"
                fontSize="12"
                fontWeight="bold"
                fill="#1f2937"
                className="station-label"
              >
                {station.code}
              </text>
              
              {/* Station Name */}
              <text
                x={station.x}
                y={station.y + 50}
                textAnchor="middle"
                fontSize="10"
                fill="#6b7280"
                className="station-name"
              >
                {station.name}
              </text>
              
              {/* Platform Count */}
              <text
                x={station.x}
                y={station.y - 25}
                textAnchor="middle"
                fontSize="9"
                fill="#9ca3af"
                className="platform-count"
              >
                {station.platforms}P
              </text>
            </g>
          );
        })}
        
        {/* Animated Trains */}
        {trains.map((train) => {
          const position = animatedPositions[train.train_id];
          if (!position) return null;
          
          const trainColor = TRAIN_COLORS[train.type as keyof typeof TRAIN_COLORS] || '#6b7280';
          const isDelayed = train.status !== 'on_time';
          
          return (
            <g key={train.train_id} className={`train-marker ${simulationRunning ? 'animated' : ''}`}>
              {/* Train Body */}
              <rect
                x={position.x - 8}
                y={position.y - 4}
                width="16"
                height="8"
                rx="4"
                fill={trainColor}
                stroke={isDelayed ? '#dc2626' : 'white'}
                strokeWidth={isDelayed ? 2 : 1}
                className="train-body"
              />
              
              {/* Train Direction Indicator */}
              <polygon
                points={`${position.x + 8},${position.y - 2} ${position.x + 12},${position.y} ${position.x + 8},${position.y + 2}`}
                fill={trainColor}
                className="train-direction"
              />
              
              {/* Status Indicator */}
              {isDelayed && (
                <circle
                  cx={position.x}
                  cy={position.y - 12}
                  r="4"
                  fill="#dc2626"
                  className="status-indicator pulsing"
                />
              )}
              
              {/* Train Label */}
              <text
                x={position.x}
                y={position.y + 20}
                textAnchor="middle"
                fontSize="8"
                fontWeight="bold"
                fill={trainColor}
                className="train-label"
              >
                {train.train_id}
              </text>
              
              {/* Hover Info */}
              <title>
                {train.name} ({train.train_id})
                Status: {train.status}
                Current: {train.current_position.station}
              </title>
            </g>
          );
        })}
        
        {/* Legend */}
        <g className="legend" transform="translate(20, 20)">
          <rect x="0" y="0" width="200" height="120" fill="rgba(255,255,255,0.9)" 
                stroke="#d1d5db" strokeWidth="1" rx="8"/>
          
          <text x="10" y="20" fontSize="12" fontWeight="bold" fill="#1f2937">
            Train Types
          </text>
          
          {Object.entries(TRAIN_COLORS).map(([type, color], index) => (
            <g key={type} transform={`translate(10, ${35 + index * 15})`}>
              <rect x="0" y="0" width="12" height="6" fill={color} rx="3"/>
              <text x="18" y="5" fontSize="9" fill="#374151">
                {type.replace('_', ' ')}
              </text>
            </g>
          ))}
        </g>
      </svg>
      
      {/* Status Info */}
      <div className="map-status">
        <div className="status-item">
          <MapPin size={16} />
          <span>{Object.keys(stations).length} Stations</span>
        </div>
        <div className="status-item">
          <Train size={16} />
          <span>{trains.length} Active Trains</span>
        </div>
        {alerts.length > 0 && (
          <div className="status-item alert">
            <AlertTriangle size={16} />
            <span>{alerts.length} Active Alerts</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RailwayMap;
