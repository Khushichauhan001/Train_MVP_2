# Delhi Railway Section - Simulated Data for R-Vision MVP

from datetime import datetime, timedelta
import json

# Delhi Railway Section - Major stations and their coordinates
STATIONS = {
    "NDLS": {"name": "New Delhi", "code": "NDLS", "x": 100, "y": 300, "platforms": 16, "priority": 1},
    "DLI": {"name": "Delhi Junction", "code": "DLI", "x": 200, "y": 280, "platforms": 12, "priority": 2},
    "ANVT": {"name": "Anand Vihar Terminal", "code": "ANVT", "x": 400, "y": 250, "platforms": 8, "priority": 3},
    "GZB": {"name": "Ghaziabad", "code": "GZB", "x": 500, "y": 200, "platforms": 6, "priority": 4},
    "CNB": {"name": "Kanpur Central", "code": "CNB", "x": 700, "y": 150, "platforms": 10, "priority": 3},
    "PRYJ": {"name": "Prayagraj Junction", "code": "PRYJ", "x": 900, "y": 100, "platforms": 8, "priority": 3}
}

# Track connections between stations (simplified)
TRACKS = [
    {"from": "NDLS", "to": "DLI", "distance": 15, "max_speed": 80, "track_id": "T1"},
    {"from": "DLI", "to": "ANVT", "distance": 25, "max_speed": 100, "track_id": "T2"},
    {"from": "ANVT", "to": "GZB", "distance": 20, "max_speed": 110, "track_id": "T3"},
    {"from": "GZB", "to": "CNB", "distance": 180, "max_speed": 130, "track_id": "T4"},
    {"from": "CNB", "to": "PRYJ", "distance": 200, "max_speed": 130, "track_id": "T5"}
]

# Train types and their priorities
TRAIN_TYPES = {
    "VANDE_BHARAT": {"priority": 1, "color": "red", "max_speed": 160, "type": "Express"},
    "RAJDHANI": {"priority": 2, "color": "blue", "max_speed": 140, "type": "Express"},
    "SHATABDI": {"priority": 3, "color": "green", "max_speed": 130, "type": "Express"},
    "MAIL_EXPRESS": {"priority": 4, "color": "orange", "max_speed": 110, "type": "Express"},
    "PASSENGER": {"priority": 5, "color": "yellow", "max_speed": 80, "type": "Passenger"},
    "GOODS": {"priority": 6, "color": "brown", "max_speed": 60, "type": "Goods"}
}

# Sample train schedules for Delhi section
def get_initial_train_schedule():
    base_time = datetime.now().replace(hour=8, minute=0, second=0, microsecond=0)
    
    trains = [
        {
            "train_id": "22470",
            "name": "Vande Bharat Express",
            "type": "VANDE_BHARAT",
            "route": ["NDLS", "DLI", "ANVT", "GZB", "CNB"],
            "schedule": [
                {"station": "NDLS", "arrival": None, "departure": base_time.strftime("%H:%M"), "platform": 1},
                {"station": "DLI", "arrival": (base_time + timedelta(minutes=12)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(minutes=15)).strftime("%H:%M"), "platform": 3},
                {"station": "ANVT", "arrival": (base_time + timedelta(minutes=35)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(minutes=38)).strftime("%H:%M"), "platform": 2},
                {"station": "GZB", "arrival": (base_time + timedelta(minutes=55)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(minutes=58)).strftime("%H:%M"), "platform": 1},
                {"station": "CNB", "arrival": (base_time + timedelta(hours=2, minutes=30)).strftime("%H:%M"), 
                 "departure": None, "platform": 5}
            ],
            "status": "on_time",
            "current_position": {"station": "NDLS", "progress": 0}
        },
        {
            "train_id": "12430",
            "name": "Rajdhani Express",
            "type": "RAJDHANI",
            "route": ["CNB", "GZB", "ANVT", "DLI", "NDLS"],
            "schedule": [
                {"station": "CNB", "arrival": None, "departure": (base_time + timedelta(minutes=30)).strftime("%H:%M"), "platform": 2},
                {"station": "GZB", "arrival": (base_time + timedelta(hours=2)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(hours=2, minutes=3)).strftime("%H:%M"), "platform": 2},
                {"station": "ANVT", "arrival": (base_time + timedelta(hours=2, minutes=25)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(hours=2, minutes=28)).strftime("%H:%M"), "platform": 3},
                {"station": "DLI", "arrival": (base_time + timedelta(hours=2, minutes=50)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(hours=2, minutes=53)).strftime("%H:%M"), "platform": 4},
                {"station": "NDLS", "arrival": (base_time + timedelta(hours=3, minutes=5)).strftime("%H:%M"), 
                 "departure": None, "platform": 8}
            ],
            "status": "on_time",
            "current_position": {"station": "CNB", "progress": 0}
        },
        {
            "train_id": "12002",
            "name": "Shatabdi Express",
            "type": "SHATABDI",
            "route": ["NDLS", "DLI", "ANVT", "GZB"],
            "schedule": [
                {"station": "NDLS", "arrival": None, "departure": (base_time + timedelta(minutes=45)).strftime("%H:%M"), "platform": 6},
                {"station": "DLI", "arrival": (base_time + timedelta(minutes=58)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(hours=1, minutes=1)).strftime("%H:%M"), "platform": 7},
                {"station": "ANVT", "arrival": (base_time + timedelta(hours=1, minutes=22)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(hours=1, minutes=25)).strftime("%H:%M"), "platform": 4},
                {"station": "GZB", "arrival": (base_time + timedelta(hours=1, minutes=42)).strftime("%H:%M"), 
                 "departure": None, "platform": 3}
            ],
            "status": "on_time",
            "current_position": {"station": "NDLS", "progress": 0}
        },
        {
            "train_id": "G001",
            "name": "Goods Train G001",
            "type": "GOODS",
            "route": ["GZB", "ANVT", "DLI"],
            "schedule": [
                {"station": "GZB", "arrival": None, "departure": (base_time + timedelta(minutes=20)).strftime("%H:%M"), "platform": 4},
                {"station": "ANVT", "arrival": (base_time + timedelta(minutes=45)).strftime("%H:%M"), 
                 "departure": (base_time + timedelta(minutes=50)).strftime("%H:%M"), "platform": 6},
                {"station": "DLI", "arrival": (base_time + timedelta(hours=1, minutes=15)).strftime("%H:%M"), 
                 "departure": None, "platform": 10}
            ],
            "status": "on_time",
            "current_position": {"station": "GZB", "progress": 0}
        }
    ]
    
    return trains

# Network state management
class RailwayNetwork:
    def __init__(self):
        self.stations = STATIONS
        self.tracks = TRACKS
        self.trains = get_initial_train_schedule()
        self.train_types = TRAIN_TYPES
        self.alerts = []
        self.recommendations = []
    
    def get_network_state(self):
        return {
            "stations": self.stations,
            "tracks": self.tracks,
            "trains": self.trains,
            "alerts": self.alerts,
            "recommendations": self.recommendations
        }
    
    def add_alert(self, alert_data):
        self.alerts.append({
            "id": len(self.alerts) + 1,
            "timestamp": datetime.now().isoformat(),
            **alert_data
        })
        return self.alerts[-1]
    
    def update_train_position(self, train_id, new_position):
        for train in self.trains:
            if train["train_id"] == train_id:
                train["current_position"] = new_position
                break
    
    def get_train_by_id(self, train_id):
        for train in self.trains:
            if train["train_id"] == train_id:
                return train
        return None
