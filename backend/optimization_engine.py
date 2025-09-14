# R-Vision Optimization Engine - Conflict Detection & Resolution

from datetime import datetime, timedelta
import math

class OptimizationEngine:
    def __init__(self, network):
        self.network = network
        
    def detect_conflicts(self, alert):
        """
        Detect potential conflicts based on the alert
        Returns list of conflicts and recommendations
        """
        conflicts = []
        recommendations = []
        
        if alert["event_type"] == "train_delay":
            conflicts, recommendations = self._handle_train_delay(alert)
        elif alert["event_type"] == "track_blockage":
            conflicts, recommendations = self._handle_track_blockage(alert)
        elif alert["event_type"] == "platform_unavailable":
            conflicts, recommendations = self._handle_platform_issue(alert)
            
        return conflicts, recommendations
    
    def _handle_train_delay(self, alert):
        """Handle train delay scenario - core optimization logic"""
        delayed_train_id = alert["train_id"]
        delay_minutes = alert["delay_minutes"]
        location = alert["location"]
        
        delayed_train = self.network.get_train_by_id(delayed_train_id)
        if not delayed_train:
            return [], []
        
        conflicts = []
        recommendations = []
        
        # Find potential conflicts with other trains
        affected_trains = self._find_affected_trains(delayed_train, delay_minutes, location)
        
        for affected_train in affected_trains:
            conflict = {
                "id": f"conflict_{len(conflicts) + 1}",
                "type": "schedule_conflict",
                "primary_train": delayed_train_id,
                "secondary_train": affected_train["train_id"],
                "location": self._find_conflict_location(delayed_train, affected_train, delay_minutes),
                "severity": self._calculate_conflict_severity(delayed_train, affected_train),
                "description": f"{delayed_train['name']} delay will cause conflict with {affected_train['name']}"
            }
            conflicts.append(conflict)
            
            # Generate recommendation based on train priorities
            recommendation = self._generate_priority_based_recommendation(
                delayed_train, affected_train, delay_minutes, conflict
            )
            recommendations.append(recommendation)
        
        return conflicts, recommendations
    
    def _find_affected_trains(self, delayed_train, delay_minutes, location):
        """Find trains that could be affected by the delay"""
        affected_trains = []
        delayed_route = delayed_train["route"]
        
        for train in self.network.trains:
            if train["train_id"] == delayed_train["train_id"]:
                continue
                
            # Check if trains share common stations/tracks
            if self._trains_share_path(delayed_train, train):
                # Simple conflict detection: check if timing overlap occurs
                if self._check_timing_overlap(delayed_train, train, delay_minutes):
                    affected_trains.append(train)
        
        return affected_trains
    
    def _trains_share_path(self, train1, train2):
        """Check if two trains share common stations"""
        route1_stations = set(train1["route"])
        route2_stations = set(train2["route"])
        return len(route1_stations.intersection(route2_stations)) > 0
    
    def _check_timing_overlap(self, delayed_train, other_train, delay_minutes):
        """Simplified timing overlap check"""
        # This is a simplified version - in reality would need complex scheduling logic
        # For MVP, we'll simulate realistic conflicts
        
        # Get train priorities
        delayed_priority = self.network.train_types[delayed_train["type"]]["priority"]
        other_priority = self.network.train_types[other_train["type"]]["priority"]
        
        # Higher priority trains (lower number) are more likely to cause conflicts
        if delayed_priority <= other_priority:
            return delay_minutes > 15  # Significant delay likely causes conflict
        
        return delay_minutes > 30  # Lower priority needs bigger delay to cause conflict
    
    def _find_conflict_location(self, train1, train2, delay_minutes):
        """Find the station where conflict is most likely"""
        common_stations = set(train1["route"]).intersection(set(train2["route"]))
        if common_stations:
            # Return the first common station (simplified)
            return list(common_stations)[0]
        return "Unknown"
    
    def _calculate_conflict_severity(self, train1, train2):
        """Calculate conflict severity based on train types"""
        priority1 = self.network.train_types[train1["type"]]["priority"]
        priority2 = self.network.train_types[train2["type"]]["priority"]
        
        # Both high priority trains = high severity
        if priority1 <= 2 and priority2 <= 2:
            return "HIGH"
        elif priority1 <= 3 or priority2 <= 3:
            return "MEDIUM"
        else:
            return "LOW"
    
    def _generate_priority_based_recommendation(self, delayed_train, affected_train, delay_minutes, conflict):
        """Generate intelligent recommendations based on train priorities"""
        delayed_priority = self.network.train_types[delayed_train["type"]]["priority"]
        affected_priority = self.network.train_types[affected_train["type"]]["priority"]
        
        recommendation = {
            "id": f"rec_{len(self.network.recommendations) + 1}",
            "conflict_id": conflict["id"],
            "type": "schedule_adjustment",
            "confidence": 0.85,
            "estimated_delay_reduction": 0
        }
        
        if delayed_priority < affected_priority:
            # Delayed train has higher priority - hold the lower priority train
            recommendation.update({
                "action": "hold_train",
                "target_train": affected_train["train_id"],
                "location": conflict["location"],
                "duration_minutes": min(delay_minutes + 5, 15),
                "description": f"Hold {affected_train['name']} at {conflict['location']} for {min(delay_minutes + 5, 15)} minutes to allow {delayed_train['name']} to pass",
                "rationale": f"{delayed_train['name']} has higher priority than {affected_train['name']}",
                "estimated_delay_reduction": delay_minutes * 0.7
            })
        else:
            # Affected train has higher priority - suggest alternative routing or timing
            if affected_train["type"] == "GOODS":
                recommendation.update({
                    "action": "reroute_train",
                    "target_train": delayed_train["train_id"],
                    "description": f"Reroute {delayed_train['name']} via alternate track to avoid delaying {affected_train['name']}",
                    "rationale": f"Minimize impact on higher priority {affected_train['name']}",
                    "estimated_delay_reduction": delay_minutes * 0.5
                })
            else:
                recommendation.update({
                    "action": "adjust_speed",
                    "target_train": delayed_train["train_id"],
                    "description": f"Increase {delayed_train['name']} speed by 10% on clear sections to minimize delay impact",
                    "rationale": f"Reduce cascading delays while respecting {affected_train['name']} schedule",
                    "estimated_delay_reduction": delay_minutes * 0.3
                })
        
        return recommendation
    
    def _handle_track_blockage(self, alert):
        """Handle track blockage scenarios"""
        conflicts = []
        recommendations = []
        
        blocked_track = alert.get("track_id", "")
        affected_trains = []
        
        # Find trains using the blocked track
        for train in self.network.trains:
            if self._train_uses_track(train, blocked_track):
                affected_trains.append(train)
        
        if affected_trains:
            conflict = {
                "id": f"blockage_conflict_{len(conflicts) + 1}",
                "type": "track_blockage",
                "affected_trains": [t["train_id"] for t in affected_trains],
                "location": alert["location"],
                "severity": "HIGH",
                "description": f"Track blockage at {alert['location']} affecting {len(affected_trains)} trains"
            }
            conflicts.append(conflict)
            
            recommendation = {
                "id": f"blockage_rec_{len(self.network.recommendations) + 1}",
                "conflict_id": conflict["id"],
                "action": "alternate_routing",
                "description": f"Divert affected trains via alternate route. Estimated additional delay: 15-20 minutes",
                "confidence": 0.75,
                "estimated_delay_reduction": 30
            }
            recommendations.append(recommendation)
        
        return conflicts, recommendations
    
    def _train_uses_track(self, train, track_id):
        """Check if train route uses specific track"""
        # Simplified - would need detailed track mapping in real system
        return True  # For MVP, assume all trains potentially affected
    
    def _handle_platform_issue(self, alert):
        """Handle platform unavailability"""
        conflicts = []
        recommendations = []
        
        station = alert["location"]
        platform = alert.get("platform_number")
        
        # Find trains scheduled to use this platform
        affected_trains = []
        for train in self.network.trains:
            for schedule_item in train["schedule"]:
                if (schedule_item["station"] == station and 
                    schedule_item.get("platform") == platform):
                    affected_trains.append(train)
        
        if affected_trains:
            conflict = {
                "id": f"platform_conflict_{len(conflicts) + 1}",
                "type": "platform_unavailable",
                "affected_trains": [t["train_id"] for t in affected_trains],
                "location": station,
                "platform": platform,
                "severity": "MEDIUM",
                "description": f"Platform {platform} at {station} unavailable"
            }
            conflicts.append(conflict)
            
            # Find available platforms
            available_platforms = self._find_available_platforms(station, platform)
            
            recommendation = {
                "id": f"platform_rec_{len(self.network.recommendations) + 1}",
                "conflict_id": conflict["id"],
                "action": "platform_reassignment",
                "description": f"Reassign affected trains to platforms {', '.join(map(str, available_platforms))}",
                "confidence": 0.90,
                "estimated_delay_reduction": 10
            }
            recommendations.append(recommendation)
        
        return conflicts, recommendations
    
    def _find_available_platforms(self, station, unavailable_platform):
        """Find available platforms at a station"""
        station_info = self.network.stations.get(station, {})
        total_platforms = station_info.get("platforms", 6)
        
        # Simple logic: return other platform numbers
        available = []
        for i in range(1, total_platforms + 1):
            if i != unavailable_platform:
                available.append(i)
                if len(available) >= 2:  # Return top 2 alternatives
                    break
        
        return available
    
    def apply_recommendation(self, recommendation_id, approved=True):
        """Apply approved recommendation to the network"""
        for rec in self.network.recommendations:
            if rec["id"] == recommendation_id:
                if approved:
                    rec["status"] = "applied"
                    self._execute_recommendation(rec)
                else:
                    rec["status"] = "rejected"
                return rec
        return None
    
    def _execute_recommendation(self, recommendation):
        """Execute the approved recommendation"""
        action = recommendation["action"]
        
        if action == "hold_train":
            target_train = recommendation["target_train"]
            train = self.network.get_train_by_id(target_train)
            if train:
                train["status"] = "holding"
                train["hold_location"] = recommendation["location"]
                train["hold_duration"] = recommendation["duration_minutes"]
        
        elif action == "reroute_train":
            target_train = recommendation["target_train"]
            train = self.network.get_train_by_id(target_train)
            if train:
                train["status"] = "rerouted"
        
        elif action == "adjust_speed":
            target_train = recommendation["target_train"]
            train = self.network.get_train_by_id(target_train)
            if train:
                train["status"] = "speed_adjusted"
        
        # Add to recommendations history
        recommendation["executed_at"] = datetime.now().isoformat()
