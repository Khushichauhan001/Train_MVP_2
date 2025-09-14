# R-Vision Backend API Server
# Flask API for Railway Operations Optimization

from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime, timedelta
import json

from delhi_railway_data import RailwayNetwork
from optimization_engine import OptimizationEngine

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Initialize the railway network and optimization engine
network = RailwayNetwork()
optimizer = OptimizationEngine(network)

@app.route('/api/health', methods=['GET'])
def health_check():
    """API health check endpoint"""
    return jsonify({
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "service": "R-Vision Backend API"
    })

@app.route('/api/network/state', methods=['GET'])
def get_network_state():
    """Get current network state including trains, stations, alerts"""
    try:
        state = network.get_network_state()
        return jsonify({
            "success": True,
            "data": state,
            "timestamp": datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/trains', methods=['GET'])
def get_trains():
    """Get all trains with current positions and schedules"""
    try:
        return jsonify({
            "success": True,
            "data": {
                "trains": network.trains,
                "train_types": network.train_types
            },
            "count": len(network.trains)
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/stations', methods=['GET'])
def get_stations():
    """Get all stations in the network"""
    try:
        return jsonify({
            "success": True,
            "data": {
                "stations": network.stations,
                "tracks": network.tracks
            },
            "count": len(network.stations)
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get all active alerts"""
    try:
        return jsonify({
            "success": True,
            "data": network.alerts,
            "count": len(network.alerts)
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/alerts', methods=['POST'])
def create_alert():
    """Create new alert for disruption reporting"""
    try:
        alert_data = request.get_json()
        
        # Validate required fields
        required_fields = ['event_type', 'location']
        for field in required_fields:
            if field not in alert_data:
                return jsonify({
                    "success": False,
                    "error": f"Missing required field: {field}"
                }), 400
        
        # Add the alert to network
        alert = network.add_alert(alert_data)
        
        # Detect conflicts and generate recommendations
        conflicts, recommendations = optimizer.detect_conflicts(alert_data)
        
        # Store conflicts and recommendations in network
        network.recommendations.extend(recommendations)
        
        return jsonify({
            "success": True,
            "data": {
                "alert": alert,
                "conflicts": conflicts,
                "recommendations": recommendations
            },
            "message": f"Alert created successfully. {len(conflicts)} conflicts detected."
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/recommendations', methods=['GET'])
def get_recommendations():
    """Get all recommendations"""
    try:
        return jsonify({
            "success": True,
            "data": network.recommendations,
            "count": len(network.recommendations)
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/recommendations/<recommendation_id>/apply', methods=['POST'])
def apply_recommendation(recommendation_id):
    """Apply or reject a recommendation"""
    try:
        data = request.get_json()
        approved = data.get('approved', True)
        
        result = optimizer.apply_recommendation(recommendation_id, approved)
        
        if result:
            return jsonify({
                "success": True,
                "data": result,
                "message": f"Recommendation {'applied' if approved else 'rejected'} successfully"
            })
        else:
            return jsonify({
                "success": False,
                "error": "Recommendation not found"
            }), 404
            
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/simulation/what-if', methods=['POST'])
def what_if_simulation():
    """Run what-if simulation for a recommendation"""
    try:
        data = request.get_json()
        recommendation_id = data.get('recommendation_id')
        
        # Find the recommendation
        recommendation = None
        for rec in network.recommendations:
            if rec['id'] == recommendation_id:
                recommendation = rec
                break
        
        if not recommendation:
            return jsonify({
                "success": False,
                "error": "Recommendation not found"
            }), 404
        
        # Simulate the outcome (simplified for MVP)
        simulation_result = {
            "recommendation_id": recommendation_id,
            "predicted_outcome": {
                "total_delay_reduction": recommendation.get('estimated_delay_reduction', 0),
                "affected_trains": [recommendation.get('target_train', 'Unknown')],
                "confidence": recommendation.get('confidence', 0.8),
                "implementation_time": "2-3 minutes",
                "side_effects": []
            },
            "timeline": [
                {
                    "time": "T+0 min",
                    "action": "Recommendation applied",
                    "status": "In Progress"
                },
                {
                    "time": "T+2 min",
                    "action": recommendation.get('description', 'Action executed'),
                    "status": "Completed"
                },
                {
                    "time": "T+5 min",
                    "action": "Network stabilized",
                    "status": "Success"
                }
            ]
        }
        
        return jsonify({
            "success": True,
            "data": simulation_result,
            "message": "What-if simulation completed"
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/trains/<train_id>/position', methods=['PUT'])
def update_train_position(train_id):
    """Update train position (for animation simulation)"""
    try:
        data = request.get_json()
        new_position = data.get('position')
        
        network.update_train_position(train_id, new_position)
        
        return jsonify({
            "success": True,
            "message": f"Position updated for train {train_id}"
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/demo/scenario', methods=['POST'])
def trigger_demo_scenario():
    """Trigger predefined demo scenarios for presentation"""
    try:
        scenario_type = request.get_json().get('scenario', 'vande_bharat_delay')
        
        demo_scenarios = {
            'vande_bharat_delay': {
                "event_type": "train_delay",
                "train_id": "22470",
                "location": "DLI",
                "delay_minutes": 25,
                "reason": "Signal failure",
                "priority": "HIGH"
            },
            'track_blockage': {
                "event_type": "track_blockage",
                "location": "ANVT",
                "track_id": "T2",
                "reason": "Maintenance work",
                "estimated_duration": 45
            },
            'platform_issue': {
                "event_type": "platform_unavailable",
                "location": "NDLS",
                "platform_number": 1,
                "reason": "Technical issue",
                "estimated_duration": 30
            }
        }
        
        if scenario_type not in demo_scenarios:
            return jsonify({
                "success": False,
                "error": "Unknown demo scenario"
            }), 400
        
        alert_data = demo_scenarios[scenario_type]
        
        # Create the alert
        alert = network.add_alert(alert_data)
        
        # Generate conflicts and recommendations
        conflicts, recommendations = optimizer.detect_conflicts(alert_data)
        network.recommendations.extend(recommendations)
        
        return jsonify({
            "success": True,
            "data": {
                "scenario": scenario_type,
                "alert": alert,
                "conflicts": conflicts,
                "recommendations": recommendations
            },
            "message": f"Demo scenario '{scenario_type}' triggered successfully"
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/api/analytics/performance', methods=['GET'])
def get_performance_analytics():
    """Get performance analytics for dashboard"""
    try:
        # Calculate basic analytics
        total_trains = len(network.trains)
        on_time_trains = len([t for t in network.trains if t['status'] == 'on_time'])
        delayed_trains = total_trains - on_time_trains
        
        total_alerts = len(network.alerts)
        resolved_recommendations = len([r for r in network.recommendations if r.get('status') == 'applied'])
        
        analytics = {
            "total_trains": total_trains,
            "on_time_percentage": (on_time_trains / total_trains * 100) if total_trains > 0 else 100,
            "delayed_trains": delayed_trains,
            "total_alerts": total_alerts,
            "recommendations_applied": resolved_recommendations,
            "average_delay_reduction": 18.5,  # Simulated value
            "network_efficiency": 87.3,  # Simulated value
            "last_updated": datetime.now().isoformat()
        }
        
        return jsonify({
            "success": True,
            "data": analytics
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

if __name__ == '__main__':
    print("🚂 Starting R-Vision Backend Server...")
    print("📍 Delhi Railway Section Data Loaded")
    print(f"🚆 {len(network.trains)} trains initialized")
    print(f"🏢 {len(network.stations)} stations configured")
    print("🔗 API available at: http://localhost:5000")
    print("📊 Health check: http://localhost:5000/api/health")
    
    app.run(debug=True, host='0.0.0.0', port=5000)
